import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Building2,
  ShieldCheck,
  RotateCcw,
  ArrowUpRight,
} from 'lucide-react';
import { sendChatQuery } from '../api/legalApi.js';

const SAMPLE_PROMPTS = [
  {
    label: 'Câu hỏi mơ hồ (Kích hoạt hỏi làm rõ)',
    text: 'Thủ tục cư trú',
  },
  {
    label: 'Cư trú (VNeID - Thông tư 66/2023)',
    text: 'Cách nộp hồ sơ đăng ký tạm trú online qua VNeID tại phường',
  },
  {
    label: 'Hộ tịch (Khai sinh cho con)',
    text: 'Đăng ký khai sinh cho con tại UBND xã trong bao lâu và cần giấy tờ gì?',
  },
  {
    label: 'Đất đai (Luật Đất đai 2024)',
    text: 'Cấp Sổ đỏ lần đầu cho cá nhân theo Luật Đất đai 2024 cơ quan nào giải quyết?',
  },
  {
    label: 'BHXH (Luật BHXH 2024)',
    text: 'Tôi đã đóng BHXH trước 01/07/2025 và nghỉ việc đủ 12 tháng thì có được rút BHXH một lần không?',
  },
];

function ValidityBadge({ status }) {
  if (status === 'còn hiệu lực') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Còn hiệu lực
      </span>
    );
  }
  if (status === 'chưa có hiệu lực') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
        <Clock className="w-3.5 h-3.5" />
        Chưa có hiệu lực
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
      <AlertTriangle className="w-3.5 h-3.5" />
      Hết hiệu lực
    </span>
  );
}

