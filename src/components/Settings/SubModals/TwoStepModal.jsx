import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Phone, Mail } from 'lucide-react';

export default function TwoStepModal({ onClose }) {
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[450px] bg-white rounded-[24px] flex flex-col p-8 relative border border-gray-100">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100/50 text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="flex flex-col items-center mt-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">2-step verification</h2>
        </div>

        {/* Header Icon & Status */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 flex items-center justify-center mb-4">
            <Lock className="w-10 h-10 text-gray-800" strokeWidth={1.5} />
          </div>
          <p className="text-lg font-semibold text-gray-900 mb-2">2-step verification is {isEnabled ? 'on' : 'off'}</p>
          <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
            For the security of your account, please turn on the 2-step verification. 
            Add one of the following ways to turn on 2-step verification.
          </p>
        </div>

        {/* Master Toggle */}
        <div className="flex items-center justify-between py-4 mb-4 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-800">2-step verification</span>
          <button 
            className={`w-9 h-5 rounded-full relative transition-colors duration-200 ease-in-out shrink-0 outline-none ${isEnabled ? 'bg-black' : 'bg-gray-200'}`}
            onClick={() => setIsEnabled(!isEnabled)}
          >
            <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${isEnabled ? 'translate-x-4' : 'translate-x-0'}`}></span>
          </button>
        </div>

        {/* Verification Options */}
        <div className="flex flex-col gap-3">
          
          <button className="flex items-start gap-4 p-4 rounded-[12px] bg-[#F8F9FA] hover:bg-gray-50 border border-transparent transition-colors text-left group">
            <ShieldCheck className="w-5 h-5 text-gray-700 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900 mb-0.5">Authenticator app</span>
              <span className="text-xs text-gray-500">Use an authenticator app, such as <span className="text-blue-500 group-hover:underline">Google Authenticator</span>.</span>
            </div>
          </button>

          <button className="flex items-start gap-4 p-4 rounded-[12px] bg-white border border-gray-200 hover:border-gray-300 transition-colors text-left relative overflow-hidden">
            <Phone className="w-5 h-5 text-gray-700 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900 mb-0.5">Phone number</span>
              <span className="text-xs text-gray-500">Use phone number for 2-step verification.</span>
            </div>
            {/* Active Highlight Line from Screenshot */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[2px] h-10 bg-transparent group-hover:bg-blue-500 rounded-l-full"></div>
          </button>

          <button className="flex items-start gap-4 p-4 rounded-[12px] bg-[#F8F9FA] hover:bg-gray-50 border border-transparent transition-colors text-left">
            <Mail className="w-5 h-5 text-gray-700 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900 mb-0.5">Email</span>
              <span className="text-xs text-gray-500">Use Email for 2-step verification.</span>
            </div>
          </button>

        </div>

        {/* Footer */}
        <div className="mt-8 flex justify-center">
          <p className="text-[11px] text-gray-400">Adjust the settings to change the default 2-step verification.</p>
        </div>
      </div>
    </div>
  );
}
