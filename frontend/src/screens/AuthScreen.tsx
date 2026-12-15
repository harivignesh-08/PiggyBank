import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { usePiggyBank } from '../context/PiggyBankContext';
import {
  PiggyBankBrandIcon,
  WelcomePiggyIllustration,
} from '../components/PiggyGraphics';

export const AuthScreen: React.FC = () => {
  const {
    authMode,
    isLoading,
    errorMessage,
    infoMessage,
    resetTokenHint,
    setAuthMode,
    login,
    register,
    requestPasswordReset,
    confirmPasswordReset,
  } = usePiggyBank();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);

  // Forgot/Reset password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetNewPw, setResetNewPw] = useState('');
  const [showResetPw, setShowResetPw] = useState(false);

  useEffect(() => {
    if (resetTokenHint) {
      setResetToken(resetTokenHint);
    }
  }, [resetTokenHint]);

  const headerTitle =
    authMode === 'login'
      ? 'Welcome Back'
      : authMode === 'register'
      ? 'Create Account'
      : 'Reset Password';

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(loginEmail, loginPassword);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(regName, regEmail, regNumber, regPassword);
  };

  const handleResetConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await confirmPasswordReset(resetToken, resetNewPw);
  };

  return (
    <div className="min-h-screen bg-[#F5FAF7] flex flex-col lg:flex-row">
      {/* Mobile Curved Green Header */}
      <div className="lg:hidden relative overflow-hidden">
        <div className="bg-gradient-to-r from-[#0D7C39] via-[#149A48] to-[#22B55A] pt-8 pb-12 px-5 text-white relative">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
          <div className="absolute -left-8 bottom-0 w-28 h-28 rounded-full bg-white/5" />
          <div className="relative flex items-center justify-center">
            {authMode !== 'login' && (
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                aria-label="Back to sign in"
                className="absolute left-0 p-2 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-xl font-bold tracking-tight">{headerTitle}</h1>
          </div>
        </div>
        <svg
          viewBox="0 0 1440 90"
          className="w-full h-6 -mt-6 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,45 C420,95 1020,-5 1440,50 L1440,90 L0,90 Z"
            fill="#F5FAF7"
          />
        </svg>
      </div>

      {/* Desktop Showcase Left Panel */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[48%] bg-gradient-to-br from-[#0D7C39] via-[#149A48] to-[#22B55A] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -left-16 bottom-16 w-72 h-72 rounded-full bg-white/10 pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/95 flex items-center justify-center shadow-md">
            <PiggyBankBrandIcon size={38} />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight block">PiggyBank</span>
            <span className="text-xs text-white/85 font-medium">
              Save Today. Secure Tomorrow.
            </span>
          </div>
        </div>

        <div className="relative z-10 my-auto py-10 space-y-8">
          <div className="flex items-center gap-6">
            <div className="flex-1 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                Secure Member Portal
              </span>
              <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
                Manage your account with calm confidence.
              </h2>
              <p className="text-white/85 text-sm leading-relaxed max-w-md">
                Sign in to view your PiggyBank profile, keep your personal contact details current,
                and protect your account credentials.
              </p>
            </div>
            <WelcomePiggyIllustration className="w-36 h-32 shrink-0 animate-float-slow" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15">
              <UserCheck className="w-5 h-5 text-[#FDE68A] mb-2" />
              <p className="font-bold text-sm">Member Access</p>
              <p className="text-xs text-white/80 mt-0.5">
                Quick sign in and new account onboarding.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15">
              <User className="w-5 h-5 text-[#FDE68A] mb-2" />
              <p className="font-bold text-sm">Profile Control</p>
              <p className="text-xs text-white/80 mt-0.5">
                Update your name, phone number, and view status.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15">
              <ShieldCheck className="w-5 h-5 text-[#FDE68A] mb-2" />
              <p className="font-bold text-sm">JWT Security</p>
              <p className="text-xs text-white/80 mt-0.5">
                Password updates, reset tokens &amp; protected sessions.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/75">
          PiggyBank Auth &amp; Profile • Powered by React &amp; Spring Boot
        </p>
      </div>

      {/* Form Column */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-6 sm:px-8 lg:px-12">
        <div className="w-full max-w-md space-y-5">
          {/* Brand row */}
          <div className="flex items-center justify-center lg:justify-start gap-3">
            <PiggyBankBrandIcon size={46} />
            <div>
              <h2 className="text-2xl font-extrabold text-[#141E18] tracking-tight">
                PiggyBank
              </h2>
              <p className="text-xs text-[#6B7280]">Save Today. Secure Tomorrow.</p>
            </div>
          </div>

          {/* Alerts */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FCE8E6] border border-[#F5C2BE] px-4 py-3 text-sm text-[#C53030] font-medium"
            >
              {errorMessage}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded-2xl bg-[#E3F7EA] border border-[#BDEBCB] px-4 py-3 text-sm text-[#0D7C39] font-medium flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#149A48]" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Auth Card */}
          <div className="bg-white rounded-3xl border border-[#E5EFE8] shadow-sm p-6 sm:p-7">
            {authMode === 'login' && (
              <form noValidate onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[#141E18]">Sign In to PiggyBank</h3>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Access your account profile and security settings
                  </p>
                </div>

                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-[#141E18] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="hari.vignesh@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#141E18] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showLoginPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
                    >
                      {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-xs font-semibold text-[#149A48] hover:text-[#0D7C39] cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-2xl bg-[#149A48] hover:bg-[#0D7C39] disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-[#149A48]/20 transition-all cursor-pointer"
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </button>

                <p className="text-center text-xs text-[#6B7280] pt-1">
                  New to PiggyBank?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="font-bold text-[#149A48] hover:text-[#0D7C39] cursor-pointer"
                  >
                    Create Account
                  </button>
                </p>
              </form>
            )}

            {authMode === 'register' && (
              <form noValidate onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <h3 className="text-xl font-bold text-[#141E18]">Create Your Account</h3>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Register to set up your PiggyBank member profile
                  </p>
                </div>

                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-[#141E18] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Hari Vignesh"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#141E18] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="hari.vignesh@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-number" className="block text-xs font-semibold text-[#141E18] mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-number"
                      type="tel"
                      autoComplete="tel"
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-[#141E18] mb-1">
                    Password (min 8 chars)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reg-password"
                      type={showRegPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
                    >
                      {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-2xl bg-[#149A48] hover:bg-[#0D7C39] disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-[#149A48]/20 transition-all cursor-pointer mt-1"
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </button>

                <p className="text-center text-xs text-[#6B7280] pt-1">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="font-bold text-[#149A48] hover:text-[#0D7C39] cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}

            {authMode === 'forgot' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[#141E18]">Forgot &amp; Reset Password</h3>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Request a reset token, then set your new password.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#141E18]">
                    Registered Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="forgot-email"
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="hari.vignesh@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void requestPasswordReset(forgotEmail)}
                    className="w-full py-2.5 rounded-2xl border border-[#149A48] text-[#149A48] hover:bg-[#EAF8EF] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isLoading ? 'Requesting...' : 'Request Reset Token'}
                  </button>
                </div>

                <div className="border-t border-[#E5EFE8] pt-4">
                  <form noValidate onSubmit={handleResetConfirmSubmit} className="space-y-3">
                    <div>
                      <label htmlFor="reset-token" className="block text-xs font-semibold text-[#141E18] mb-1">
                        Reset Token
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="reset-token"
                          type="text"
                          value={resetToken}
                          onChange={(e) => setResetToken(e.target.value)}
                          placeholder="Paste reset token"
                          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reset-new-pw" className="block text-xs font-semibold text-[#141E18] mb-1">
                        New Password (min 8 chars)
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#149A48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="reset-new-pw"
                          type={showResetPw ? 'text' : 'password'}
                          value={resetNewPw}
                          onChange={(e) => setResetNewPw(e.target.value)}
                          placeholder="At least 8 characters"
                          className="w-full pl-10 pr-11 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm text-[#141E18]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetPw((v) => !v)}
                          aria-label="Toggle new password visibility"
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
                        >
                          {showResetPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 rounded-2xl bg-[#149A48] hover:bg-[#0D7C39] disabled:opacity-60 text-white font-semibold text-sm transition-all cursor-pointer"
                    >
                      {isLoading ? 'Resetting...' : 'Reset Password'}
                    </button>
                  </form>
                </div>

                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-center text-xs font-bold text-[#149A48] hover:text-[#0D7C39] cursor-pointer pt-1"
                >
                  Back to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
