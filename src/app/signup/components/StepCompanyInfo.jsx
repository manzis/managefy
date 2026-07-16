import { ArrowLeft } from 'lucide-react';
import useLoadingStore from '../../../store/loadingStore';

export default function StepCompanyInfo({ formData, updateFormData, prevStep, onSubmit }) {
  const { loading, setLoading } = useLoadingStore();
  
  const isCompany = formData.plan === 'Company Account';
  const isDeveloper = formData.plan === 'Developer Account';
  const isTesting = formData.plan === 'Testing Account';

  const isValid = formData.teamSize && formData.companyName && formData.plan && formData.companyType;

  const handleSubmit = async () => {
    setLoading(true);
    await onSubmit();
    setLoading(false);
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-right-4 duration-500 relative">
      <button 
        onClick={prevStep}
        className="absolute left-0 top-1 p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors bg-gray-50 rounded-full"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
      <h2 className="text-[22px] font-bold text-gray-900 mb-8 mt-1">Account Info</h2>

      <div className="w-full space-y-5 mb-8">
        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Specify Team Size</label>
          <div className="relative">
            <select
              value={formData.teamSize}
              onChange={(e) => updateFormData({ teamSize: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors appearance-none bg-white font-medium cursor-pointer"
            >
              <option value="" disabled>Select team size</option>
              <option value="1-10">1 - 10</option>
              <option value="10-50">10 - 50</option>
              <option value="50-100">50 - 100</option>
              <option value="100+">100+</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Type of company</label>
          <div className="relative">
            <select
              value={formData.companyType || ''}
              onChange={(e) => updateFormData({ companyType: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors appearance-none bg-white font-medium cursor-pointer"
            >
              <option value="" disabled>Select company type</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Financing">Financing</option>
              <option value="Agriculture">Agriculture</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Retail">Retail</option>
              <option value="Other">Other</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Company Name</label>
          <input
            type="text"
            placeholder="Type your company name"
            value={formData.companyName}
            onChange={(e) => updateFormData({ companyName: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors placeholder:text-gray-300 font-medium"
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-3">Select Account Plan</label>
          <div className="space-y-3">
            <label className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${isCompany ? 'border-gray-900 bg-gray-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E2E8F0] flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-gray-900">Company Account</h4>
                  <p className="text-[11px] text-gray-400 font-medium">Create corporate account to many users</p>
                </div>
              </div>
              <input type="radio" name="plan" checked={isCompany} onChange={() => updateFormData({ plan: 'Company Account' })} className="hidden" />
              <div className={`w-5 h-5 rounded-full border-4 ${isCompany ? 'border-gray-900 bg-white' : 'border-gray-200'}`}></div>
            </label>

            <label className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${isDeveloper ? 'border-gray-900 bg-gray-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FEE2E2] flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-gray-900">Developer Account</h4>
                  <p className="text-[11px] text-gray-400 font-medium">Create corporate account to many users</p>
                </div>
              </div>
              <input type="radio" name="plan" checked={isDeveloper} onChange={() => updateFormData({ plan: 'Developer Account' })} className="hidden" />
              <div className={`w-5 h-5 rounded-full border-4 ${isDeveloper ? 'border-gray-900 bg-white' : 'border-gray-200'}`}></div>
            </label>

            <label className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${isTesting ? 'border-gray-900 bg-gray-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FEF9C3] flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-gray-900">Testing Account</h4>
                  <p className="text-[11px] text-gray-400 font-medium">Create corporate account to many users</p>
                </div>
              </div>
              <input type="radio" name="plan" checked={isTesting} onChange={() => updateFormData({ plan: 'Testing Account' })} className="hidden" />
              <div className={`w-5 h-5 rounded-full border-4 ${isTesting ? 'border-gray-900 bg-white' : 'border-gray-200'}`}></div>
            </label>
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!isValid || loading}
        className="w-full bg-black text-white text-[13px] font-bold py-3.5 rounded-full transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? 'Creating...' : 'Continue'}
        {!loading && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>}
      </button>
    </div>
  );
}
