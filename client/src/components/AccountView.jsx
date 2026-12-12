import React, { useState } from 'react';
import { UserCheck, LogIn, UserPlus, LogOut, ShieldCheck, Building2, BadgeCheck } from 'lucide-react';

export default function AccountView({ currentUser, onLoginSuccess, onLogout }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen'); // 'citizen' | 'officer'
  const [unit, setUnit] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!phoneOrEmail.trim() || !password.trim()) {
      setMessage('Vui lòng nhập đầy đủ thông tin tài khoản và mật khẩu.');
      return;
    }

    if (authMode === 'register' && !fullName.trim()) {
      setMessage('Vui lòng nhập họ và tên đầy đủ.');
      return;
    }

    const userProfile = {
      name: authMode === 'register' ? fullName.trim() : fullName.trim() || 'Huỳnh Thị Ngọc Trân',
      account: phoneOrEmail.trim(),
      role: role === 'officer' ? 'Cán bộ Một cửa cấp xã' : 'Công dân',
      unit: unit.trim() || 'UBND Phường Phú Lợi',
      verifiedVNeID: true,
    };

    onLoginSuccess(userProfile);
    setMessage('');
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header thẻ tài khoản */}
        <div className="bg-[#8B261D] px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">Quản lý Tài khoản Định danh & Tra cứu</h2>
            <p className="text-xs text-white/80 mt-0.5">
              Dành cho Công dân và Cán bộ Bộ phận Một cửa cấp xã/phường
            </p>
          </div>
          <UserCheck className="w-7 h-7 text-white/90" />
        </div>

        <div className="p-6">
          {/* Nếu đã đăng nhập */}
          {currentUser ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-14 h-14 rounded-full bg-[#8B261D] text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {currentUser.name
                    .split(' ')
                    .slice(-2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{currentUser.name}</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Đã xác thực
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    Tài khoản: <strong>{currentUser.account}</strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#8B261D]" />
                      Vai trò: <strong className="text-slate-800">{currentUser.role}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-[#8B261D]" />
                      Đơn vị: <strong className="text-slate-800">{currentUser.unit}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất tài khoản</span>
                </button>
              </div>
            </div>
          ) : (
            /* Form Đăng nhập / Đăng ký */
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setMessage('');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                    authMode === 'login'
                      ? 'bg-white text-[#8B261D] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setMessage('');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                    authMode === 'register'
                      ? 'bg-white text-[#8B261D] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Đăng ký tài khoản</span>
                </button>
              </div>

              {message && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {authMode === 'register' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Họ và tên *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ví dụ: Huỳnh Thị Ngọc Trân"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Số định danh cá nhân (CCCD) / Số điện thoại hoặc Email *
                  </label>
                  <input
                    type="text"
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    placeholder="Nhập số CCCD, số điện thoại hoặc email"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mật khẩu *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                  />
                </div>

                {authMode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Đối tượng sử dụng</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                      >
                        <option value="citizen">Công dân</option>
                        <option value="officer">Cán bộ Một cửa cấp xã</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Đơn vị / Địa phương</label>
                      <input
                        type="text"
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        placeholder="Ví dụ: Phường Phú Lợi"
                        className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B261D]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#8B261D] hover:bg-[#701D16] text-white font-bold py-2.5 rounded-xl text-sm transition shadow-sm"
                >
                  {authMode === 'login' ? 'Đăng nhập hệ thống' : 'Hoàn tất đăng ký'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}