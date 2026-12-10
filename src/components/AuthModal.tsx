import { useEffect, useRef, useState } from 'react';
import { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { Eye, EyeOff, KeyRound, Mail, Phone, X } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { auth } from '../lib/firebase';

export function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    sendPhoneOtp,
    confirmPhoneOtp,
    t,
  } = useWorkspace();

  const [tab, setTab] = useState<'email' | 'phone'>('email');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  function clearRecaptcha() {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // ignore clear errors
      }
      recaptchaRef.current = null;
    }
  }

  useEffect(() => {
    if (!authModalOpen) {
      clearRecaptcha();
      setLocalError(null);
      setLocalSuccess(null);
      setBusy(false);
    }
  }, [authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) {
    return null;
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    setBusy(true);
    try {
      if (emailMode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(name, email, password);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setLocalError(t.auth.emailLabel);
      return;
    }
    setLocalError(null);
    setLocalSuccess(null);
    setBusy(true);
    try {
      await sendPasswordReset(email);
      setLocalSuccess(t.auth.resetSent);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    setBusy(true);
    try {
      clearRecaptcha();
      const verifier = new RecaptchaVerifier(auth, 'blast-phone-recaptcha', {
        size: 'invisible',
      });
      recaptchaRef.current = verifier;
      const result = await sendPhoneOtp(phoneNumber, verifier);
      setConfirmationResult(result);
    } catch (err) {
      clearRecaptcha();
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmationResult) return;
    setLocalError(null);
    setLocalSuccess(null);
    setBusy(true);
    try {
      await confirmPhoneOtp(confirmationResult, otpCode);
      setConfirmationResult(null);
      setOtpCode('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleClick() {
    setLocalError(null);
    setLocalSuccess(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
      onClick={closeAuthModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="blast-auth-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="blast-auth-title" className="text-lg font-bold text-slate-900">
              {t.auth.modalTitle}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{t.auth.modalSubtitle}</p>
          </div>
          <button
            type="button"
            aria-label={t.auth.closeLabel}
            onClick={closeAuthModal}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'email'}
              onClick={() => {
                setTab('email');
                setLocalError(null);
                setLocalSuccess(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'email'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.auth.tabEmail}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'phone'}
              onClick={() => {
                setTab('phone');
                setLocalError(null);
                setLocalSuccess(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'phone'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.auth.tabPhone}</span>
            </button>
          </div>

          {localError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg leading-relaxed"
            >
              {localError}
            </div>
          )}

          {localSuccess && (
            <div
              role="status"
              className="px-3.5 py-2.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg leading-relaxed"
            >
              {localSuccess}
            </div>
          )}

          {tab === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              <div className="flex items-center gap-4 text-xs border-b border-slate-100 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('signin');
                    setLocalError(null);
                    setLocalSuccess(null);
                  }}
                  className={`font-semibold pb-1 border-b-2 transition-colors ${
                    emailMode === 'signin'
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.auth.emailSignInMode}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('signup');
                    setLocalError(null);
                    setLocalSuccess(null);
                  }}
                  className={`font-semibold pb-1 border-b-2 transition-colors ${
                    emailMode === 'signup'
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.auth.emailSignUpMode}
                </button>
              </div>

              {emailMode === 'signup' && (
                <div className="space-y-1">
                  <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700">
                    {t.auth.nameLabel}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.auth.namePlaceholder}
                    maxLength={120}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-slate-700"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  {emailMode === 'signin' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleForgotPassword()}
                      className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full ps-3 pe-10 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>
                  {busy
                    ? t.auth.submitting
                    : emailMode === 'signin'
                      ? t.auth.signInSubmit
                      : t.auth.signUpSubmit}
                </span>
              </button>
            </form>
          ) : confirmationResult ? (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="auth-otp" className="block text-xs font-medium text-slate-700">
                  {t.auth.codeLabel}
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder={t.auth.codePlaceholder}
                  className="w-full px-3 py-2 text-sm tracking-widest font-mono border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
                >
                  {busy ? t.auth.verifyingCode : t.auth.verifyCode}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirmationResult(null);
                    setOtpCode('');
                    setLocalError(null);
                  }}
                  className="px-3 py-2.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  {t.auth.changePhone}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSendOtp} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-700">
                  {t.auth.phoneLabel}
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  dir="ltr"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t.auth.phonePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                <p className="text-[11px] text-slate-500 leading-relaxed">{t.auth.phoneHint}</p>
              </div>

              <div id="blast-phone-recaptcha" />

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? t.auth.sendingCode : t.auth.sendCode}</span>
              </button>
            </form>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="px-3 text-[11px] text-slate-400 whitespace-nowrap">
              {t.auth.orDivider}
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogleClick()}
            className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-xs font-semibold border border-slate-300 bg-white text-slate-800 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{t.auth.continueWithGoogle}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
