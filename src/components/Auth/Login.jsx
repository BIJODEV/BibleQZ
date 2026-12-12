import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../UI/Input';
import QuizScreenFragment from '../Home/QuizScreenFragment';
import { useSlidingIndicator } from '../UI/motion';

const GoogleIcon = (props) => (
  <svg viewBox="0 0 48 48" width="20" height="20" {...props}>
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
      c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
      c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039
      l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36
      c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571
      c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24
      C44,22.659,43.862,21.35,43.611,20.083z"/>
  </svg>
);

const primaryButton =
  'w-full min-h-[48px] inline-flex items-center justify-center gap-3 rounded-2xl bg-ink px-6 text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:opacity-60';
const quietButton =
  'min-h-[48px] inline-flex items-center justify-center rounded-2xl bg-white px-6 text-base font-semibold text-ink hover:bg-sky-tint-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';

const Login = () => {
  const [activeTab, setActiveTab] = useState('google'); // 'google' or 'phone'
  const [phoneNumber, setPhoneNumber] = useState('');
  const tabs = useSlidingIndicator(activeTab);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signInWithGoogle, sendOTP, verifyOTP } = useAuth();

  // The reCAPTCHA is tied to the container below; drop it with this screen so the next visit makes a fresh one.
  useEffect(
    () => () => {
      try {
        window.recaptchaVerifier?.clear();
      } catch {
        /* already gone */
      }
      window.recaptchaVerifier = undefined;
    },
    []
  );

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    try {
      setLoading(true);
      setError('');

      if (!phoneNumber) {
        setError('Please enter your phone number');
        return;
      }

      // Format phone number (add country code if missing)
      let formattedNumber = phoneNumber;
      if (!phoneNumber.startsWith('+')) {
        formattedNumber = `+91${phoneNumber}`; // Default to India
      }

      const result = await sendOTP(formattedNumber);
      setConfirmationResult(result);
      setOtpSent(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    try {
      setLoading(true);
      setError('');

      if (!otp) {
        setError('Please enter the OTP');
        return;
      }

      await verifyOTP(confirmationResult, otp);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
  };

  const resetPhoneAuth = () => {
    setOtpSent(false);
    setOtp('');
    setPhoneNumber('');
    setConfirmationResult(null);
    setError('');
  };

  const tabClass = (tab) =>
    `relative z-[1] flex-1 min-h-[48px] rounded-xl px-4 text-base font-semibold transition-[color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
      activeTab === tab ? `text-ink ${tabs.ready ? '' : 'bg-white'}` : 'text-ink/70 hover:text-ink'
    }`;

  return (
    <section className="grid lg:grid-cols-12 lg:min-h-[calc(100svh-4.5rem)]">
      {/* What you get */}
      <div className="lg:col-span-7 bg-night text-white px-4 sm:px-8 lg:pl-[calc((100vw-1024px)/2+1rem)] xl:pl-[calc((100vw-1280px)/2+1rem)] 2xl:pl-[calc((100vw-1536px)/2+1rem)] lg:pr-16 pt-1 pb-5 md:pt-20 md:pb-12 lg:pb-24">
        <h1 className="font-display text-[28px] md:text-7xl leading-[1.1] md:leading-[1] tracking-[-0.02em] md:max-w-[14ch]">
          Create a quiz for your group
        </h1>
        <p className="mt-2 text-sm text-white/80 md:hidden">Share one link and watch the answers arrive.</p>
        <p className="max-md:hidden md:mt-6 text-base md:text-xl leading-relaxed text-white/90 max-w-[46ch]">
          Write the questions once, share one link, and watch the answers arrive as people finish. Nobody answering
          needs an account.
        </p>
        <div className="hidden lg:block mt-14 max-w-xl">
          <QuizScreenFragment />
        </div>
      </div>

      {/* Sign in */}
      <div className="lg:col-span-5 bg-paper-tone px-4 sm:px-8 lg:px-12 xl:px-16 pt-6 pb-8 md:pt-16 md:pb-14 lg:pt-24 lg:pb-24">
        <div className="w-full max-w-md">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-[-0.01em] text-ink">Sign in to start</h2>
          <p className="mt-2 text-base text-ink/80">Free. Your quizzes and their results stay in your account.</p>

          <div
            ref={tabs.containerRef}
            role="tablist"
            aria-label="Sign-in methods"
            className="relative isolate mt-5 md:mt-8 flex gap-1 rounded-2xl bg-ink/[0.06] p-1"
          >
            <span aria-hidden="true" className="rounded-xl bg-white" style={tabs.indicatorStyle} />
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'google'}
              data-seg="google"
              onClick={() => switchTab('google')}
              className={tabClass('google')}
            >
              Google
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'phone'}
              data-seg="phone"
              onClick={() => switchTab('phone')}
              className={tabClass('phone')}
            >
              Phone OTP
            </button>
          </div>

          <div className="min-h-[1rem]" aria-live="assertive">
            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-base text-rose-800">
                {error}
              </p>
            )}
          </div>

          {activeTab === 'google' && (
            <div className="mt-5">
              <button type="button" onClick={handleGoogleSignIn} disabled={loading} className={primaryButton}>
                <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                  <GoogleIcon aria-hidden="true" />
                </span>
                {loading ? 'Signing in…' : 'Continue with Google'}
              </button>
            </div>
          )}

          {activeTab === 'phone' && (
            <div className="mt-5">
              {!otpSent ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendOTP();
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label htmlFor="login-phone-number" className="block text-base font-semibold text-ink mb-2">
                      Phone number
                    </label>
                    <Input
                      id="login-phone-number"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Enter your phone number"
                      className="min-h-[52px] !text-base"
                      required
                    />
                    <p className="text-sm text-ink/75 mt-2">With the country code, like +44. Without one, +91 is used.</p>
                  </div>
                  <button type="submit" disabled={loading} className={primaryButton}>
                    {loading ? 'Sending OTP…' : 'Send OTP'}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerifyOTP();
                  }}
                  className="space-y-4"
                >
                  <p className="rounded-xl bg-emerald-50 px-4 py-3 text-base text-emerald-800">
                    Code sent to {phoneNumber}.
                  </p>
                  <div>
                    <label htmlFor="login-otp-code" className="block text-base font-semibold text-ink mb-2">
                      The 6-digit code
                    </label>
                    <Input
                      id="login-otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="min-h-[48px] !text-lg tracking-[0.2em]"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={loading} className={`${primaryButton} flex-1`}>
                      {loading ? 'Verifying…' : 'Verify OTP'}
                    </button>
                    <button type="button" onClick={resetPhoneAuth} className={quietButton}>
                      Back
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Firebase draws its invisible reCAPTCHA here for phone sign-in. */}
          <div id="recaptcha-container" />

          <p className="mt-8 text-sm text-ink/75">
            Your sign-in is used only to keep your quizzes and their results.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;