export default function ChatAssistantView({
  viewMode,
  initialPrompt,
  onClearInitialPrompt,
  onInspectQuery,
  onRecordHistory,
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      type: 'welcome',
      text: 'Xin chào anh/chị. Em là Trợ lý Ảo hỗ trợ tra cứu văn bản pháp luật và thủ tục hành chính cấp cơ sở (Hộ tịch, Cư trú, Đất đai, Bảo hiểm xã hội). Anh/chị cần tra cứu thủ tục nào hôm nay ạ?',
    },
  ]);
  const [contextSlots, setContextSlots] = useState({});
  const [loading, setLoading] = useState(false);
  const processedPromptRef = useRef(null);

  useEffect(() => {
    if (initialPrompt && processedPromptRef.current !== initialPrompt) {
      processedPromptRef.current = initialPrompt;
      setContextSlots({});
      handleSend(initialPrompt, {});
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  async function handleSend(customText = null, overrideSlots = null) {
    const queryText = (customText ?? input).trim();
    if (!queryText || loading) return;

    const activeSlots = overrideSlots ?? contextSlots;
    setMessages((prev) => [...prev, { role: 'user', text: queryText }]);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const response = await sendChatQuery({
        query: queryText,
        contextSlots: activeSlots,
        retrievalMode: 'hybrid_rerank',
      });

      if (response.slots) {
        setContextSlots(response.slots);
      }

      if (onRecordHistory) {
        onRecordHistory({
          id: Date.now(),
          query: queryText,
          type: response.type,
          docNumber: response.answer?.metadata?.docNumber || 'Đang làm rõ ngữ cảnh',
          status: response.answer?.metadata?.status || 'Cần bổ sung thông tin',
          timestamp: new Date().toLocaleTimeString('vi-VN'),
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          queryText,
          ...response,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          type: 'error',
          text: 'Không thể kết nối đến dịch vụ tra cứu pháp luật. Vui lòng kiểm tra máy chủ backend.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleResetConversation() {
    setContextSlots({});
    setMessages([
      {
        role: 'assistant',
        type: 'welcome',
        text: 'Đã làm mới phiên hội thoại. Anh/chị vui lòng nhập câu hỏi hoặc chọn một tình huống mẫu bên trái.',
      },
    ]);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <aside className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-800">Tình huống kiểm thử nhanh</h2>
            <button
              onClick={handleResetConversation}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#8B261D]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại
            </button>
          </div>
          <div className="space-y-2">
            {SAMPLE_PROMPTS.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setContextSlots({});
                  handleSend(item.text, {});
                }}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-[#8B261D] hover:bg-red-50/40 transition"
              >
                <div className="text-xs font-semibold text-[#8B261D]">{item.label}</div>
                <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">{item.text}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Ngữ cảnh phiên hội thoại (Slots)
          </h3>
          <dl className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Lĩnh vực:</dt>
              <dd className="font-medium text-slate-800">{contextSlots.domain || 'Chưa xác định'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Thủ tục:</dt>
              <dd className="font-medium text-slate-800">{contextSlots.procedureType || 'Chưa xác định'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Cấp giải quyết:</dt>
              <dd className="font-medium text-slate-800">{contextSlots.adminLevel || 'Cấp cơ sở (Xã/Huyện)'}</dd>
            </div>
          </dl>
        </div>
      </aside>

      <section className="lg:col-span-8 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
        <div className="flex-1 p-5 space-y-5 overflow-y-auto">
          {messages.map((msg, index) => {
            if (msg.role === 'user') {
              return (
                <div key={index} className="flex justify-end">
                  <div className="max-w-xl bg-[#8B261D] text-white px-4 py-2.5 rounded-2xl rounded-br-sm text-sm shadow-sm">
                    {msg.text}
                  </div>
                </div>
              );
            }

            if (msg.type === 'welcome' || msg.type === 'error') {
              return (
                <div key={index} className="flex justify-start">
                  <div className="max-w-2xl bg-slate-100 text-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm text-sm border border-slate-200">
                    {msg.text}
                  </div>
                </div>
              );
            }

            if (msg.type === 'clarification') {
              return (
                <div key={index} className="space-y-3">
                  <div className="max-w-2xl bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-start gap-2.5">
                      <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
                          Cần làm rõ thông tin
                        </div>
                        <p className="text-sm font-medium text-slate-900">{msg.clarifyingQuestion}</p>
                        {msg.quickOptions?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {msg.quickOptions.map((opt, i) => (
                              <button
                                key={i}
                                onClick={() =>
                                  handleSend(opt, {
                                    ...msg.slots,
                                    clarified: true,
                                  })
                                }
                                className="text-xs bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-lg font-medium transition"
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {viewMode === 'developer' && msg.telemetry && (
                    <DeveloperTelemetryPanel telemetry={msg.telemetry} onInspectQuery={() => onInspectQuery(msg.queryText)} />
                  )}
                </div>
              );
            }

            if (msg.type === 'answer' && msg.answer) {
              const { verbatimText, plainExplanation, procedureInfo, metadata, versionLineage } = msg.answer;
              const verification = msg.telemetry?.citationVerification;

              return (
                <div key={index} className="space-y-3">
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {verification?.temporalWarning && (
                      <div
                        className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 border-b ${
                          metadata.status === 'chưa có hiệu lực'
                            ? 'bg-amber-50 text-amber-900 border-amber-200'
                            : 'bg-rose-50 text-rose-900 border-rose-200'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{verification.temporalWarning}</span>
                      </div>
                    )}

                    <div className="p-5 space-y-4">
                      <div className="bg-slate-50 border-l-4 border-[#8B261D] rounded-r-xl p-4">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B261D]">
                            <BookOpen className="w-3.5 h-3.5" />
                            1. Trích dẫn nguyên văn quy định pháp luật
                          </span>
                          <ValidityBadge status={metadata.status} />
                        </div>
                        <blockquote className="text-sm font-medium text-slate-900 italic leading-relaxed">
                          “{verbatimText}”
                        </blockquote>
                        <div className="mt-2 text-xs font-semibold text-slate-700">
                          — {metadata.hierarchyPath}, {metadata.docTitle} (Số hiệu: {metadata.docNumber})
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                          2. Giải thích dễ hiểu & Hướng dẫn thực hiện tại cơ sở
                        </h4>
                        <p className="text-sm text-slate-800 leading-relaxed">{plainExplanation}</p>

                        {procedureInfo && (
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-blue-50/60 border border-blue-100 rounded-xl p-3 text-xs">
                            <div>
                              <span className="font-semibold text-blue-950">Cơ quan tiếp nhận: </span>
                              <span className="text-slate-700">{procedureInfo.authority}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-blue-950">Thời hạn giải quyết: </span>
                              <span className="text-slate-700">{procedureInfo.processingTime}</span>
                            </div>
                            <div className="sm:col-span-2">
                              <span className="font-semibold text-blue-950">Thành phần hồ sơ chính: </span>
                              <span className="text-slate-700">{procedureInfo.requiredDocs.join('; ')}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            Số hiệu: <strong className="text-slate-800">{metadata.docNumber}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            Ban hành: <strong className="text-slate-800">{metadata.issuingBody}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Hiệu lực từ: <strong className="text-slate-800">{metadata.effectiveDate}</strong>
                          </span>
                        </div>

                        {verification?.verified && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <ShieldCheck className="w-4 h-4" />
                            Đã xác thực nguồn gốc (SHA-256)
                          </span>
                        )}
                      </div>

                      {versionLineage?.length > 1 && (
                        <div className="text-[11px] bg-slate-100 text-slate-600 px-3 py-2 rounded-lg">
                          <strong>Lịch sử văn bản liên quan: </strong>
                          {versionLineage.map((v) => `${v.docNumber} (${v.status})`).join(' → ')}
                        </div>
                      )}
                    </div>
                  </div>

                  {viewMode === 'developer' && msg.telemetry && (
                    <DeveloperTelemetryPanel telemetry={msg.telemetry} onInspectQuery={() => onInspectQuery(msg.queryText)} />
                  )}
                </div>
              );
            }

            return null;
          })}

          {loading && (
            <div className="text-xs text-slate-500 animate-pulse">
              Đang phân tích ý định, truy xuất văn bản quy phạm pháp luật và kiểm chứng trích dẫn...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 bg-slate-50 border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi về hộ tịch, cư trú, đất đai hoặc BHXH..."
            className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 bg-[#8B261D] hover:bg-[#701D16] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            <Send className="w-4 h-4" />
            <span>Tra cứu</span>
          </button>
        </form>
      </section>
    </div>
  );
}

function DeveloperTelemetryPanel({ telemetry, onInspectQuery }) {
  const { intentAnalysis, retrievalCandidates, citationVerification, latency } = telemetry;
  return (
    <div className="bg-slate-900 text-slate-200 rounded-xl p-4 text-xs font-mono border border-slate-700 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <span className="text-emerald-400 font-bold">PIPELINE TELEMETRY (REAL BACKEND EXECUTION)</span>
        <div className="flex items-center gap-3">
          <span className="text-slate-400">
            Latency: Intent {latency.intentMs}ms | Retrieval {latency.retrievalMs}ms | Verify {latency.verificationMs}ms |{' '}
            <strong className="text-white">Total {latency.totalMs}ms</strong>
          </span>
          <button onClick={onInspectQuery} className="inline-flex items-center gap-1 text-sky-400 hover:underline">
            Inspect Query <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <div className="text-slate-400 mb-1">1. Query Understanding & Slots</div>
          <div>Intent: <span className="text-amber-300">{intentAnalysis.intent}</span></div>
          <div>Domain: <span className="text-sky-300">{intentAnalysis.domain || 'null'}</span> (conf: {intentAnalysis.confidence})</div>
          <div>Ambiguous: <span className={intentAnalysis.isAmbiguous ? 'text-rose-400' : 'text-emerald-400'}>{String(intentAnalysis.isAmbiguous)}</span></div>
          <div className="truncate text-slate-400 mt-1">Rewritten: {intentAnalysis.rewrittenQuery}</div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <div className="text-slate-400 mb-1">2. Citation Grounding Verification</div>
          {citationVerification ? (
            <>
              <div>Status: <span className="text-emerald-400">{citationVerification.groundingStatus}</span></div>
              <div>Checksum Valid: <span className="text-emerald-400">{String(citationVerification.checksumValid)}</span></div>
              <div className="truncate text-slate-400">SHA-256: {citationVerification.sha256}</div>
            </>
          ) : (
            <div className="text-amber-300">Skipped (Awaiting user clarification slot)</div>
          )}
        </div>
      </div>

      {retrievalCandidates?.length > 0 && (
        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <div className="text-slate-400 mb-1.5">3. Top-K Retrieval Candidates & Scores</div>
          <div className="space-y-1">
            {retrievalCandidates.map((cand, idx) => (
              <div key={cand.id} className="flex flex-wrap justify-between gap-2 text-[11px] border-b border-slate-800/80 pb-1 last:border-0">
                <span>
                  #{idx + 1} [{cand.docNumber} - {cand.hierarchyPath}] ({cand.status})
                </span>
                <span className="text-emerald-400">
                  Final: {cand.scores.final} (KW: {cand.scores.keyword} | SEM: {cand.scores.semantic})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}