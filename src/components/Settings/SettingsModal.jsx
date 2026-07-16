import React, { useState } from 'react';
import { Settings, X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Sidebar from './Sidebar';
import ProfileTab from './Tabs/ProfileTab';
import CompanyProfileTab from './Tabs/CompanyProfileTab';
import NotificationsTab from './Tabs/NotificationsTab';
import ThemeTab from './Tabs/ThemeTab';
import PaymentTab from './Tabs/PaymentTab';
import PluginsTab from './Tabs/PluginsTab';
import TimeAndLanguageTab from './Tabs/TimeAndLanguageTab';
import PrivacyTab from './Tabs/PrivacyTab';

export default function SettingsModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('profile');
  const { data: session } = useSession();
  const user = session?.user || {};

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab user={user} />;
      case 'company-profile':
        return <CompanyProfileTab user={user} />;
      case 'notifications':
        return <NotificationsTab />;
      case 'language':
        return <TimeAndLanguageTab />;
      case 'privacy':
        return <PrivacyTab />;
      case 'theme':
        return <ThemeTab />;
      case 'payment':
        return <PaymentTab />;
      case 'plugins':
        return <PluginsTab />;
      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-400">
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} settings coming soon.
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[1000px] h-[700px] bg-[#F4F5F8] rounded-[24px] flex flex-col overflow-hidden relative border border-gray-200/50">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 shrink-0">
          <div className="flex items-center gap-3">
            <Settings className="w-7 h-7 text-gray-900" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 absolute left-1/2 -translate-x-1/2">
            Settings
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-200/50 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Container */}
        <div className="flex flex-1 px-8 pb-8 gap-4 overflow-hidden">
          
          {/* Sidebar */}
          <div className="w-64 shrink-0 flex flex-col bg-white rounded-[20px] overflow-hidden p-3 border border-gray-100">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
          </div>

          {/* Main Content Area */}
          <div className="flex-1 bg-white rounded-[20px] overflow-y-auto border border-gray-100 relative">
            {renderContent()}
          </div>
        </div>

      </div>
    </div>
  );
}
