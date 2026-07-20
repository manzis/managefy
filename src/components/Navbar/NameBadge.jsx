import React, { useState, useEffect } from 'react';
import FallbackAvatar from './FallbackAvatar';
import { signOut } from 'next-auth/react';
import { ActionMenu, ActionMenuGroup, ActionMenuItem, ActionMenuDivider } from '../ui/ActionMenu';

export default function NameBadge({ collapsed = false }) {
  const [userData, setUserData] = useState({ name: '', avatar: '' });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/users/fetchUsers");
        if (response.ok) {
          const data = await response.json();
          setUserData(data);
        } else {
          console.error("Failed to fetch user data");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  const avatarPath = userData.avatar
    ? encodeURI(`/uploads/${userData.avatar.replace(/^\/+/, '')}`)
    : '';
  const displayName = userData.role === 'employee' 
    ? (userData.name || 'Employee')
    : (userData.company_name || userData.name || 'User');

  return (
    <div className={collapsed ? "flex w-full justify-center" : "w-full"}>
      <ActionMenu
        align="left"
        className="w-full" // Make it full width of the parent (the 196px container)
        trigger={
          <div className={`flex cursor-pointer items-center transition-colors hover:bg-[#f4f4f4] ${collapsed ? 'justify-center w-10 h-10 rounded-full' : 'w-full justify-between rounded-lg bg-transparent p-1'}`}>
            {collapsed ? (
              <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center overflow-hidden rounded-full shadow-sm bg-[#00A86B]">
                <FallbackAvatar
                  src={avatarPath}
                  name={displayName}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center overflow-hidden rounded-full shadow-sm bg-[#00A86B]">
                    <FallbackAvatar
                      src={avatarPath}
                      name={displayName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="truncate max-w-[90px] text-[15px] font-[500] tracking-tight text-[#1c1c1c]">
                    {displayName}
                  </span>
                  <span className={`shrink-0 rounded-[4px] border px-1 py-[2px] text-[10px] font-medium uppercase tracking-wide ${
                    userData.role === 'admin' 
                      ? 'border-purple-200 text-purple-700 bg-purple-50' 
                      : 'border-[#1c1c1c]/10 text-[#1c1c1c]/70 bg-gray-50'
                  }`}>
                    {userData.role === 'admin' ? 'Admin' : 'Team'}
                  </span>
                </div>
                
                {/* Dropdown Chevron */}
                <div className="flex shrink-0 items-center justify-center pl-1">
                  <svg className="h-4 w-4 text-[#1c1c1c]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                  </svg>
                </div>
              </>
            )}
          </div>
        }
      >
        <ActionMenuGroup title="Menu">
          <ActionMenuItem 
            icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
            label="My Profile" 
          />
          <ActionMenuItem 
            icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
            label="Notifications" 
          />
          <ActionMenuItem 
            icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            label="Settings" 
          />
        </ActionMenuGroup>
        
        <ActionMenuDivider />
        
        <ActionMenuGroup>
          <ActionMenuItem 
            icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
            label="Log Out" 
            onClick={handleLogout}
            danger={true}
          />
        </ActionMenuGroup>
      </ActionMenu>
    </div>
  );
}
