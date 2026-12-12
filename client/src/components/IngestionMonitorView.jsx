import React, { useState, useEffect } from 'react';
import { RefreshCw, Database, PlayCircle, CopyCheck } from 'lucide-react';
import { fetchIngestionRuns, triggerIngestionRun } from '../api/legalApi.js';

export default function IngestionMonitorView() {
  const [runs, setRuns] = useState([]);
  const [corpusCount, setCorpusCount] = useState(0);
  const [running, setRunning] = useState(false);

  async function loadRuns() {
    const res = await fetchIngestionRuns();
    setRuns(res.runs || []);
    setCorpusCount(res.corpusCount || 0);
  }

  useEffect(() => {
    loadRuns();
  }, []);

  async function handleIncrementalAudit() {
    setRunning(true);
    try {
      await triggerIngestionRun(null);
      await loadRuns();
    } finally {
      setRunning(false);
    }
  }

  async function handleSimulateAmendment() {
    setRunning(true);
    try {
      await triggerIngestionRun({
        domain: 'ho_tich',
        domainLabel: 'Hộ tịch',
        docNumber: '60/2014/QH13 (Sửa đổi 2026)',
        docTitle: 'Luật Hộ tịch (Sửa đổi bổ sung khoản 1 Điều 15)',
        issuingBody: 'Quốc hội',
        hierarchyPath: 'Điều 15, Khoản 1',
        supersedesId: 'luat-hotich-2014-d15-k1',
        effectiveDate: '2026-12-10',
        status: 'còn hiệu lực',
        verbatimText:
          'Trong thời hạn 60 ngày kể từ ngày sinh con, cha hoặc mẹ có trách nhiệm đăng ký khai sinh cho con trực tiếp tại UBND cấp xã hoặc trực tuyến toàn trình qua Cổng dịch vụ công quốc gia / VNeID.',
        plainExplanation:
          'Phiên bản cập nhật bổ sung hình thức đăng ký khai sinh trực tuyến toàn trình qua VNeID bên cạnh nộp trực tiếp tại UBND xã/phường.',
      });
      await loadRuns();
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-red-700" />
            <h2 className="text-base font-bold text-slate-900">
              Giám sát Thu thập & Cập nhật Văn bản Tự động (Ingestion & Update Monitor)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tổng số điều khoản đang quản lý: <strong>{corpusCount}</strong> • Cơ chế chống trùng lặp SHA-256 & bảo toàn phiên bản cũ.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleIncrementalAudit}
            disabled={running}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <CopyCheck className="w-4 h-4" />
            <span>Chạy kiểm tra định kỳ (Deduplication)</span>
          </button>

          <button
            onClick={handleSimulateAmendment}
            disabled={running}
            className="inline-flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Mô phỏng văn bản sửa đổi mới (Non-Destructive)</span>
          </button>
        </div>
      </div>

      {/* Run History List */}
      <div className="space-y-4">
        {runs.map((run) => (
          <div key={run.runId} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-emerald-700" />
                <span className="font-mono text-sm font-bold text-slate-900">{run.runId}</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                  {run.status}
                </span>
              </div>
              <div className="text-xs text-slate-500">
                Nguồn: <strong>{run.source}</strong> • {run.startedAt}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center">
              <MetricBox label="Đã quét" value={run.metrics.scanned} color="text-slate-900" />
              <MetricBox label="Mới (New)" value={run.metrics.newRecords} color="text-blue-700" />
              <MetricBox label="Cập nhật (Versioned)" value={run.metrics.updatedVersions} color="text-amber-700" />
              <MetricBox label="Không đổi" value={run.metrics.unchanged} color="text-slate-600" />
              <MetricBox label="Trùng lặp (Skipped)" value={run.metrics.duplicatesSkipped} color="text-purple-700" />
              <MetricBox label="Lỗi (Errors)" value={run.metrics.errors} color="text-rose-700" />
            </div>

            {/* Execution Logs */}
            <div className="bg-slate-950 text-emerald-400 font-mono text-xs p-3.5 rounded-xl space-y-1 overflow-x-auto">
              {run.logs.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricBox({ label, value, color }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className={`text-lg font-bold mt-0.5 ${color}`}>{value}</div>
    </div>
  );
}