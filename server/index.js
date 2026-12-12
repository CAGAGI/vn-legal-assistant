import express from 'express';
import cors from 'cors';
import { performance } from 'perf_hooks';
import { config } from './config.js';
import { initialLegalCorpus, initialIngestionRuns } from './data/seedLegalData.js';
import { analyzeQueryIntent } from './services/intentService.js';
import { retrieveClauses } from './services/retrievalService.js';
import { verifyCitationGrounding } from './services/citationVerifier.js';
import { getDocumentVersionTree, getClauseVersionLineage } from './services/versionService.js';
import { runIngestionCycle } from './services/ingestionService.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

// Stateful in-memory store seeded with academic Vietnamese legal corpus
const legalCorpus = [...initialLegalCorpus];
const ingestionRuns = [...initialIngestionRuns];

// Health & Adapter Info
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    adapterMode: config.adapterMode,
    corpusCount: legalCorpus.length,
    timestamp: new Date().toISOString(),
  });
});

// 1. Guided Assistant Endpoint (Chat + Developer Mode Telemetry)
app.post('/api/chat', (req, res) => {
  const t0 = performance.now();
  const { query, contextSlots = {}, retrievalMode = 'hybrid_rerank' } = req.body;

  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập nội dung câu hỏi.' });
  }

  const tIntentStart = performance.now();
  const intentAnalysis = analyzeQueryIntent(query, contextSlots);
  const intentLatencyMs = Number((performance.now() - tIntentStart).toFixed(2));

  // If ambiguous, return ONE short clarifying question without dumping guesses
  if (intentAnalysis.isAmbiguous) {
    const totalLatencyMs = Number((performance.now() - t0).toFixed(2));
    return res.json({
      type: 'clarification',
      clarifyingQuestion: intentAnalysis.clarifyingQuestion,
      quickOptions: intentAnalysis.quickOptions,
      slots: intentAnalysis.slots,
      telemetry: {
        adapterMode: config.adapterMode,
        intentAnalysis,
        retrievalCandidates: [],
        selectedClause: null,
        citationVerification: null,
        latency: {
          intentMs: intentLatencyMs,
          retrievalMs: 0,
          verificationMs: 0,
          totalMs: totalLatencyMs,
        },
      },
    });
  }

  // Query is clear -> Retrieve & Verify Grounding
  const tRetStart = performance.now();
  const candidates = retrieveClauses(legalCorpus, intentAnalysis.rewrittenQuery, {
    mode: retrievalMode,
    topK: 4,
    intentAnalysis,
    includeExpired: true,
  });
  const retrievalLatencyMs = Number((performance.now() - tRetStart).toFixed(2));

  const selectedClause = candidates[0] || null;

  const tVerStart = performance.now();
  const citationVerification = verifyCitationGrounding(selectedClause, legalCorpus);
  const verificationLatencyMs = Number((performance.now() - tVerStart).toFixed(2));

  const versionLineage = selectedClause ? getClauseVersionLineage(legalCorpus, selectedClause.id) : [];
  const totalLatencyMs = Number((performance.now() - t0).toFixed(2));

  return res.json({
    type: 'answer',
    answer: selectedClause
      ? {
          verbatimText: selectedClause.verbatimText,
          plainExplanation: selectedClause.plainExplanation,
          procedureInfo: selectedClause.procedureInfo,
          metadata: {
            id: selectedClause.id,
            docNumber: selectedClause.docNumber,
            docTitle: selectedClause.docTitle,
            hierarchyPath: selectedClause.hierarchyPath,
            issuingBody: selectedClause.issuingBody,
            effectiveDate: selectedClause.effectiveDate,
            expiryDate: selectedClause.expiryDate,
            status: selectedClause.status,
            version: selectedClause.version,
            sha256: selectedClause.sha256,
            sourceUrl: selectedClause.sourceUrl,
          },
          versionLineage,
        }
      : null,
    slots: intentAnalysis.slots,
    telemetry: {
      adapterMode: config.adapterMode,
      intentAnalysis,
      retrievalCandidates: candidates,
      selectedClause,
      citationVerification,
      latency: {
        intentMs: intentLatencyMs,
        retrievalMs: retrievalLatencyMs,
        verificationMs: verificationLatencyMs,
        totalMs: totalLatencyMs,
      },
    },
  });
});

// 2. Standalone Query Analysis Endpoint (Screen 2)
app.post('/api/analyze-query', (req, res) => {
  const t0 = performance.now();
  const { query, contextSlots = {} } = req.body;
  const analysis = analyzeQueryIntent(query || '', contextSlots);
  const latencyMs = Number((performance.now() - t0).toFixed(2));
  res.json({ analysis, latencyMs });
});

// 3. Retrieval Sandbox Endpoint (Screen 3)
app.post('/api/retrieve', (req, res) => {
  const t0 = performance.now();
  const { query, mode = 'hybrid_rerank', topK = 5, includeExpired = true } = req.body;
  const intentAnalysis = analyzeQueryIntent(query || '', { clarified: true });
  const results = retrieveClauses(legalCorpus, query || '', {
    mode,
    topK: Number(topK),
    intentAnalysis,
    includeExpired,
  });

  const verifiedResults = results.map((item) => ({
    ...item,
    verification: verifyCitationGrounding(item, legalCorpus),
  }));

  const latencyMs = Number((performance.now() - t0).toFixed(2));
  res.json({
    query,
    mode,
    intentAnalysis,
    results: verifiedResults,
    latencyMs,
  });
});

// 4. Document Version History Endpoint (Screen 4)
app.get('/api/documents', (req, res) => {
  const tree = getDocumentVersionTree(legalCorpus);
  res.json({
    totalClauses: legalCorpus.length,
    documents: tree,
  });
});

// 5. Ingestion & Update Monitor Endpoints (Screen 5)
app.get('/api/ingestion/runs', (req, res) => {
  res.json({
    runs: ingestionRuns,
    corpusCount: legalCorpus.length,
  });
});

app.post('/api/ingestion/run', (req, res) => {
  const runRecord = runIngestionCycle(legalCorpus, ingestionRuns, req.body?.payload || null);
  res.json({
    run: runRecord,
    corpusCount: legalCorpus.length,
  });
});
// Phục vụ giao diện Frontend React đã build
app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});
app.listen(config.port, () => {
  console.log(`[VN-Legal-Assistant API] Running on http://localhost:${config.port} (Adapter: ${config.adapterMode})`);
});