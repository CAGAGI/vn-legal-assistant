import React, { useState } from 'react';
import {
  Scale,
  Home,
  Search,
  FileText,
  Clock,
  UserCircle,
  ShieldCheck,
} from 'lucide-react';
import HomeView from './components/HomeView.jsx';
import AccountView from './components/AccountView.jsx';
import RetrievalSandboxView from './components/RetrievalSandboxView.jsx';
import VersionHistoryView from './components/VersionHistoryView.jsx';

const CITIZEN_MENU = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'documents', label: 'Văn bản pháp luật', icon: Search },
  { id: 'procedures', label: 'Thủ tục hành chính', icon: FileText },
  { id: 'history', label: 'Lịch sử tra cứu', icon: Clock },
  { id: 'account', label: 'Tài khoản', icon: UserCircle },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchHistory, setSearchHistory] = useState([]);
  const [replayQuery, setReplayQuery] = useState('');
  const [currentUser, setCurrentUser] = useState({
    name: 'Huỳnh Thị Ngọc Trân',
    account: 'ngoctran@dichvucong.gov.vn',
    role: 'Công dân',
    unit: 'Phường Phú Lợi',
  });

  const activeMenuObj = CITIZEN_MENU.find((m) => m.id === activeTab) || CITIZEN_MENU[0];

  function handleReplayFromHistory(queryText) {
    setReplayQuery(queryText);
    setActiveTab('home');
  }

  return (
    /* KHÓA CHIỀU CAO ĐÚNG BẰNG KHUNG HÌNH (h-screen overflow-hidden) ĐỂ SIDEBAR & THANH CHAT LUÔN ĐỨNG YÊN */
    <div className="h-screen overflow-hidden flex bg-white text-slate-900">
      {/* THANH SIDEBAR TRÁI CỐ ĐỊNH (#8B261D) */}
      <aside className="w-64 h-full shrink-0 bg-[#8B261D] text-white flex flex-col justify-between select-none">
        <div>
          {/* Logo Cán cân */}
          <div className="h-16 px-5 flex items-center border-b border-white/15">
            <Scale className="w-8 h-8 text-white stroke-[2]" />
          </div>

          {/* Nhãn phân mục */}
          <div className="px-5 pt-8 pb-2.5 text-[11px] font-semibold uppercase tracking-wider text-white/60">
            DÀNH CHO CÔNG DÂN
          </div>

          {/* Menu 5 mục */}
          <nav className="px-4 space-y-1.5">
            {CITIZEN_MENU.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-900' : 'text-white/85'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Thẻ Nguồn tin cậy & Hồ sơ người dùng ở góc dưới */}
        <div className="space-y-3">
          <div className="mx-4 p-3 rounded-xl bg-[#C26D65]/45 border border-white/25 text-white">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Nguồn tin cậy</span>
            </div>
            <p className="text-[11px] text-white/90 mt-1 leading-relaxed">
              Mọi câu trả lời đều kèm căn cứ và trạng thái hiệu lực
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className="w-full px-4 py-3.5 border-t border-white/15 flex items-center gap-3 hover:bg-white/10 transition text-left"
          >
            <div className="w-8 h-8 rounded-full bg-amber-100 text-[#8B261D] font-bold text-xs flex items-center justify-center border border-white/40 shrink-0">
              {currentUser
                ? currentUser.name
                    .split(' ')
                    .slice(-2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase()
                : '?'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {currentUser ? currentUser.name : 'Chưa đăng nhập'}
              </div>
              <div className="text-[10px] text-white/70 truncate">
                {currentUser ? currentUser.role : 'Bấm để đăng nhập / đăng ký'}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* CỘT NỘI DUNG BÊN PHẢI */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-white overflow-hidden">
        {/* Thanh Header cố định trên cùng */}
        <header className="h-16 px-8 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div className="text-xs sm:text-sm text-slate-500">
            Hệ thống tra cứu pháp luật cấp cơ sở
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-900">
            {activeMenuObj?.label}
          </div>
        </header>

        {/* Vùng nội dung chính */}
        <main
          className={`flex-1 min-h-0 ${
            activeTab === 'home' ? 'overflow-hidden bg-white' : 'overflow-y-auto bg-slate-50 p-6'
          }`}
        >
          {activeTab === 'home' && (
            <HomeView
              onRecordHistory={(entry) => setSearchHistory((prev) => [entry, ...prev])}
              replayQuery={replayQuery}
              onClearReplayQuery={() => setReplayQuery('')}
            />
          )}

          {activeTab === 'documents' && <VersionHistoryView />}

          {activeTab === 'procedures' && <RetrievalSandboxView initialQuery="thủ tục hành chính cấp xã" />}

          {activeTab === 'history' && (
            <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Lịch sử tra cứu</h2>
                {searchHistory.length > 0 && (
                  <button
                    onClick={() => setSearchHistory([])}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Xóa lịch sử
                  </button>
                )}
              </div>
              {searchHistory.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Chưa có lượt tra cứu nào. Hãy nhập câu hỏi trực tiếp tại Trang chủ để bắt đầu.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {searchHistory.map((item) => (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{item.query}</div>
                        <div className="text-slate-500 mt-0.5">
                          Căn cứ: {item.docNumber} • Trạng thái: {item.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-slate-400">{item.timestamp}</span>
                        <button
                          onClick={() => handleReplayFromHistory(item.query)}
                          className="text-[#8B261D] font-semibold hover:underline"
                        >
                          Tra cứu lại
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'account' && (
            <AccountView
              currentUser={currentUser}
              onLoginSuccess={(profile) => setCurrentUser(profile)}
              onLogout={() => setCurrentUser(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
}