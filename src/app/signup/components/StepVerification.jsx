import { ArrowLeft } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import useLoadingStore from '../../../store/loadingStore';
import { useToast } from '../../../components/toast/ToastContext';

export default function StepVerification({ email, onVerified, onChangeEmail }) {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  const { loading, setLoading } = useLoadingStore();
  const { showToast } = useToast();
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  const isComplete = otp.every(digit => digit !== '');

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else {
      setResendDisabled(false);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handleResend = async () => {
    try {
      setResendDisabled(true);
      setCountdown(60); // 60s cooldown
      
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (res.ok) {
        showToast('Success', 'A new verification code has been sent', 'success');
      } else {
        const data = await res.json();
        showToast('Error', data.error || 'Failed to resend code', 'error');
        setCountdown(0);
      }
    } catch (error) {
      showToast('Error', 'An unexpected error occurred', 'error');
      setCountdown(0);
    }
  };

  const handleVerify = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otp.join('') }),
      });

      const data = await res.json();
      
      if (res.ok) {
        onVerified();
      } else {
        showToast('Error', data.error || 'Invalid verification code', 'error');
      }
    } catch (error) {
      showToast('Error', 'An unexpected error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-right-4 duration-500 relative">
      <button 
        onClick={onChangeEmail}
        className="absolute left-0 top-1 p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <h2 className="text-[22px] font-bold text-gray-900 mb-2 mt-1">Two Step Verification</h2>
      <p className="text-[13px] text-gray-400 font-medium mb-8 text-center px-4">
        Enter the verification code we sent to <br/>
        <span className="text-gray-900 font-bold">{email}</span>
        <br/>
        <button 
          onClick={onChangeEmail} 
          className="text-blue-500 hover:underline mt-1 inline-block"
        >
          Change email
        </button>
      </p>

      <div className="w-full mb-8">
        <label className="block text-[13px] font-bold text-gray-900 mb-4 text-center">Type your 4 digit security code</label>
        <div className="flex justify-center gap-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={inputRefs[index]}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-16 h-16 text-center text-2xl font-bold border-2 border-gray-100 rounded-2xl focus:border-gray-900 focus:outline-none transition-colors"
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleVerify}
        disabled={!isComplete || loading}
        className="w-full bg-black text-white text-[13px] font-bold py-3.5 rounded-full transition-opacity hover:opacity-90 disabled:opacity-50 mb-6"
      >
        {loading ? 'Verifying...' : 'Submit'}
      </button>

      <p className="text-[12px] text-gray-400 font-medium text-center">
        Didn't get the code?{' '}
        <button 
          onClick={handleResend}
          disabled={resendDisabled}
          className="text-blue-500 hover:underline disabled:text-gray-300 disabled:no-underline font-bold transition-colors"
        >
          Resend {countdown > 0 ? `(${countdown}s)` : ''}
        </button>
      </p>
    </div>
  );
}
