import React from 'react';
import { Palette, Globe, Bell, Shield, CreditCard, Puzzle, Building2 } from 'lucide-react';
import Avatar from '../ui/Avatar';

export default function Sidebar({ activeTab, setActiveTab, user }) {
  const isAdmin = user?.role === 'admin';

  const menuItems = [
    { id: 'company-profile', label: 'Company Profile', icon: Building2, adminOnly: true },
    { id: 'theme', label: 'Theme', icon: Palette },
    { id: 'language', label: 'Time and language', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'payment', label: 'Payment', icon: CreditCard, adminOnly: true },
    { id: 'plugins', label: 'Plugins', icon: Puzzle, adminOnly: true },
  ].filter(item => isAdmin || !item.adminOnly);

  return (
    <div className="flex flex-col gap-1 w-full h-full">
      {/* Profile Trigger */}
      <button
        onClick={() => setActiveTab('profile')}
        className={`flex items-center gap-3 w-full px-4 py-3 rounded-[12px] transition-colors mb-2 ${
          activeTab === 'profile' ? 'bg-[#F3F4F6]' : 'hover:bg-gray-50'
        }`}
      >
        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-gray-200">
          <Avatar src={user?.avatar ? `/${user.avatar}` : null} name={user?.company_name || user?.name || 'Admin'} />
        </div>
        <span className="text-sm font-medium text-gray-800 line-clamp-1">{user?.company_name || user?.name || 'Admin'}</span>
      </button>

      {/* Settings Links */}
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-[12px] transition-colors ${
              isActive ? 'bg-[#F3F4F6] text-gray-900' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
