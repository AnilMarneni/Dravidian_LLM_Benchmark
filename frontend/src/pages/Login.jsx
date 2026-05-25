import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Terminal, Shield, Cpu, Activity } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      let result;
      if (isLogin) {
        result = await login(email, password);
      } else {
        result = await signup(name, email, password);
      }

      if (result.success) {
        navigate('/');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-lg p-8 relative overflow-hidden">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-2.5 bg-zinc-950 rounded border border-zinc-800 mb-3">
            <Cpu className="w-5 h-5 text-zinc-300" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            IndicParam-Eval
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">
            Low-Resource Indic LLM Benchmarking Platform
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-zinc-950 p-1 rounded-md mb-6 border border-zinc-800">
          <button
            type="button"
            className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all ${
              isLogin
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
            onClick={() => {
              setIsLogin(true);
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all ${
              !isLogin
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
            onClick={() => {
              setIsLogin(false);
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/20 border border-red-900/30 text-red-400 rounded-md text-xs flex items-center gap-2">
            <Shield className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter name"
                className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="name@university.edu"
              className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full bg-zinc-950 border border-zinc-800 rounded py-2 px-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded py-2 px-4 font-semibold text-xs transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin"></div>
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Get Started'
            )}
          </button>
        </form>

        {/* Feature badges for resume impact */}
        <div className="mt-8 pt-5 border-t border-zinc-800 flex justify-between text-[9px] font-medium text-zinc-500 tracking-tight">
          <span className="flex items-center gap-1">
            <Shield className="w-3 h-3 text-zinc-400" /> JWT Encrypted
          </span>
          <span className="flex items-center gap-1">
            <Activity className="w-3 h-3 text-zinc-400" /> Redis Queues
          </span>
          <span className="flex items-center gap-1">
            <Terminal className="w-3 h-3 text-zinc-400" /> Indic NLP
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
