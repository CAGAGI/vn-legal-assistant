import React, { useState, useEffect } from 'react';
import { History, FileCheck2, GitCompare, Hash } from 'lucide-react';
import { fetchDocumentVersions } from '../api/legalApi.js';

export default function VersionHistoryView() {
  const [docs, setDocs] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('ALL');
  const [comparePair, setComparePair] = useState(null);

  useEffect(() => {
    fetchDocumentVersions().then((res) => {
      setDocs(res.documents || []);
    });
  }, []);

  const filteredDocs =
    selectedDomain === 'ALL' ? docs : docs.filter((d) => d.domain === selectedDomain);

  // Find multi-version pairs (e.g., Thông tư 55/2021 vs 66/2023, Luật Đất đai 2013 vs 2024, Luật BHXH 2014 vs 2024)
  const allClauses = docs.flatMap((d) => d.items);

  function openComparison(clause) {
    const related = allClauses.find(
      (c) => c.id === clause.supersedes || c.id === clause.supersededBy
    );
    if (related) {
      const pair = [clause, related].sort((a, b) => a.version - b.version);
      setComparePair(pair);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-red-700" />
            <h2 className="text-base font-bold text-slate-900">
              Cây Phiên bản Văn bản Pháp luật (Điều / Khoản / Điểm & SHA-256)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Bảo toàn toàn bộ lịch sử sửa đổi, bổ sung và hết hiệu lực — không ghi đè dữ liệu cũ.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'Tất cả lĩnh vực' },
            { id: 'cu_tru', label: 'Cư trú' },
            { id: 'ho_tich', label: 'Hộ tịch' },
            { id: 'dat_dai', label: 'Đất đai' },
            { id: 'bao_hiem_xa_hoi', label: 'BHXH' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedDomain(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                selectedDomain === tab.id
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-side Non-Destructive Version Diff Modal/Box */}
      {comparePair && (
        <div className="bg-slate-900 text-slate-100 rounded-xl p-5 border border-slate-700 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <GitCompare className="w-4 h-4" />
              <span>Đối chiếu Phiên bản Lịch sử (Non-Destructive Version Comparison)</span>
            </div>
            <button
              onClick={() => setComparePair(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Đóng đối chiếu ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {comparePair.map((ver) => (
              <div
                key={ver.id}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    Version {ver.version}: {ver.docNumber} ({ver.hierarchyPath})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      ver.status === 'còn hiệu lực'
                        ? 'bg-emerald-900/80 text-emerald-300'
                        : 'bg-rose-900/80 text-rose-300'
                    }`}
                  >
                    {ver.status}
                  </span>
                </div>
                <div className="text-slate-400">
                  Hiệu lực: {ver.effectiveDate} {ver.expiryDate ? `→ Hết hiệu lực: ${ver.expiryDate}` : '(Đang áp dụng)'}
                </div>
                <p className="text-slate-200 italic leading-relaxed bg-slate-900 p-3 rounded-lg">
                  “{ver.verbatimText}”
                </p>
                <div className="font-mono text-[11px] text-slate-500 break-all">
                  SHA-256: {ver.sha256}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Cards */}
      <div className="space-y-4">
        {filteredDocs.map((doc) => (
          <div key={doc.docNumber} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase text-red-700 mr-2">[{doc.domainLabel}]</span>
                <span className="text-sm font-bold text-slate-900">{doc.docTitle}</span>
              </div>
              <div className="text-xs text-slate-600">
                Số hiệu: <strong>{doc.docNumber}</strong> • Cơ quan ban hành: <strong>{doc.issuingBody}</strong>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {doc.items.map((clause) => {
                const hasVersionLink = Boolean(clause.supersedes || clause.supersededBy);
                return (
                  <div key={clause.id} className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-bold text-slate-800">{clause.hierarchyPath}</span>
                        <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          v{clause.version}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            clause.status === 'còn hiệu lực'
                              ? 'bg-emerald-100 text-emerald-800'
                              : clause.status === 'chưa có hiệu lực'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {clause.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>Hiệu lực: {clause.effectiveDate}</span>
                        {clause.expiryDate && <span>Hết hiệu lực: {clause.expiryDate}</span>}
                        {hasVersionLink && (
                          <button
                            onClick={() => openComparison(clause)}
                            className="inline-flex items-center gap-1 text-red-700 hover:underline font-semibold"
                          >
                            <GitCompare className="w-3.5 h-3.5" />
                            So sánh phiên bản
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border-l-4 border-slate-300 italic">
                      “{clause.verbatimText}”
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5" />
                        SHA-256: {clause.sha256}
                      </span>
                      <span>Ingested: {clause.ingestedAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}