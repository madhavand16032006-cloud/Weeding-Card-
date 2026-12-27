import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { COUPLE_PORTRAIT_URL } from '../config/templates.ts';
import { useAuth } from '../context/AuthContext.tsx';

export function AuthPage() {
  const { login, register } = useAuth();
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
    <div className="min-h-screen bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto grid max-w-[1160px] items-stretch px-6 py-12 lg:grid-cols-12 lg:px-10 lg:py-20">
        <div className="hidden overflow-hidden border border-r-0 border-[#171717]/12 lg:col-span-6 lg:block">
          <SafeImage
            src={COUPLE_PORTRAIT_URL}
            alt="South Indian couple celebrating in heritage courtyard"
            className="h-full w-full object-cover"
            fallbackTitle="Omtecho Studio"
          />
        </div>

        <div className="border border-[#171717]/12 bg-white p-8 sm:p-12 lg:col-span-6">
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
          <p className="mt-2 text-sm text-[#171717]/65">
            {mode === 'register'
              ? 'Save drafts, manage wedding events, and collect guest RSVPs in one private dashboard.'
              : mode === 'forgot'
              ? 'Enter your account email for password recovery instructions.'
              : 'Sign in to continue crafting your wedding invitation and viewing RSVPs.'}
          </p>

          <div className="mt-6 flex border border-[#171717]/12 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfo('');
              }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                mode === 'login' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/70'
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
                mode === 'register' ? 'bg-[#171717] text-[#F8F4EC]' : 'text-[#171717]/70'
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
