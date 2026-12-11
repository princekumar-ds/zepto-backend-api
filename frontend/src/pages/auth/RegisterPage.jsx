import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractApiError } from '../../utils/formatters';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ email: email.trim(), password });
      toast.success('Account created! Please sign in to continue.');
      navigate('/login');
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F0FF] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl bg-white shadow-2xl overflow-hidden border border-purple-100">
        {/* Left Brand Panel */}
        <div className="relative bg-gradient-to-br from-zepto-purple-dark via-zepto-purple to-[#6B0F9C] p-8 sm:p-10 text-white flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-zepto-pink/30 blur-2xl pointer-events-none" />
          <div className="absolute -left-14 -bottom-14 h-48 w-48 rounded-full bg-purple-400/20 blur-2xl pointer-events-none" />

          <div className="relative space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zepto-pink text-white shadow-md">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">zepto</span>
            </Link>

            <div className="space-y-3 pt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pink-200">
                <Sparkles className="h-3.5 w-3.5" />
                Join Zepto Express
              </span>
              <h1 className="text-3xl font-extrabold leading-tight">
                Unlock lightning-fast doorstep delivery.
              </h1>
              <p className="text-sm text-purple-100/90 leading-relaxed">
                Create your account in seconds and enjoy free delivery on orders above ₹199 plus
                exclusive promo codes.
              </p>
            </div>
          </div>

          <div className="relative mt-8 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="font-extrabold text-base text-white">10 Mins</p>
              <p className="text-purple-200 mt-0.5">Express delivery</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="font-extrabold text-base text-white">ZEPTO10</p>
              <p className="text-purple-200 mt-0.5">10% off welcome</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Create account</h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign up with your email and password
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-zepto-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-zepto-purple/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-zepto-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-zepto-purple/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-zepto-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-zepto-purple/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zepto-pink hover:bg-zepto-pink-hover disabled:opacity-60 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/20 transition-all"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-5">
            <span>Already have an account?</span>
            <Link
              to="/login"
              className="font-bold text-zepto-purple hover:text-zepto-pink transition-colors"
            >
              Sign in →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
