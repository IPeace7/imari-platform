import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Lock, Mail } from 'lucide-react';
import { ImariLogo } from '../components/ImariLogo';
import { ApiError, authApi } from '../lib/api';
import { AppRoute } from '../types';

interface RecoveryPageProps {
  mode: 'forgot-password' | 'reset-password' | 'verify-email';
  token?: string;
  onNavigate: (route: AppRoute) => void;
}

const COPY = {
  'forgot-password': {
    title: 'Reset your password',
    subtitle: 'Enter your account email and we will send you a reset link.',
  },
  'reset-password': {
    title: 'Choose a new password',
    subtitle: 'Pick a strong password you do not use elsewhere.',
  },
  'verify-email': {
    title: 'Verifying your email',
    subtitle: 'One moment…',
  },
} as const;

export const RecoveryPage: React.FC<RecoveryPageProps> = ({
  mode,
  token,
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [verifyState, setVerifyState] = useState<'pending' | 'ok' | 'fail'>(
    mode === 'verify-email' ? 'pending' : 'ok',
  );

  useEffect(() => {
    if (mode !== 'verify-email' || !token) {
      if (mode === 'verify-email') setVerifyState('fail');
      return;
    }
    let cancelled = false;
    authApi
      .verifyEmail(token)
      .then(() => !cancelled && setVerifyState('ok'))
      .catch(() => !cancelled && setVerifyState('fail'));
    return () => {
      cancelled = true;
    };
  }, [mode, token]);

  const copy = COPY[mode];

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authApi.forgotPassword(email.trim());
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not reach the server.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!token) {
      setError('This reset link is missing its token.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not reach the server.',
      );
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full h-11.5 pl-11 pr-4 rounded-full border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]';
  const btnCls =
    'w-full h-11.5 rounded-full bg-[#15803D] hover:bg-[#116831] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer';

  return (
    <div className="min-h-screen w-full bg-white flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-[420px]">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </button>

        <div className="mb-6">
          <ImariLogo variant="auth-dark-bg" size="md" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">{copy.title}</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">{copy.subtitle}</p>

        {mode === 'verify-email' && (
          <div className="rounded-lg border px-4 py-6 text-center">
            {verifyState === 'pending' && (
              <Loader2 className="w-6 h-6 animate-spin text-[#15803D] mx-auto" />
            )}
            {verifyState === 'ok' && (
              <>
                <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">
                  Email verified
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  You can now log in with your account.
                </p>
              </>
            )}
            {verifyState === 'fail' && (
              <p className="text-sm font-semibold text-rose-600">
                This verification link is invalid or has expired.
              </p>
            )}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="mt-4 text-sm font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Go to login
            </button>
          </div>
        )}

        {mode === 'forgot-password' &&
          (done ? (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-4">
              <p className="text-sm font-semibold text-emerald-800">
                Check your email
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                If an account exists for that address, a reset link is on its
                way.
              </p>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
              </div>
              {error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}
              <button type="submit" disabled={busy} className={btnCls}>
                {busy ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          ))}

        {mode === 'reset-password' &&
          (done ? (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-4">
              <p className="text-sm font-semibold text-emerald-800">
                Password updated
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                You can now log in with your new password.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="mt-3 text-sm font-semibold text-[#15803D] hover:underline cursor-pointer"
              >
                Go to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New password (min 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputCls}
                />
              </div>
              {error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}
              <button type="submit" disabled={busy} className={btnCls}>
                {busy ? 'Updating…' : 'Update password'}
              </button>
            </form>
          ))}
      </div>
    </div>
  );
};
