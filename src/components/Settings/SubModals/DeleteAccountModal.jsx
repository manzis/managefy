import React, { useState } from 'react';
import { X, EyeOff, Eye, AlertTriangle } from 'lucide-react';
import { useToast } from '../../toast/ToastContext';
import { signOut } from 'next-auth/react';

export default function DeleteAccountModal({ user, onClose }) {
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      showToast('Error', 'Please enter your password to confirm', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/users/profile/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      
      const data = await res.json();
      if (res.ok) {
        showToast('Success', 'Account successfully deleted.', 'success');
        // Sign out automatically
        await signOut({ callbackUrl: '/login' });
      } else {
        showToast('Error', data.error || 'Failed to delete account', 'error');
      }
    } catch (error) {
      showToast('Error', 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[450px] bg-white rounded-[24px] flex flex-col p-8 relative border border-gray-100 shadow-sm animate-in fade-in zoom-in-95 duration-200">
        
        <button 
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100/50 text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center mt-2 mb-6">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center">Delete Account</h2>
          <p className="text-sm text-gray-500 text-center mt-2 leading-relaxed">
            This action is permanent and cannot be undone. 
            {user?.role === 'admin' 
              ? ' As an admin, this will delete your entire company and ALL associated data (projects, spaces, clients, and other users).' 
              : ' This will permanently delete your user profile and remove your access.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative w-full mb-2">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Enter password to confirm" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-300 focus:ring-1 focus:ring-red-300 transition-shadow"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#FF453A] text-white rounded-xl py-3 text-sm font-bold hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Permanently Delete Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
