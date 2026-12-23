import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const url = isRegister 
      ? 'http://localhost:8787/api/auth/register' 
      : 'http://localhost:8787/api/auth/login';

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        if (isRegister) {
          Swal.fire({
            icon: 'success',
            title: 'Registration Successful',
            text: 'You can now log in with your credentials.',
            background: '#1f2937',
            color: '#ffffff',
            confirmButtonColor: '#6366f1'
          });
          setIsRegister(false);
          setFormData({ ...formData, password: '' });
        } else {
          login(data.token, data.user);
          Swal.fire({
            icon: 'success',
            title: 'Welcome back!',
            text: `Logged in as ${data.user.name}`,
            background: '#1f2937',
            color: '#ffffff',
            timer: 1500,
            showConfirmButton: false
          });
          navigate('/');
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: data.error || 'Something went wrong!',
          background: '#1f2937',
          color: '#ffffff',
          confirmButtonColor: '#6366f1'
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to connect to the server.',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center pt-24 md:pt-24 px-4 pb-24">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-gray-900 rounded-3xl shadow-2xl border border-gray-800 overflow-hidden">
          {/* Header */}
          <div className="p-8 text-center border-b border-gray-800">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <span className="text-4xl">🔐</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isRegister ? 'สร้างบัญชีใหม่' : 'ยินดีต้อนรับกลับ'}
            </h1>
            <p className="text-gray-400 mt-2">
              {isRegister ? 'กรุณากรอกข้อมูลเพื่อสมัครสมาชิก' : 'กรุณาเข้าสู่ระบบเพื่อเข้าถึงบัญชีของคุณ'}
            </p>
          </div>

          {/* Form */}
          <div className="p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Name (Only for Register) */}
              {isRegister && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    ชื่อผู้ใช้
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    placeholder="John Doe"
                  />
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  อีเมล
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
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
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-2xl px-5 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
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
              {!isRegister && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 accent-indigo-600 bg-gray-800 border-gray-600" 
                    />
                    <span className="text-gray-400">จดจำฉัน</span>
                  </label>
                  <a href="#" className="text-indigo-400 hover:text-indigo-500 hover:underline transition">
                    ลืมรหัสผ่าน?
                  </a>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-4 rounded-2xl font-semibold text-lg transition-all active:scale-95 shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'กำลังโหลด...' : (isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ')}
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

          {/* Toggle Register/Login */}
          <div className="px-8 py-6 border-t border-gray-800 text-center text-sm">
            <span className="text-gray-400">
              {isRegister ? 'มีบัญชีอยู่แล้ว? ' : 'ยังไม่มีบัญชี? '}
            </span>
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-indigo-400 hover:text-indigo-500 font-semibold hover:underline"
            >
              {isRegister ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
            </button>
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