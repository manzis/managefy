import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import ChangeEmailModal from '../SubModals/ChangeEmailModal';
import TwoStepModal from '../SubModals/TwoStepModal';
import ChangePasswordModal from '../SubModals/ChangePasswordModal';
import DeleteAccountModal from '../SubModals/DeleteAccountModal';
import Avatar from '../../ui/Avatar';

export default function ProfileTab({ user }) {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showTwoStepModal, setShowTwoStepModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [supportAccess, setSupportAccess] = useState(true);

  return (
    <div className="flex flex-col w-full h-full p-8 text-gray-800">
      
      {/* Profile Info Header */}
      <div className="flex items-center justify-between pb-8 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
             <Avatar src={user?.avatar ? `/${user.avatar}` : null} name={user?.name || 'Admin'} />
          </div>
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 leading-tight">{user?.name || 'Admin'}</h3>
            <span className="text-sm text-gray-500">{user?.email || 'admin@example.com'}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between py-5 border-b border-gray-100">
        <span className="text-sm font-medium">Name</span>
        <div className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
          <span className="text-sm">{user?.name || 'Admin'}</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>

      {/* Account Security Section */}
      <div className="mt-8">
        <h4 className="text-base font-semibold text-gray-900 mb-2">Account security</h4>
        
        <div 
          className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 px-2 -mx-2 rounded-xl transition-colors"
          onClick={() => setShowEmailModal(true)}
        >
          <span className="text-sm font-medium">Email</span>
          <div className="flex items-center gap-2 text-gray-400">
            <span className="text-sm">{user?.email || 'admin@example.com'}</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Password */}
        <div 
          className="flex items-center justify-between py-4 mt-2 bg-[#F8F9FA] px-4 rounded-[12px] cursor-pointer border border-gray-50 hover:border-gray-100 transition-colors"
          onClick={() => setShowPasswordModal(true)}
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-800">Password</span>
            <span className="text-xs text-gray-400 mt-0.5">Set a permanent password to login to your account.</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </div>

        {/* 2-Step Verification */}
        <div 
          className="flex items-center justify-between py-4 mt-2 cursor-pointer hover:bg-gray-50 px-2 -mx-2 rounded-xl transition-colors"
          onClick={() => setShowTwoStepModal(true)}
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-800">2-step verification</span>
            <span className="text-xs text-gray-400 mt-0.5">Add an additional layer of security to your account during sign in.</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <span className="text-sm">Off</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Support Section */}
      <div className="mt-10">
        <h4 className="text-base font-semibold text-gray-900 mb-2">Support</h4>
        
        {/* Support Access */}
        <div className="flex items-center justify-between py-4">
          <div className="flex flex-col pr-8">
            <span className="text-sm font-medium text-gray-800">Support access</span>
            <span className="text-xs text-gray-400 mt-0.5 leading-relaxed">
              Grant SnowUI support temporary access to your account so we can troubleshoot problems or recover content on your behalf.
              You can revoke access at any time.
            </span>
          </div>
          {/* Custom Toggle Switch */}
          <button 
            className={`w-9 h-5 rounded-full relative transition-colors duration-200 ease-in-out shrink-0 outline-none ${supportAccess ? 'bg-black' : 'bg-gray-200'}`}
            onClick={() => setSupportAccess(!supportAccess)}
          >
            <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${supportAccess ? 'translate-x-4' : 'translate-x-0'}`}></span>
          </button>
        </div>

        {/* Log out */}
        <div className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 px-2 -mx-2 rounded-xl transition-colors mt-2">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-800">Log out of all devices</span>
            <span className="text-xs text-gray-400 mt-0.5">Log out of all other active sessions on other devices besides this one.</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        </div>

        {/* Delete account */}
        <div 
          className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 px-2 -mx-2 rounded-xl transition-colors mt-2"
          onClick={() => setShowDeleteModal(true)}
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#FF453A]">Delete my account</span>
            <span className="text-xs text-gray-400 mt-0.5">Permanently delete the account and remove access from all devices.</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        </div>

      </div>

      {showEmailModal && <ChangeEmailModal user={user} onClose={() => setShowEmailModal(false)} />}
      {showTwoStepModal && <TwoStepModal user={user} onClose={() => setShowTwoStepModal(false)} />}
      {showPasswordModal && <ChangePasswordModal user={user} onClose={() => setShowPasswordModal(false)} />}
      {showDeleteModal && <DeleteAccountModal user={user} onClose={() => setShowDeleteModal(false)} />}
    </div>
  );
}
