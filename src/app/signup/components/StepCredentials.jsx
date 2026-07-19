import { EyeOff, Eye, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { signIn } from 'next-auth/react';

export default function StepCredentials({ formData, updateFormData, nextStep, prevStep }) {
  const [showPassword, setShowPassword] = useState(false);
  const [repeatPassword, setRepeatPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const isValid = formData.email.includes('@') && formData.password.length >= 8 && formData.password === repeatPassword && termsAccepted;

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-right-4 duration-500 relative">
      <button 
        onClick={prevStep}
        className="absolute left-0 top-1 p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <h2 className="text-[22px] font-bold text-gray-900 mb-2 mt-1">Sign Up</h2>
      <p className="text-[13px] text-gray-400 font-medium mb-8">Your Social Campaigns</p>

      <div className="flex gap-4 w-full mb-6">
        <button className="flex-1 flex items-center justify-center gap-2 border border-gray-100 rounded-full py-2.5 text-[12px] font-bold text-gray-900 hover:bg-gray-50 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="black"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V15.33H7.898v-3.33h2.54V9.542c0-2.502 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.87h2.773l-.443 3.33h-2.33v6.55C18.343 21.128 22 16.991 22 12c0-5.523-4.477-10-10-10z"/></svg>
          Sign in with Apple
        </button>
        <button 
          onClick={() => {
            document.cookie = `signupAccountType=${formData.accountType}; path=/; max-age=600`;
            signIn('google', { callbackUrl: '/dashboard' });
          }}
          className="flex-1 flex items-center justify-center gap-2 border border-gray-100 rounded-full py-2.5 text-[12px] font-bold text-gray-900 hover:bg-gray-50 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Sign in with Google
        </button>
      </div>

      <div className="flex items-center w-full mb-6">
        <div className="flex-1 border-t border-gray-100"></div>
        <span className="px-3 text-[12px] text-gray-400 font-medium">Or with Email</span>
        <div className="flex-1 border-t border-gray-100"></div>
      </div>

      <div className="w-full space-y-4 mb-4">
        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) => updateFormData({ email: e.target.value })}
          className="w-full border border-gray-200 rounded-full px-5 py-3 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors placeholder:text-gray-300 font-medium"
        />
        
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={formData.password}
            onChange={(e) => updateFormData({ password: e.target.value })}
            className="w-full border border-gray-200 rounded-full px-5 py-3 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors placeholder:text-gray-300 font-medium pr-12"
          />
          <button 
            type="button" 
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </div>

        <p className="text-[11px] text-gray-400 font-medium px-2">
          Use 8 or more characters with a mix of letters, numbers & symbols.
        </p>

        <input
          type="password"
          placeholder="Repeat Password"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
          className="w-full border border-gray-200 rounded-full px-5 py-3 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors placeholder:text-gray-300 font-medium"
        />
      </div>

      <div className="w-full flex items-center gap-2 mb-8 px-2">
        <input 
          type="checkbox" 
          id="terms" 
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
        />
        <label htmlFor="terms" className="text-[12px] text-gray-500 font-medium cursor-pointer">
          I Accept the <a href="#" className="text-blue-500 hover:underline">Terms</a>
        </label>
      </div>

      <button
        onClick={nextStep}
        disabled={!isValid}
        className="w-full bg-black text-white text-[13px] font-bold py-3.5 rounded-full transition-opacity hover:opacity-90 disabled:opacity-50 mb-6"
      >
        {formData.accountType === 'Personal Account' ? 'Sign Up' : 'Continue'}
      </button>

      <p className="text-[12px] text-gray-400 font-medium">
        Already have an Account? <a href="/login" className="text-blue-500 hover:underline">Sign in</a>
      </p>
    </div>
  );
}
