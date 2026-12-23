import { useState } from 'react';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center pt-24 md:pt-24 px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-gray-900 rounded-3xl shadow-2xl border border-gray-800 overflow-hidden">
          {/* Header */}
          <div className="p-8 text-center border-b border-gray-800">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <span className="text-4xl">🔐</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">ยินดีต้อนรับกลับ</h1>
            <p className="text-gray-400 mt-2">กรุณาเข้าสู่ระบบเพื่อเข้าถึงบัญชีของคุณ</p>
          </div>

          {/* Form */}
          <div className="p-8 space-y-6">
            <form className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  อีเมลหรือชื่อผู้ใช้
                </label>
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                  placeholder="example@email.com"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  รหัสผ่าน
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 accent-blue-600 bg-gray-800 border-gray-600" 
                  />
                  <span className="text-gray-400">จดจำฉัน</span>
                </label>
                <a href="#" className="text-blue-400 hover:text-blue-500 hover:underline transition">
                  ลืมรหัสผ่าน?
                </a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 py-4 rounded-2xl font-semibold text-lg transition-all active:scale-95 shadow-lg shadow-blue-500/30"
              >
                เข้าสู่ระบบ
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-gray-800 w-full"></div>
              <span className="absolute bg-gray-900 px-4 text-xs text-gray-500">หรือ</span>
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 py-3.5 rounded-2xl transition">
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                <span className="font-medium text-sm">Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 py-3.5 rounded-2xl transition">
                <span className="text-xl">𝕏</span>
                <span className="font-medium text-sm">X</span>
              </button>
            </div>
          </div>

          {/* Register */}
          <div className="px-8 py-6 border-t border-gray-800 text-center text-sm">
            <span className="text-gray-400">ยังไม่มีบัญชี? </span>
            <a href="#" className="text-blue-400 hover:text-blue-500 font-semibold hover:underline">
              สมัครสมาชิก
            </a>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs mt-8">
          © 2026 Your Company. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Login;