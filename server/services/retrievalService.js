function tokenizeVietnamese(text) {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function computeKeywordScore(queryTokens, doc) {
  const docText = `${doc.docTitle} ${doc.docNumber} ${doc.hierarchyPath} ${doc.verbatimText} ${doc.keywords.join(' ')}`.toLowerCase();
  const docTokens = tokenizeVietnamese(docText);
  if (docTokens.length === 0 || queryTokens.length === 0) return 0;

  let matches = 0;
  let exactPhraseBonus = 0;

  for (const token of queryTokens) {
    if (docText.includes(token)) {
      matches += 1;
    }
  }

  for (const kw of doc.keywords) {
    if (queryTokens.join(' ').includes(kw.toLowerCase())) {
      exactPhraseBonus += 0.25;
    }
  }

  const bm25Approx = (matches / queryTokens.length) * 0.75 + Math.min(exactPhraseBonus, 0.25);
  return Number(Math.min(bm25Approx, 0.99).toFixed(4));
}

function computeSemanticScore(query, doc, intentAnalysis) {
  const q = query.toLowerCase();
  let score = 0.15;

  // Domain alignment
  if (intentAnalysis?.domain && doc.domain === intentAnalysis.domain) {
    score += 0.42;
  }

  // Conceptual semantic matching
  const conceptMap = [
    { triggers: ['nhập khẩu', 'hộ khẩu', 'nhà riêng', 'chính chủ', 'sở hữu'], tags: ['permanent_residence', 'property_owner'] },
    { triggers: ['online', 'trực tuyến', 'điện tử', 'app', 'định danh'], tags: ['vneid_submission', 'online_submission', 'digital_civil_extract'] },
    { triggers: ['em bé', 'mới sinh', 'con nhỏ', 'làm giấy khai sinh'], tags: ['birth_certificate', 'newborn'] },
    { triggers: ['cưới', 'vợ chồng', 'độc thân', 'hôn nhân'], tags: ['marriage_registration', 'marital_status'] },
    { triggers: ['làm sổ', 'đất ở', 'cấp giấy chứng nhận', 'sổ hồng'], tags: ['land_certificate_first_time', 'red_book_2024'] },
    { triggers: ['nghỉ làm', 'lãnh bảo hiểm', 'tiền bảo hiểm', 'rút sổ'], tags: ['lump_sum_social_insurance_2024', 'bhxh_withdrawal'] },
    { triggers: ['2027', 'tương lai', 'sắp áp dụng'], tags: ['upcoming_decree_2026'] },
  ];

  for (const entry of conceptMap) {
    if (entry.triggers.some((t) => q.includes(t))) {
      if (entry.tags.some((tag) => doc.semanticTags.includes(tag))) {
        score += 0.35;
      }
    }
  }

  // Overlap with plainExplanation
  const plainTokens = tokenizeVietnamese(doc.plainExplanation);
  const qTokens = tokenizeVietnamese(q);
  const overlap = qTokens.filter((t) => plainTokens.includes(t)).length;
  score += Math.min(overlap * 0.04, 0.2);

  return Number(Math.min(score, 0.99).toFixed(4));
}

export function retrieveClauses(corpus, query, options = {}) {
  const {
    mode = 'hybrid_rerank',
    topK = 5,
    intentAnalysis = null,
    includeExpired = false,
  } = options;

  const queryTokens = tokenizeVietnamese(query);

  const scored = corpus.map((doc) => {
    const keywordScore = computeKeywordScore(queryTokens, doc);
    const semanticScore = computeSemanticScore(query, doc, intentAnalysis);

    // Hybrid fusion (0.45 lexical + 0.55 semantic)
    const hybridScore = Number((keywordScore * 0.45 + semanticScore * 0.55).toFixed(4));

    // Reranker applies legal validity & temporal freshness boost/penalty
    let validityAdjustment = 0;
    if (doc.status === 'còn hiệu lực') {
      validityAdjustment = 0.08;
    } else if (doc.status === 'chưa có hiệu lực') {
      validityAdjustment = query.includes('2027') || query.includes('sắp') ? 0.12 : -0.15;
    } else if (doc.status === 'hết hiệu lực') {
      validityAdjustment = query.includes('2013') || query.includes('2014') || query.includes('cũ') ? 0.02 : -0.35;
    }

    const rerankScore = Number(Math.max(0.01, Math.min(0.99, hybridScore + validityAdjustment)).toFixed(4));

    let finalScore = rerankScore;
    if (mode === 'keyword') finalScore = keywordScore;
    else if (mode === 'semantic') finalScore = semanticScore;
    else if (mode === 'hybrid') finalScore = hybridScore;

    return {
      ...doc,
      scores: {
        keyword: keywordScore,
        semantic: semanticScore,
        hybrid: hybridScore,
        rerank: rerankScore,
        final: finalScore,
      },
    };
  });

  const filtered = includeExpired
    ? scored
    : scored.filter((d) => d.status !== 'hết hiệu lực' || query.includes('cũ') || query.includes('2013') || query.includes('so sánh'));

  return filtered
    .sort((a, b) => b.scores.final - a.scores.final)
    .slice(0, topK);
}