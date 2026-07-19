'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StepCompanyInfo from '../signup/components/StepCompanyInfo';
import { useToast } from '../../components/toast/ToastContext';
import { useSession } from 'next-auth/react';

export default function SetupCompanyPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: session, status, update } = useSession();

  const [formData, setFormData] = useState({
    teamSize: '',
    companyName: '',
    plan: 'Company Account',
    companyType: '',
  });

  const updateFormData = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleSetupSubmit = async () => {
    try {
      const res = await fetch('/api/companies/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        showToast('Success', 'Company profile created successfully!', 'success');
        
        // Force session update so the layout knows we have a company_id now
        await update({ company_id: data.companyId, company_name: formData.companyName }); 
        
        router.push('/dashboard');
      } else {
        showToast('Error', data.error || 'Failed to setup company', 'error');
      }
    } catch (error) {
      showToast('Error', 'An unexpected error occurred', 'error');
    }
  };

  // Prevent rendering if not authenticated
  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9]">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f9f9f9] font-sans">
      <div className="w-full max-w-[480px] bg-white rounded-3xl p-10 md:p-12 border border-gray-100 flex flex-col items-center">
        <h2 className="text-[22px] font-bold text-gray-900 mb-2 mt-1">Complete Profile</h2>
        <p className="text-[13px] text-gray-400 font-medium mb-8 text-center">
          You successfully signed in with Google! Just a few more details to set up your corporate workspace.
        </p>

        <StepCompanyInfo 
          formData={formData} 
          updateFormData={updateFormData} 
          prevStep={() => router.push('/login')}
          onSubmit={handleSetupSubmit}
        />
      </div>
      <p className="mt-8 text-xs text-gray-400 font-medium">© 2026 SnowUI</p>
    </div>
  );
}
