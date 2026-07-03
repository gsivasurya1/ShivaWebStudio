import React, { useState } from 'react';
import { Lock, ShieldAlert, Loader2, KeyRound, Eye, EyeOff } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setErrorMsg('Please enter both identifier (email/phone) and password.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ identifier, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid Admin Credentials');
      }

      // Success
      if (data.token) {
        localStorage.setItem('shiva_admin_token', data.token);
        onLoginSuccess(data.token);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid Admin Credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow bg-slate-50 flex items-center justify-center py-16 px-4" id="login-container">
      <div className="max-w-md w-full" id="login-card">
        {/* Decorative elements */}
        <div className="text-center mb-8">
          <div className="mx-auto h-12 w-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="font-display font-bold text-3xl text-slate-900 tracking-tight">
            Admin Login
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto">
            Secure panel for Shiva to manage courses and study materials.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          {/* Error Banner */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs font-semibold flex items-start space-x-2.5 mb-6 animate-shake" id="login-error">
              <ShieldAlert className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" id="login-form">
            {/* Identifier input */}
            <div>
              <label htmlFor="identifier" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Email or Phone Number
              </label>
              <div className="relative">
                <input
                  id="identifier"
                  type="text"
                  required
                  placeholder="e.g. shiva@shivawebstudio.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl pl-4 pr-11 py-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-80"
              id="login-submit-btn"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying credentials...</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Log In as Shiva</span>
                </>
              )}
            </button>
          </form>

          {/* Secure disclaimer */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-[11px] text-slate-400 leading-relaxed">
            ONLY the predefined administrator account can log in. Registration and public account creation are disabled.
          </div>
        </div>
      </div>
    </div>
  );
}
