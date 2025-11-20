import { useState, useEffect } from 'react';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react';

interface OtpVerificationPageProps {
  navigate: (page: string) => void;
  email: string;
  isSignup: boolean;
  onLogin: (user: any) => void;
}

export default function OtpVerificationPage({ navigate, email, isSignup, onLogin }: OtpVerificationPageProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  // Frontend display and guard for OTP validity window (5 minutes)
  const [otpExpiresIn, setOtpExpiresIn] = useState(300);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  // Countdown for OTP validity (client-side). The backend is the source of truth
  // and will reject expired codes; this is for better UX only.
  useEffect(() => {
    if (otpExpiresIn > 0) {
      const t = setTimeout(() => setOtpExpiresIn(otpExpiresIn - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [otpExpiresIn]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    if (otpExpiresIn <= 0) {
      setError('OTP expired. Please click Resend Code to get a new OTP.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const endpoint = isSignup ? '/api/auth/signup/verify-otp' : '/api/auth/verify-otp';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Show verification success alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-success border border-green-600 animate-slide-in';
        alertDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-semibold">${isSignup ? 'Account Created Successfully!' : 'Email Verified Successfully!'}</span>
          </div>
          <p class="text-sm mt-1 opacity-90">${isSignup ? 'Welcome! Your account has been created.' : 'Welcome back! Email verification complete.'}</p>
        `;
        document.body.appendChild(alertDiv);
        
        // Auto-remove alert after 3 seconds
        setTimeout(() => {
          if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
          }
        }, 3000);
        
        // Call onLogin after a short delay to show the alert
        setTimeout(() => {
          onLogin(data.user);
        }, 1500);
      } else {
        setError(data.message);
      }
    } catch (err: any) {
      setError(err?.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setLoading(true);
    setError('');

    try {
      const endpoint = isSignup ? '/api/auth/signup/resend-otp' : '/api/auth/login/request-otp';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        setResendTimer(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        setOtpExpiresIn(300);
        setError('');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-transparent to-red-600/5 pointer-events-none"></div>
      <div className="absolute top-20 left-10 w-32 h-32 bg-red-300 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse animation-delay-2000"></div>
      
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-10 max-w-lg w-full border border-white/20 relative z-10">
        {/* Header */}
        <div className="text-center mb-10 relative">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center text-gray-500 hover:text-gray-800 mb-6 transition-colors duration-300 group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to Login
          </button>
          
          <div className="absolute top-0 right-0">
            <div className="relative inline-block">
              <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center shadow-lg">
                <Mail className="h-7 w-7 text-red-600 drop-shadow-sm" />
              </div>
              <div className="absolute -inset-2 bg-red-600/20 rounded-full blur-md -z-10"></div>
            </div>
          </div>
          
         <h1 className="text-3xl font-bold text-black-600">

            {isSignup ? '✨ Verify Your Email' : '🔐 Email Verification Required'}
          </h1>
          
          <div className="space-y-2">
            <p className="text-gray-600 text-lg">
              We've sent a 6-digit code to
            </p>
            <p className="font-bold text-gray-900 text-lg bg-gray-50 px-4 py-2 rounded-lg border">{email}</p>
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl text-red-700 text-sm text-center font-medium shadow-sm">
            <div className="flex items-center justify-center">
              <span className="text-red-500 mr-2">⚠️</span>
              {error}
            </div>
          </div>
        )}

        {/* OTP Input */}
        <div className="mb-8">
          <label className="block text-lg font-semibold text-gray-700 mb-6 text-center">
            🔢 Enter verification code
          </label>
          <div className="flex justify-center space-x-3 mb-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-14 h-14 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 hover:shadow-md bg-gradient-to-br from-gray-50 to-white"
                placeholder="0"
              />
            ))}
          </div>
          <div className="text-center">
            <p className={`text-sm font-medium ${otpExpiresIn > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {otpExpiresIn > 0 ? (
                <span className="inline-flex items-center">
                  ⏱️ OTP valid for {Math.floor(otpExpiresIn / 60)}m {otpExpiresIn % 60}s
                </span>
              ) : (
                <span className="inline-flex items-center">
                  ⏰ OTP expired. Please click Resend Code to get a new OTP.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Verify Button */}
        <button
          onClick={handleVerifyOtp}
          disabled={loading || otp.join('').length !== 6}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 rounded-xl font-bold text-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] mb-6"
        >
          {loading ? '🔄 Verifying...' : '✅ Verify Code'}
        </button>

        {/* Resend OTP */}
        <div className="text-center space-y-4">
          <p className="text-base text-gray-600 font-medium">
            Didn't receive the code?
          </p>
          
          {canResend ? (
            <button
              onClick={handleResendOtp}
              disabled={loading}
              className="inline-flex items-center text-red-600 hover:text-red-700 font-semibold text-base bg-red-50 hover:bg-red-100 px-6 py-3 rounded-xl transition-all duration-300 hover:shadow-md transform hover:scale-105"
            >
              <RefreshCw className="h-5 w-5 mr-2" />
              🔄 Resend Code
            </button>
          ) : (
            <div className="bg-gray-50 px-6 py-3 rounded-xl border">
              <p className="text-base text-gray-600 font-medium">
                ⏳ Resend code in {resendTimer}s
              </p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 shadow-sm">
          <p className="text-sm text-blue-700 text-center font-medium">
            💡 Check your spam folder if you don't see the email
          </p>
        </div>
      </div>
    </div>
  );
}
