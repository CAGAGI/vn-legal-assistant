import React, { useState, useEffect } from 'react';
import { Cpu, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { analyzeQuery } from '../api/legalApi.js';

export default function QueryAnalysisView({ initialQuery }) {
  const [query, setQuery] = useState(initialQuery || 'Thủ tục cư trú');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function runAnalysis(q = query) {
    setLoading(true);
    try {
      const data = await analyzeQuery({ query: q });
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runAnalysis(query);
  }, []);

  const analysis = result?.analysis;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Cpu className="w-5 h-5 text-red-700" />
          <h2 className="text-base font-bold text-slate-900">
            Phân tích Truy vấn & Trích xuất Thực thể (Query Understanding Inspector)
          </h2>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Kiểm tra cách hệ thống phân loại lĩnh vực, nhận diện thực thể hành chính, kiểm tra độ mơ hồ (Ambiguity Detection) và viết lại truy vấn (Query Rewriting).
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 border border-slate-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            placeholder="Nhập truy vấn cần phân tích..."
          />
          <button
            onClick={() => runAnalysis(query)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>Phân tích</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {[
            'Thủ tục cư trú',
            'Đăng ký khai sinh cho con tại UBND phường',
            'Cấp Sổ đỏ lần đầu theo Luật Đất đai 2024',
            'Rút BHXH một lần sau 12 tháng nghỉ việc',
          ].map((sample) => (
            <button
              key={sample}
              onClick={() => {
                setQuery(sample);
                runAnalysis(sample);
              }}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Intent & Ambiguity Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">1. Định tuyến Ý định & Kiểm tra Độ mơ hồ</h3>
              <span className="text-xs font-mono text-slate-500">Latency: {result.latencyMs} ms</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Detected Intent</div>
                <div className="font-mono font-bold text-slate-900 mt-1">{analysis.intent}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Domain & Confidence</div>
                <div className="font-bold text-red-700 mt-1">
                  {analysis.domainLabel} ({(analysis.confidence * 100).toFixed(0)}%)
                </div>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs ${
                analysis.isAmbiguous
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold mb-1">
                {analysis.isAmbiguous ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Trạng thái: Mơ hồ / Thiếu thông tin ngữ cảnh (Triggered Clarification)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Trạng thái: Đủ thông tin định tuyến (Proceed to Retrieval)</span>
                  </>
                )}
              </div>
              {analysis.isAmbiguous ? (
                <div>
                  Câu hỏi làm rõ sinh ra: <strong>“{analysis.clarifyingQuestion}”</strong>
                </div>
              ) : (
                <div>
                  Truy vấn viết lại (Rewritten Query): <code className="font-mono">{analysis.rewrittenQuery}</code>
                </div>
              )}
            </div>
          </div>

          {/* Entities & Slots Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800">2. Thực thể trích xuất (NER) & Trạng thái Slot</h3>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Extracted Entities:</div>
              {analysis.entities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analysis.entities.map((ent, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-blue-50 text-blue-800 border border-blue-200"
                    >
                      <span className="font-bold">{ent.type}:</span> {ent.value}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic">Không phát hiện thực thể chuyên biệt trong câu hỏi ngắn.</span>
              )}
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Slot Name</th>
                    <th className="py-2 px-3">Extracted Value</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(analysis.slots).map(([key, val]) => (
                    <tr key={key}>
                      <td className="py-2 px-3 font-mono text-slate-700">{key}</td>
                      <td className="py-2 px-3 font-medium text-slate-900">{val || '—'}</td>
                      <td className="py-2 px-3">
                        {val ? (
                          <span className="text-emerald-700 font-semibold">FILLED</span>
                        ) : (
                          <span className="text-amber-600 font-semibold">MISSING</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}