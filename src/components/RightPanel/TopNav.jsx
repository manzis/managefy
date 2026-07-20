'use client';

import { useState, useRef } from 'react';
import CreateDialog from '../create/createDialog';
import SearchPanel from './Search/search';
import useDialogStore from '../../store/useDialogStore';
import Notification from './Notification/Notify';
import useClickOutside from './hooks/useClickOutside';
import Breadcrumb from './BreadCrumb';
import { ActionMenu, ActionMenuGroup, ActionMenuItem, ActionMenuDivider } from '../ui/ActionMenu';
import { LayoutGrid, Search, Sun, Moon, Bell, Plus } from 'lucide-react';
import SettingsModal from '../Settings/SettingsModal';
import { useSession, signOut } from 'next-auth/react';
import Avatar from '../ui/Avatar';

export default function TopNav({ toggleNavbar, isCollapsed }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const { isDialogOpen, openDialog, closeDialog } = useDialogStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const notifRef = useRef(null);
  useClickOutside(notifRef, () => {
    if (isNotifOpen) setIsNotifOpen(false);
  });

  return (
    <>
      <header className="flex h-16 w-full shrink-0 items-center justify-between px-3 md:px-8 py-6 bg-white sticky top-0 z-50 border-b border-gray-100/50 gap-2">
        
        {/* Left Side: Navigation & Breadcrumb */}
        <div className="flex flex-1 items-center gap-2 md:gap-4 text-sm font-medium text-gray-500 overflow-hidden">
          {isCollapsed ? (
            <button 
              onClick={toggleNavbar}
              className="flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors shrink-0"
              title="Toggle Sidebar"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          ) : (
            <LayoutGrid className="w-5 h-5 text-gray-400 shrink-0" />
          )}

          <div className="flex items-center gap-2 truncate">
            <Breadcrumb toggleNavbar={toggleNavbar} />
          </div>
        </div>

        {/* Center: Search & New Button */}
        <div className="flex shrink-1 md:shrink-0 items-center justify-center gap-2 md:gap-6">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search"
              onClick={() => setIsSearchOpen(true)}
              className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-gray-200 w-32 md:w-64 text-gray-600 transition-all"
            />
          </div>
          {/* Mobile Search Icon Only */}
          <button 
            className="sm:hidden flex items-center justify-center text-gray-400 hover:text-gray-900"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search className="w-5 h-5" />
          </button>
          
          {isAdmin && (
            <button 
              onClick={() => openDialog('task')}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-xs font-medium hover:bg-gray-800 transition-colors shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          )}
        </div>

        {/* Right Side: Action Icons */}
        <div className="flex flex-1 shrink-0 items-center justify-end gap-3 md:gap-6 text-gray-400">
          <div className="hidden sm:flex items-center gap-4">
            <Sun className="w-4 h-4 cursor-pointer hover:text-gray-900 transition-colors" />
            <Moon className="w-4 h-4 cursor-pointer hover:text-gray-900 transition-colors" />
          </div>
          <div className="relative flex items-center">
             <Bell 
               className="w-5 h-5 md:w-4 md:h-4 cursor-pointer hover:text-gray-900 transition-colors" 
               onClick={() => setIsNotifOpen((prev) => !prev)}
             />
             <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#FF453A] border border-white"></div>
          </div>
          
          <ActionMenu 
            align="right"
            trigger={
              <div className="w-7 h-7 md:w-6 md:h-6 rounded-full bg-gray-200 ml-1 md:ml-2 overflow-hidden border border-gray-200 cursor-pointer shrink-0">
                <Avatar src={session?.user?.avatar ? `/${session.user.avatar}` : null} name={session?.user?.company_name || session?.user?.name || 'Admin'} />
              </div>
            }
          >
            <ActionMenuGroup title="Menu">
              {isAdmin && (
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
                  label="New Task" 
                  onClick={() => openDialog('task')}
                />
              )}
              {isAdmin && (
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>}
                  label="New Client" 
                />
              )}
              {isAdmin && (
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                  label="New Target" 
                />
              )}
              <ActionMenuItem 
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                label="My Profile" 
              />
              <ActionMenuItem 
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>}
                label="Settings & Profile"
                onClick={() => setIsSettingsOpen(true)}
              />
            </ActionMenuGroup>

            {isAdmin && <ActionMenuDivider />}
            
            {isAdmin && (
              <ActionMenuGroup title="Reports & Data">
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                  label="Export Weekly Data (PDF)" 
                />
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                  label="Export Task Records (PDF)" 
                />
                <ActionMenuItem 
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                  label="Clear & Refetch Cache" 
                />
              </ActionMenuGroup>
            )}

            <ActionMenuDivider />
            
            <ActionMenuGroup>
              <ActionMenuItem 
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
                label="Log Out" 
                onClick={() => signOut({ callbackUrl: '/login' })}
                danger={true}
              />
            </ActionMenuGroup>
          </ActionMenu>
        </div>

      </header>

      {isNotifOpen && (
        <div className="absolute right-4 top-16 z-50">
          <Notification ref={notifRef} onClose={() => setIsNotifOpen(false)} />
        </div>
      )}
     
      {isDialogOpen && <CreateDialog onClose={closeDialog} />}
      {isSearchOpen && <SearchPanel onClose={() => setIsSearchOpen(false)} />}
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
    </>
  );
}
