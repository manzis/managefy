'use client';

import { useState } from 'react';

export default function BudgetPage() {
  const [usageType, setUsageType] = useState('precise');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPhone, setNotifyPhone] = useState(false);
  const [allowChanges, setAllowChanges] = useState(false);
  const [budgetNotes, setBudgetNotes] = useState('Organize your thoughts with an outline. Here\'s the outlining strategy I use. I promise it works like a charm. Not only will it make writing your blog post easier, it\'ll help you make your message.');
  const [manageBudget, setManageBudget] = useState('36000.00');

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto pb-10">
      
      {/* Top Budget Summary Card */}
      <div className="bg-[#FAFAFA] rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-[17px] font-bold text-gray-900">Budget</h2>
          <span className="text-[13px] font-semibold text-gray-700">$22,300 of 36,000 Used</span>
        </div>
        
        {/* Progress Bar (segmented) */}
        <div className="flex items-center gap-1.5 h-2 w-full mb-6">
          <div className="h-full flex-1 bg-blue-300 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-1 bg-gray-800 rounded-full"></div>
          <div className="h-full flex-[2] bg-gray-200 rounded-full"></div>
        </div>

        <span className="text-[13px] text-gray-400 font-medium">18 Targets are remaining</span>
      </div>

      {/* Settings Form Container */}
      <div className="bg-[#FAFAFA] rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        
        <h3 className="text-[14px] font-bold text-gray-900 mb-4">Usage Character</h3>

        {/* Usage Character Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          
          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'precise' ? 'border-gray-900 border-2 bg-white' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="precise" checked={usageType === 'precise'} onChange={() => setUsageType('precise')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Precise Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'precise' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'precise' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              Less than $5,000 per transaction.
            </p>
          </label>

          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'normal' ? 'border-gray-900 border-2 bg-white' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="normal" checked={usageType === 'normal'} onChange={() => setUsageType('normal')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Normal Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'normal' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'normal' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              More than $5,000 per transaction.
            </p>
          </label>

          <label className={`relative flex flex-col p-5 rounded-[16px] border cursor-pointer transition-all ${usageType === 'extreme' ? 'border-gray-900 border-2 bg-white' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <input type="radio" name="usageType" value="extreme" checked={usageType === 'extreme'} onChange={() => setUsageType('extreme')} className="sr-only" />
            <div className="flex justify-between items-start mb-2">
              <span className="text-[14px] font-bold text-gray-900">Extreme Usage</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${usageType === 'extreme' ? 'border-gray-900' : 'border-gray-300'}`}>
                {usageType === 'extreme' && <div className="w-2.5 h-2.5 bg-gray-900 rounded-full"></div>}
              </div>
            </div>
            <p className="text-[13px] text-gray-400 font-medium leading-relaxed max-w-[90%]">
              More than $50,000 per transaction.
            </p>
          </label>
        </div>

        {/* Input Blocks */}
        <div className="flex flex-col gap-4">
          
          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-1">Budget Notes</label>
            <textarea 
              value={budgetNotes}
              onChange={(e) => setBudgetNotes(e.target.value)}
              className="text-[13px] text-gray-900 font-medium leading-relaxed outline-none resize-none bg-transparent w-full"
              rows={3}
            />
          </div>

          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-1">Manage Budget</label>
            <div className="flex items-center gap-1">
              <span className="text-[13px] font-bold text-gray-900">$</span>
              <input 
                type="text"
                value={manageBudget}
                onChange={(e) => setManageBudget(e.target.value)}
                className="text-[13px] font-bold text-gray-900 outline-none bg-transparent w-full"
              />
            </div>
          </div>

          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-3">Overuse Notifications</label>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${notifyEmail ? 'bg-black border-black' : 'border-gray-300 group-hover:border-gray-400 bg-white'}`}>
                  {notifyEmail && <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1.5 4.5 4 6.5 8.5 1.5"></polyline></svg>}
                </div>
                <span className="text-[13px] font-bold text-gray-900">Email</span>
                <input type="checkbox" checked={notifyEmail} onChange={() => setNotifyEmail(!notifyEmail)} className="sr-only" />
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${notifyPhone ? 'bg-black border-black' : 'border-gray-300 group-hover:border-gray-400 bg-white'}`}>
                  {notifyPhone && <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1.5 4.5 4 6.5 8.5 1.5"></polyline></svg>}
                </div>
                <span className="text-[13px] font-bold text-gray-900">Phone</span>
                <input type="checkbox" checked={notifyPhone} onChange={() => setNotifyPhone(!notifyPhone)} className="sr-only" />
              </label>
            </div>
          </div>

          <div className="flex flex-col p-5 rounded-[16px] border border-gray-200 bg-white">
            <label className="text-[11px] font-medium text-gray-400 mb-3">Allow Changes</label>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setAllowChanges(!allowChanges)}
                className={`w-10 h-6 rounded-full transition-colors relative flex items-center px-1 ${allowChanges ? 'bg-black' : 'bg-gray-200'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${allowChanges ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </button>
              <span className="text-[13px] font-medium text-gray-400">Allowed</span>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 mt-8">
          <button className="px-6 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-[13px] font-bold transition-colors">
            Cancel
          </button>
          <button className="px-6 py-2.5 rounded-full bg-black hover:bg-gray-900 text-white text-[13px] font-bold transition-colors">
            Save Changes
          </button>
        </div>

      </div>

    </div>
  );
}
