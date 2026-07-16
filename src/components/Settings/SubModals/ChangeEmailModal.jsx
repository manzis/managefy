import React, { useState } from 'react';
import { X, EyeOff, Eye } from 'lucide-react';
import { useToast } from '../../toast/ToastContext';

export default function ChangeEmailModal({ user, onClose }) {
  const { showToast } = useToast();
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newEmail || !password) {
      showToast('Error', 'Please provide a new email and your password.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/users/profile/update-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail, password })
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast('Success', 'Email updated successfully!', 'success');
        onClose();
        // optionally refresh session
      } else {
        showToast('Error', data.error || 'Failed to update email', 'error');
      }
    } catch (error) {
      showToast('Error', 'An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[400px] bg-white rounded-[24px] flex flex-col p-8 relative border border-gray-100">
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100/50 text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center mt-2 mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Change email</h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col items-center w-full">
          <p className="text-sm text-gray-500 mb-2">Current email:</p>
          <p className="text-base font-semibold text-gray-900 mb-6">{user?.email || 'admin@example.com'}</p>
          
          <input 
            type="email" 
            placeholder="New Email Address" 
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-shadow mb-4"
          />

          <div className="relative w-full mb-6">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Verify Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-shadow"
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)} 
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white rounded-xl py-3 text-sm font-medium hover:bg-gray-900 transition-colors disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update Email'}
          </button>
        </form>
      </div>
    </div>
  );
}
