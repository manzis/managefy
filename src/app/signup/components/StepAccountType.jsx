import { User, Briefcase } from 'lucide-react';

export default function StepAccountType({ formData, updateFormData, nextStep }) {
  const isPersonal = formData.accountType === 'Personal Account';
  const isCorporate = formData.accountType === 'Corporate Account';

  const handleSelect = (type) => {
    updateFormData({ accountType: type });
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-[22px] font-bold text-gray-900 mb-2">Choose Account Type</h2>
      <p className="text-[13px] text-gray-400 font-medium mb-8">
        If you need more info, please check out <a href="#" className="text-blue-500 hover:underline">Help Page</a>.
      </p>

      <div className="w-full space-y-4 mb-8">
        <button
          onClick={() => handleSelect('Personal Account')}
          className={`w-full flex items-center p-4 rounded-2xl border-2 text-left transition-all ${
            isPersonal ? 'border-gray-900 bg-gray-50/50' : 'border-gray-100 hover:border-gray-200'
          }`}
        >
          <div className="flex-shrink-0 mr-4 text-gray-900">
            <User className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-[14px] font-bold text-gray-900">Personal Account</h3>
            <p className="text-[12px] text-gray-400 font-medium mt-0.5">If you need more info, please check it out.</p>
          </div>
          <div className={`w-5 h-5 rounded-full border-4 ${isPersonal ? 'border-gray-900 bg-white' : 'border-gray-200'}`}></div>
        </button>

        <button
          onClick={() => handleSelect('Corporate Account')}
          className={`w-full flex items-center p-4 rounded-2xl border-2 text-left transition-all ${
            isCorporate ? 'border-gray-900 bg-gray-50/50' : 'border-gray-50 hover:border-gray-200 bg-gray-50/50'
          }`}
        >
          <div className="flex-shrink-0 mr-4 text-gray-900">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-[14px] font-bold text-gray-900">Corporate Account</h3>
            <p className="text-[12px] text-gray-400 font-medium mt-0.5">Create corporate account to many users.</p>
          </div>
          <div className={`w-5 h-5 rounded-full border-4 ${isCorporate ? 'border-gray-900 bg-white' : 'border-gray-200'}`}></div>
        </button>
      </div>

      <button
        onClick={nextStep}
        disabled={!formData.accountType}
        className="w-full bg-black text-white text-[13px] font-bold py-3.5 rounded-full transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        Continue
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </button>
    </div>
  );
}
