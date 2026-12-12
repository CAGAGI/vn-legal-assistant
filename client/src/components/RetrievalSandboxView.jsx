import React, { useState, useEffect } from 'react';
import { SearchCode, ShieldCheck, AlertTriangle } from 'lucide-react';
import { searchSandbox } from '../api/legalApi.js';

const MODES = [
  { id: 'keyword', label: 'Keyword (BM25-style)' },
  { id: 'semantic', label: 'Semantic Vector' },
  { id: 'hybrid', label: 'Hybrid Fusion' },
  { id: 'hybrid_rerank', label: 'Hybrid + Temporal Rerank' },
];

export default function RetrievalSandboxView({ initialQuery }) {
  const [query, setQuery] = useState(initialQuery || 'cấp sổ đỏ lần đầu cho cá nhân');
  const [mode, setMode] = useState('hybrid_rerank');
  const [topK, setTopK] = useState(4);
  const [includeExpired, setIncludeExpired] = useState(true);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  async function executeSearch(overrideMode = mode) {
    setLoading(true);
    try {
      const res = await searchSandbox({
        query,
        mode: overrideMode,
        topK,
        includeExpired,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    executeSearch();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SearchCode className="w-5 h-5 text-red-700" />
            <h2 className="text-base font-bold text-slate-900">
              Retrieval Sandbox — Thử nghiệm & Đánh giá Chiến lược Truy xuất
            </h2>
          </div>
          {data && (
            <span className="text-xs font-mono bg-slate-100 px-2.5 py-1 rounded text-slate-700">
              Latency: {data.latencyMs} ms
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 border border-slate-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            placeholder="Nhập câu truy vấn để so sánh điểm số truy xuất..."
          />
          <button
            onClick={() => executeSearch(mode)}
            disabled={loading}
            className="bg-red-700 hover:bg-red-800 text-white px-5 py-2 rounded-xl text-sm font-semibold"
          >
            Chạy truy xuất
          </button>
        </div>

        {/* Mode Selector & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMode(m.id);
                  executeSearch(m.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  mode === m.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-700">
            <label className="flex items-center gap-1.5">
              <span>Top-K:</span>
              <select
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={6}>6</option>
              </select>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExpired}
                onChange={(e) => setIncludeExpired(e.target.checked)}
                className="rounded text-red-700"
              />
              <span>Hiển thị cả văn bản hết hiệu lực để đối chiếu</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results List */}
      {data?.results && (
        <div className="space-y-3">
          {data.results.map((item, idx) => (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {item.docNumber} — {item.hierarchyPath}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.status === 'còn hiệu lực'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'chưa có hiệu lực'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Score Breakdown */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    KW: {item.scores.keyword}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    SEM: {item.scores.semantic}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    HYB: {item.scores.hybrid}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-900 text-emerald-300 font-bold">
                    FINAL ({mode}): {item.scores.final}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500">{item.docTitle}</p>
              <blockquote className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border-l-2 border-slate-400 italic">
                “{item.verbatimText}”
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Grounding: {item.verification?.groundingStatus}</span>
                  <span className="font-mono text-slate-400">({item.sha256.slice(0, 16)}...)</span>
                </div>
                {item.verification?.temporalWarning && (
                  <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {item.verification.temporalWarning}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}