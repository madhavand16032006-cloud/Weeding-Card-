import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { COUPLE_PORTRAIT_URL } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';

export function AuthPage() {
  const { signInWithGoogle, login, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate(safeNext, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in with Google');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'forgot') {
      setInfo(
        'For password recovery assistance, please email our remote studio team at omtecho.tech@gmail.com from your registered account address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register(fullName.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate(safeNext, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#2A181B]">
      <Navbar />

      <main className="mx-auto grid max-w-[1160px] items-stretch px-6 py-12 lg:grid-cols-12 lg:px-10 lg:py-20">
        <div className="hidden overflow-hidden border border-r-0 border-[#702C38]/15 lg:col-span-6 lg:block">
          <SafeImage
            src={COUPLE_PORTRAIT_URL}
            alt="South Indian couple celebrating in heritage courtyard"
            className="h-full w-full object-cover"
            fallbackTitle="Omtecho Studio"
          />
        </div>

        <div className="border border-[#702C38]/15 bg-white p-8 sm:p-12 lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#702C38]">
            Customer Studio Account
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-medium">
            {mode === 'register'
              ? 'Create your Omtecho account'
              : mode === 'forgot'
              ? 'Reset your password'
              : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-[#2A181B]/65">
            {mode === 'register'
              ? 'Save drafts, manage wedding events, and collect guest RSVPs in one private dashboard.'
              : mode === 'forgot'
              ? 'Enter your account email for password recovery instructions.'
              : 'Sign in with Google to save your wedding invitations and RSVPs securely in the cloud.'}
          </p>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="mt-6 flex w-full items-center justify-center gap-3 border border-[#702C38]/25 bg-[#FCFAF6] px-4 py-3 text-sm font-medium text-[#2A181B] transition-colors hover:border-[#702C38] hover:bg-[#F8F4EC] disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-[#2A181B]/45">
            <span className="h-px flex-1 bg-[#702C38]/15" />
            Or studio email
            <span className="h-px flex-1 bg-[#702C38]/15" />
          </div>

          <div className="flex border border-[#702C38]/15 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfo('');
              }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                mode === 'login' ? 'bg-[#702C38] text-[#F8F4EC]' : 'text-[#2A181B]/70'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setInfo('');
              }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                mode === 'register' ? 'bg-[#702C38] text-[#F8F4EC]' : 'text-[#2A181B]/70'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171717]/75">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Madhavan Raj"
                  className="w-full border border-[#171717]/20 px-4 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#171717]/75">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#171717]/20 px-4 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171717]/75">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Your password'}
                  className="w-full border border-[#171717]/20 px-4 py-2.5 text-sm focus:border-[#702C38] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
                {error}
              </p>
            )}
            {info && (
              <p className="border border-[#D8B878]/60 bg-[#F8F4EC] px-3 py-2 text-xs text-[#171717]/80">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#702C38] py-3 text-sm font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'register'
                ? 'Create Account'
                : mode === 'forgot'
                ? 'Send Recovery Note'
                : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-[#171717]/60">
            {mode !== 'forgot' ? (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="underline underline-offset-4 hover:text-[#171717]"
              >
                Forgot password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="underline underline-offset-4 hover:text-[#171717]"
              >
                Back to sign in
              </button>
            )}
            <Link to="/templates" className="hover:text-[#171717]">
              Browse templates first
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
