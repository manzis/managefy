import React, { useState } from 'react';
import { X, EyeOff, Eye } from 'lucide-react';
import { useToast } from '../../toast/ToastContext';

export default function ChangePasswordModal({ user, onClose }) {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Error', 'Please fill in all fields', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Error', 'New passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/users/profile/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      const data = await res.json();
      if (res.ok) {
        showToast('Success', 'Password updated successfully!', 'success');
        onClose();
      } else {
        showToast('Error', data.error || 'Failed to update password', 'error');
      }
    } catch (error) {
      showToast('Error', 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[450px] bg-white rounded-[24px] flex flex-col p-8 relative border border-gray-100">
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100/50 text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center mt-2 mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Change password</h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          <div className="relative w-full">
            <input 
              type={showCurrent ? "text" : "password"} 
              placeholder="Current password" 
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-shadow"
            />
            <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showCurrent ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative w-full">
            <input 
              type={showNew ? "text" : "password"} 
              placeholder="New password" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-shadow"
            />
            <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
               {showNew ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative w-full mb-4">
            <input 
              type={showConfirm ? "text" : "password"} 
              placeholder="Confirm new password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-shadow"
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
               {showConfirm ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white rounded-xl py-3 text-sm font-medium hover:bg-gray-900 transition-colors disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
