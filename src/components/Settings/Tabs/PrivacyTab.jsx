import React, { useState } from 'react';

export default function PrivacyTab() {
  const [profileVisible, setProfileVisible] = useState(true);
  const [showOnline, setShowOnline] = useState(false);
  const [allowIndexing, setAllowIndexing] = useState(false);
  const [shareData, setShareData] = useState(false);

  const Toggle = ({ active, onChange }) => (
    <button 
      className={`w-9 h-5 rounded-full relative transition-colors duration-200 ease-in-out shrink-0 outline-none ${active ? 'bg-black' : 'bg-gray-200'}`}
      onClick={onChange}
    >
      <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${active ? 'translate-x-4' : 'translate-x-0'}`}></span>
    </button>
  );

  return (
    <div className="flex flex-col w-full h-full p-8 text-gray-800 max-w-4xl">
      <h3 className="text-[15px] font-semibold text-gray-900 mb-6">Privacy</h3>

      {/* Profile visibility */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Public profile</span>
          <span className="text-xs text-gray-400 mt-0.5">Make your profile visible to people outside your workspace.</span>
        </div>
        <Toggle active={profileVisible} onChange={() => setProfileVisible(!profileVisible)} />
      </div>

      {/* Online status */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Show online status</span>
          <span className="text-xs text-gray-400 mt-0.5">Let your team know when you are active.</span>
        </div>
        <Toggle active={showOnline} onChange={() => setShowOnline(!showOnline)} />
      </div>

      {/* Search indexing */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Search engine indexing</span>
          <span className="text-xs text-gray-400 mt-0.5">Allow search engines to index your public profile pages.</span>
        </div>
        <Toggle active={allowIndexing} onChange={() => setAllowIndexing(!allowIndexing)} />
      </div>

      {/* Data sharing */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Share analytics data</span>
          <span className="text-xs text-gray-400 mt-0.5">Help us improve the product by sharing anonymous usage data.</span>
        </div>
        <Toggle active={shareData} onChange={() => setShareData(!shareData)} />
      </div>

    </div>
  );
}
