/**
 * LoginPage.jsx — Antigravity Auth
 * ─────────────────────────────────
 * Sign in / Sign up page with dark glass card design.
 * Quick-login buttons for Admin and Customer demo accounts.
 * 
 * INTEGRATION: Calls authAPI.login/register → dispatches to AuthContext.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res;
      if (isRegister) {
        res = await authAPI.register(form.username, form.email, form.password);
      } else {
        res = await authAPI.login(form.username, form.password);
      }
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-brand-cyan flex items-center justify-center font-bold text-void text-xl mx-auto mb-4 font-[var(--font-display)]" style={{ borderRadius: '2px' }}>
            A
          </div>
          <h1 className="text-2xl font-bold font-[var(--font-display)] text-text-primary">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {isRegister ? 'Join Antigravity today' : 'Sign in to continue'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-brand-orange/10 border border-brand-orange/20 text-brand-orange text-sm p-3 mb-4" style={{ borderRadius: '2px' }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="input-field"
            placeholder="Username"
            required
            value={form.username}
            onChange={e => setForm({...form, username: e.target.value})}
          />
          {isRegister && (
            <input
              className="input-field"
              type="email"
              placeholder="Email"
              required
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
            />
          )}
          <input
            className="input-field"
            type="password"
            placeholder="Password"
            required
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
          />
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full btn-primary py-3 cursor-pointer disabled:opacity-50 font-[var(--font-display)] font-semibold flex items-center justify-center gap-2"
          >
            {loading ? 'Loading...' : (
              <>
                {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
                {isRegister ? 'Sign Up' : 'Sign In'}
              </>
            )}
          </button>
        </form>

        {/* Toggle */}
        <div className="text-center mt-6">
          <button
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            className="text-brand-cyan text-sm hover:underline cursor-pointer bg-transparent border-none"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

        {/* Quick Login */}
        <div className="mt-6 pt-4 border-t border-glass-border">
          <p className="text-text-muted text-xs text-center mb-3 uppercase tracking-wider font-semibold">Quick Login</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setForm({ username: 'admin', password: 'admin123', email: '' })}
              className="btn-secondary text-xs py-2 cursor-pointer"
            >Admin</button>
            <button
              onClick={() => setForm({ username: 'user', password: 'user123', email: '' })}
              className="btn-secondary text-xs py-2 cursor-pointer"
            >Customer</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
