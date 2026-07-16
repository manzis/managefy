import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

export default function NotificationsTab() {
  const [mobilePush, setMobilePush] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [alwaysSendEmail, setAlwaysSendEmail] = useState(true);

  const Toggle = ({ active, onChange }) => (
    <button 
      className={`w-9 h-5 rounded-full relative transition-colors duration-200 ease-in-out shrink-0 outline-none ${active ? 'bg-black' : 'bg-gray-200'}`}
      onClick={onChange}
    >
      <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${active ? 'translate-x-4' : 'translate-x-0'}`}></span>
    </button>
  );

  return (
    <div className="flex flex-col w-full h-full p-8 text-gray-800">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Notifications</h3>

      {/* Mobile push */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Mobile push notifications</span>
          <span className="text-xs text-gray-400 mt-0.5">Receive push notifications on your mobile app.</span>
        </div>
        <Toggle active={mobilePush} onChange={() => setMobilePush(!mobilePush)} />
      </div>

      {/* Email notifications */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Email notifications</span>
          <span className="text-xs text-gray-400 mt-0.5">Receive email updates.</span>
        </div>
        <Toggle active={emailNotif} onChange={() => setEmailNotif(!emailNotif)} />
      </div>

      {/* Always send email notifications */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Always send email notifications</span>
          <span className="text-xs text-gray-400 mt-0.5">Receive updates by email, even when you're active on the app.</span>
        </div>
        <Toggle active={alwaysSendEmail} onChange={() => setAlwaysSendEmail(!alwaysSendEmail)} />
      </div>

      {/* Slack notifications */}
      <div className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 px-2 -mx-2 rounded-xl transition-colors mt-2">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-800">Slack notifications</span>
          <span className="text-xs text-gray-400 mt-0.5">Receive notifications in your Slack workspace.</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400 shrink-0">
          <span className="text-sm">Off</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
      
    </div>
  );
}
