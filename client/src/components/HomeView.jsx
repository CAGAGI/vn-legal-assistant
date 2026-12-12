import React, { useState, useEffect, useRef } from 'react';
import {
  Atom,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Building2,
  HelpCircle,
  RotateCcw,
  Scale,
} from 'lucide-react';
import { sendChatQuery } from '../api/legalApi.js';

const SUGGESTED_QUESTIONS = [
  'Thủ tục chuyển nhượng đất gồm những bước nào ?',
  'Muốn đăng ký tạm trú cần những giấy tờ gì ?',
  'Tôi được hưởng chế độ bảo hiểm nào ?',
  'Làm lại giấy khai sinh bị mất như thế nào?',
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

export default function HomeView({ onRecordHistory, replayQuery, onClearReplayQuery }) {
  const [query, setQuery] = useState('');
  const [contextSlots, setContextSlots] = useState({});
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);

  const lastReplayRef = useRef('');
  const bottomAnchorRef = useRef(null);

  // Tự động cuộn mượt xuống cuối cuộc trò chuyện mỗi khi có tin nhắn mới hoặc hiệu ứng ba chấm
  useEffect(() => {
    if (conversation.length > 0 || loading) {
      bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [conversation, loading]);

  // Xử lý khi bấm "Tra cứu lại" từ tab Lịch sử
  useEffect(() => {
    if (replayQuery && lastReplayRef.current !== replayQuery) {
      lastReplayRef.current = replayQuery;
      setQuery(replayQuery);
      handleAsk(replayQuery, {}, true);
      if (onClearReplayQuery) onClearReplayQuery();
    }
  }, [replayQuery]);

  async function handleAsk(customText = null, overrideSlots = null, resetThread = false) {
    const questionText = (customText ?? query).trim();
    if (!questionText || loading) return;

    const activeSlots = overrideSlots ?? contextSlots;
    setLoading(true);
    setQuery('');

    const userTurn = { role: 'user', text: questionText };
    setConversation((prev) => (resetThread ? [userTurn] : [...prev, userTurn]));

    try {
      // Gọi API đồng thời chờ 1.5 giây để hiển thị hiệu ứng ba chấm
      const [response] = await Promise.all([
        sendChatQuery({
          query: questionText,
          contextSlots: activeSlots,
          retrievalMode: 'hybrid_rerank',
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);

      if (response.slots) {
        setContextSlots(response.slots);
      }

      if (onRecordHistory) {
        onRecordHistory({
          id: Date.now(),
          query: questionText,
          docNumber: response.answer?.metadata?.docNumber || 'Đang làm rõ ngữ cảnh',
          status: response.answer?.metadata?.status || 'Cần bổ sung thông tin',
          timestamp: new Date().toLocaleTimeString('vi-VN'),
        });
      }

      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          ...response,
        },
      ]);
    } catch (err) {
      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          type: 'error',
          text: 'Không thể kết nối đến máy chủ tra cứu. Vui lòng kiểm tra tiến trình backend (cổng 4000).',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleResetHome() {
    setConversation([]);
    setContextSlots({});
    setQuery('');
  }

  const hasConversation = conversation.length > 0;

  // TRẠNG THÁI 1: MÀN HÌNH CHÀO BAN ĐẦU (KHI CHƯA CÓ CÂU HỎI)
  if (!hasConversation) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-12 bg-white">
        <div className="w-full max-w-3xl text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 uppercase leading-tight">
            TRA CỨU PHÁP LUẬT
            <span className="block text-[#F25C54] mt-1">RÕ NGUỒN ĐÚNG HIỆU LỰC</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Hỗ trợ công dân và cán bộ cấp xã tiếp cận văn bản pháp luật, thủ tục hành chính theo cách dễ hiểu và có thể kiểm chứng.
          </p>
        </div>

        {/* Khung nhập câu hỏi trung tâm */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(query, {}, true);
          }}
          className="w-full max-w-2xl mt-8"
        >
          <div className="rounded-xl border border-slate-400 bg-white shadow-sm overflow-hidden focus-within:border-[#8B261D] focus-within:ring-2 focus-within:ring-[#8B261D]/20 transition">
            <div className="flex items-center px-4 py-3.5 gap-3">
              <Atom className="w-6 h-6 text-slate-400 shrink-0 stroke-[1.5]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Bạn đang cần tra cứu vấn đề pháp luật gì ?"
                className="flex-1 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="inline-flex items-center gap-1.5 bg-[#8B261D] hover:bg-[#701D16] disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shrink-0 shadow-sm"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Hỏi AI</span>
              </button>
            </div>

            <div className="border-t border-slate-200 px-4 py-2 bg-slate-50/70 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Câu trả lời có trích dẫn và kiểm tra hiệu lực</span>
            </div>
          </div>
        </form>

        {/* 4 Câu hỏi gợi ý */}
        <div className="w-full max-w-2xl mt-7 space-y-3">
          <div className="text-xs font-medium text-slate-500">Câu hỏi gợi ý</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAsk(q, {}, true)}
                className="text-left px-4 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#8B261D] hover:bg-red-50/30 text-xs text-slate-800 font-medium transition shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // TRẠNG THÁI 2: ĐANG HỎI ĐÁP — LUỒNG HỘI THOẠI + KHUNG CHAT CỐ ĐỊNH CHẠY THEO Ở DƯỚI
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-slate-50/60">
      {/* Danh sách câu hỏi và câu trả lời */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 pt-6 pb-10 space-y-5">
        {conversation.map((item, idx) => {
          if (item.role === 'user') {
            return (
              <div key={idx} className="flex justify-end">
                <div className="bg-[#8B261D] text-white px-4 py-3 rounded-2xl rounded-br-sm text-sm font-medium shadow-sm max-w-xl leading-relaxed">
                  {item.text}
                </div>
              </div>
            );
          }

          if (item.type === 'error') {
            return (
              <div key={idx} className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {item.text}
              </div>
            );
          }

          if (item.type === 'clarification') {
            return (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#8B261D] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <Scale className="w-4 h-4" />
                </div>
                <div className="flex-1 bg-amber-50 border border-amber-200 rounded-2xl rounded-tl-sm p-4 shadow-sm">
                  <div className="flex items-start gap-2.5">
                    <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
                        Cần làm rõ thông tin để tra cứu chính xác
                      </div>
                      <p className="text-sm font-medium text-slate-900">{item.clarifyingQuestion}</p>
                      {item.quickOptions?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.quickOptions.map((opt, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() =>
                                handleAsk(
                                  opt,
                                  {
                                    ...item.slots,
                                    clarified: true,
                                  },
                                  false
                                )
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
              </div>
            );
          }

          if (item.type === 'answer' && item.answer) {
            const { verbatimText, plainExplanation, procedureInfo, metadata } = item.answer;
            const verification = item.telemetry?.citationVerification;

            return (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#8B261D] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <Scale className="w-4 h-4" />
                </div>

                <div className="flex-1 bg-white border border-slate-200 rounded-2xl rounded-tl-sm shadow-sm overflow-hidden">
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
                    {/* 1. Trích dẫn nguyên văn */}
                    <div className="bg-slate-50 border-l-4 border-[#8B261D] rounded-r-xl p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B261D]">
                          <BookOpen className="w-3.5 h-3.5" />
                          1. Căn cứ pháp lý (Trích dẫn nguyên văn)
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

                    {/* 2. Giải thích dễ hiểu */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                        2. Giải thích dễ hiểu & Hướng dẫn thực hiện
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
                            <span className="font-semibold text-blue-950">Thành phần hồ sơ: </span>
                            <span className="text-slate-700">{procedureInfo.requiredDocs.join('; ')}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 3. Nguồn & Hiệu lực */}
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
                          Đã kiểm chứng nguồn (SHA-256)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          return null;
        })}

        {/* BONG BÓNG HIỆU ỨNG BA CHẤM KHI ĐỢI TRẢ LỜI */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#8B261D] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Scale className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-sm flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-1 py-1">
                <span className="w-2 h-2 rounded-full bg-[#8B261D] animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-[#8B261D] animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-[#8B261D] animate-bounce" />
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Đang đối chiếu văn bản quy phạm pháp luật...
              </span>
            </div>
          </div>
        )}

        {/* Điểm neo để màn hình tự động cuộn mượt xuống cuối */}
        <div ref={bottomAnchorRef} className="h-2" />
      </div>

      {/* KHUNG CHAT GHIM CỐ ĐỊNH CHẠY THEO Ở DƯỚI MÀN HÌNH */}
      <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-4 py-3.5 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(query, {}, false);
          }}
          className="max-w-3xl mx-auto space-y-2"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 shadow-2xs focus-within:border-[#8B261D] focus-within:ring-2 focus-within:ring-[#8B261D]/20 transition">
            <Atom className="w-5 h-5 text-slate-400 shrink-0 stroke-[1.5]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
              placeholder="Hỏi tiếp hoặc nhập vấn đề pháp luật khác..."
              className="flex-1 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex items-center gap-1.5 bg-[#8B261D] hover:bg-[#701D16] disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shrink-0"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Hỏi AI</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              Trích dẫn nguyên văn kèm kiểm tra hiệu lực văn bản
            </span>
            <button
              type="button"
              onClick={handleResetHome}
              className="inline-flex items-center gap-1 text-[#8B261D] font-semibold hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Về màn hình gợi ý ban đầu</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}