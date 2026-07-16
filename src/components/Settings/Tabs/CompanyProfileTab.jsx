import React, { useState, useEffect } from 'react';
import { Building2, Save, Upload, Loader2 } from 'lucide-react';
import Avatar from '../../ui/Avatar';
import useLoadingStore from '../../../store/loadingStore';

export default function CompanyProfileTab({ user }) {
  const { loading, setLoading } = useLoadingStore();
  const [formData, setFormData] = useState({
    name: '',
    team_size: '',
    plan: '',
    type: '',
    logo: ''
  });
  const [isFetching, setIsFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const res = await fetch('/api/companies/profile');
        if (res.ok) {
          const data = await res.json();
          setFormData({
            name: data.name || '',
            team_size: data.team_size || '',
            plan: data.plan || '',
            type: data.type || '',
            logo: data.logo || ''
          });
        }
      } catch (error) {
        console.error('Failed to fetch company profile', error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchCompanyProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const [isUploading, setIsUploading] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setMessage({ type: '', text: '' });

    const uploadData = new FormData();
    uploadData.append('logo', file);

    try {
      const res = await fetch('/api/companies/logo', {
        method: 'POST',
        body: uploadData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, logo: data.logo }));
        setMessage({ type: 'success', text: 'Company logo uploaded successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to upload company logo.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await fetch('/api/companies/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Company profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update company profile.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Loading company details...
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full p-8 text-gray-800 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-8 border-b border-gray-100">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-16 h-16 rounded-xl text-blue-600 flex items-center justify-center border border-gray-200 shrink-0 overflow-hidden shadow-sm">
               <Avatar src={formData.logo ? (formData.logo.startsWith('http') ? formData.logo : `/${formData.logo}`) : null} name={formData.name || 'Company'} />
            </div>
            
            <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-xl flex items-center justify-center cursor-pointer transition-opacity">
              {isUploading ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Upload className="w-5 h-5 text-white" />
              )}
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleLogoUpload}
                disabled={isUploading}
              />
            </label>
          </div>
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 leading-tight">Company Profile</h3>
            <span className="text-sm text-gray-500">Manage your corporate identity and preferences</span>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        
        {message.text && (
          <div className={`p-4 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </div>
        )}

        {/* Company Name */}
        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Company Name</label>
          <input
            type="text"
            name="name"
            placeholder="Type your company name"
            value={formData.name}
            onChange={handleChange}
            className="w-full max-w-md border border-gray-200 rounded-xl px-4 py-3 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors font-medium"
          />
        </div>

        {/* Company Type */}
        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Type of Company</label>
          <div className="relative max-w-md">
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors appearance-none bg-white font-medium cursor-pointer"
            >
              <option value="" disabled>Select company type</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Financing">Financing</option>
              <option value="Agriculture">Agriculture</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Retail">Retail</option>
              <option value="Other">Other</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        {/* Team Size */}
        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Team Size</label>
          <div className="relative max-w-md">
            <select
              name="team_size"
              value={formData.team_size}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-[13px] text-gray-900 focus:outline-none focus:border-gray-900 transition-colors appearance-none bg-white font-medium cursor-pointer"
            >
              <option value="" disabled>Select team size</option>
              <option value="1-10">1 - 10</option>
              <option value="10-50">10 - 50</option>
              <option value="50-100">50 - 100</option>
              <option value="100+">100+</option>
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        {/* Plan */}
        <div>
          <label className="block text-[13px] font-bold text-gray-900 mb-2">Account Plan</label>
          <input
            type="text"
            name="plan"
            value={formData.plan}
            disabled
            className="w-full max-w-md border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-[13px] text-gray-500 font-medium cursor-not-allowed"
          />
          <p className="text-xs text-gray-400 mt-2">Your current account plan. Contact support to upgrade.</p>
        </div>

        {/* Save Button */}
        <div className="pt-6">
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-black text-white px-6 py-3 rounded-xl text-[13px] font-bold hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </div>
    </div>
  );
}
