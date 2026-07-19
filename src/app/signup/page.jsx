'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import StepAccountType from './components/StepAccountType';
import StepCredentials from './components/StepCredentials';
import StepCompanyInfo from './components/StepCompanyInfo';
import StepVerification from './components/StepVerification';
import { useToast } from '../../components/toast/ToastContext';

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    accountType: '',
    email: '',
    password: '',
    teamSize: '',
    companyName: '',
    plan: '',
  });

  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => prev - 1);

  const updateFormData = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleSignupSubmit = async () => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        showToast('Success', data.message || 'OTP sent successfully', 'success');
        nextStep(); // Go to OTP verification step
      } else {
        showToast('Error', data.error || 'Failed to sign up', 'error');
      }
    } catch (error) {
      showToast('Error', 'An unexpected error occurred', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f9f9f9] font-sans">
      <div className="w-full max-w-[480px] bg-white rounded-3xl p-10 md:p-12 border border-gray-100 flex flex-col items-center">
        {currentStep === 1 && (
          <StepAccountType 
            formData={formData} 
            updateFormData={updateFormData} 
            nextStep={nextStep} 
          />
        )}
        {currentStep === 2 && (
          <StepCredentials 
            formData={formData} 
            updateFormData={updateFormData}
            nextStep={() => {
              if (formData.accountType === 'Personal Account') {
                handleSignupSubmit();
              } else {
                nextStep();
              }
            }}
            prevStep={prevStep}
          />
        )}
        {currentStep === 3 && (
          <StepCompanyInfo 
            formData={formData} 
            updateFormData={updateFormData} 
            prevStep={prevStep}
            onSubmit={handleSignupSubmit}
          />
        )}
        {currentStep === 4 && (
          <StepVerification 
            email={formData.email}
            onChangeEmail={() => setCurrentStep(2)}
            onVerified={async () => {
              showToast('Verified', 'Account verified successfully. Logging in...', 'success');
              const res = await signIn('credentials', {
                redirect: false,
                email: formData.email,
                password: formData.password,
              });
              if (res?.ok) {
                router.push('/dashboard');
              } else {
                router.push('/login');
              }
            }}
          />
        )}
      </div>
      <p className="mt-8 text-xs text-gray-400 font-medium">© 2026 SnowUI</p>
    </div>
  );
}
