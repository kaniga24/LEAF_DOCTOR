import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from '../components/BrandMark';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/app/dashboard';

  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password, organization.trim());
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] grid grid-cols-1 lg:grid-cols-12">
      {/* Left photographic editorial panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#103A2B] text-white flex-col justify-between p-12 overflow-hidden">
        <img
          src="/src/assets/images/field_agronomy_lab_1798032021725.jpg"
          alt="Research greenhouse"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#103A2B]/95 via-[#103A2B]/65 to-[#103A2B]/70" />

        <div className="relative z-10">
          <Link to="/">
            <BrandMark light />
          </Link>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <h2 className="font-display text-3xl font-semibold text-white leading-snug text-balance">
            Track leaf health assessments across every crop and growing season.
          </h2>
          <p className="text-sm text-[#D3E2D5] leading-relaxed">
            Your workspace stores private leaf analyses, severity histories, real analytics charts,
            and downloadable PDF pathology reports.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 py-12">
        <div className="w-full max-w-md mx-auto space-y-8">
          <div className="lg:hidden">
            <Link to="/">
              <BrandMark />
            </Link>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight">
              {mode === 'login' ? 'Sign in to PlantCare AI' : 'Create your workspace'}
            </h1>
            <p className="text-sm text-[#526056]">
              {mode === 'login'
                ? 'Access your saved leaf detections, analytics, and reports.'
                : 'Start analysing leaf photographs and managing crop health records.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="block text-sm font-medium text-[#202A24]">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Elena Alvarez"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE2DA] rounded-md text-[#202A24] placeholder:text-[#8E9890] focus:outline-none focus:border-[#174B35]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="auth-org" className="block text-sm font-medium text-[#202A24]">
                    Farm or organization <span className="text-[#758078] font-normal">(optional)</span>
                  </label>
                  <input
                    id="auth-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Cedar Valley Growers"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE2DA] rounded-md text-[#202A24] placeholder:text-[#8E9890] focus:outline-none focus:border-[#174B35]"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#202A24]">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE2DA] rounded-md text-[#202A24] placeholder:text-[#8E9890] focus:outline-none focus:border-[#174B35]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-sm font-medium text-[#202A24]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE2DA] rounded-md text-[#202A24] placeholder:text-[#8E9890] focus:outline-none focus:border-[#174B35]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md transition-colors mt-2"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-[#526056] text-center">
            {mode === 'login' ? (
              <>
                New to PlantCare AI?{' '}
                <Link to="/register" className="font-medium text-[#174B35] hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-[#174B35] hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
