'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '../../../../components/toast/ToastContext';
import { Plus, X, Trash2, LayoutGrid, List, Building2, Briefcase, Users, Loader2 } from 'lucide-react';
import VerifyOwnershipModal from '../../../../components/Modals/VerifyOwnershipModal';

export default function OrganizationPage() {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const isAdmin = session?.user?.role === 'admin';
  const [activeTab, setActiveTab] = useState('departments');
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [activeItem, setActiveItem] = useState(null); // The item being edited
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({ name: '', description: '', department_id: '' });

  const [verifyModal, setVerifyModal] = useState({ isOpen: false, id: null, type: null, itemName: '' });

  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, posRes] = await Promise.all([
        fetch('/api/organization/departments'),
        fetch('/api/organization/positions')
      ]);
      
      if (deptRes.ok) setDepartments(await deptRes.json());
      if (posRes.ok) setPositions(await posRes.json());
    } catch (error) {
      console.error('Failed to fetch data:', error);
      showToast?.('Error', 'Failed to load organization data', 'error');
    }
    setLoading(false);
  };

  const openDrawer = (mode, item = null) => {
    setModalMode(mode);
    setActiveItem(item);
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        department_id: item.department_id || ''
      });
    } else {
      setFormData({ name: '', description: '', department_id: '' });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setActiveItem(null);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;
    setIsSubmitting(true);

    const endpoint = activeTab === 'departments' 
      ? '/api/organization/departments' 
      : '/api/organization/positions';
    
    const url = modalMode === 'edit' ? `${endpoint}/${activeItem.id}` : endpoint;
    const method = modalMode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        showToast?.('Success', `${activeTab === 'departments' ? 'Department' : 'Position'} saved!`, 'success');
        closeDrawer();
        fetchData();
      } else {
        const data = await res.json();
        showToast?.('Error', data.error || 'Failed to save', 'error');
      }
    } catch (error) {
      showToast?.('Error', 'An error occurred', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (id, itemName) => {
    if (!isAdmin) return;
    setVerifyModal({ isOpen: true, id, type: activeTab, itemName });
  };

  const handleVerifiedDelete = async (password) => {
    const { id, type } = verifyModal;
    const endpoint = type === 'departments' 
      ? `/api/organization/departments/${id}` 
      : `/api/organization/positions/${id}`;

    try {
      const res = await fetch(endpoint, { 
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (res.ok) {
        showToast?.('Success', 'Deleted successfully', 'success');
        setVerifyModal({ isOpen: false, id: null, type: null, itemName: '' });
        closeDrawer();
        fetchData();
      } else {
        const data = await res.json();
        showToast?.('Error', data.error || 'Failed to delete', 'error');
      }
    } catch (error) {
      showToast?.('Error', 'An error occurred', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8 bg-gray-50">
        <p className="text-gray-500">Only administrators can access this page.</p>
      </div>
    );
  }

  const totalUsersInDepts = departments.reduce((acc, curr) => acc + (curr._count?.users || 0), 0);
  
  return (
    <div className="flex w-full h-full bg-white overflow-hidden text-sm">
      {/* Left Pane - Content */}
      <div className={`flex flex-col h-full bg-[#F9FAFB] transition-all duration-500 ease-in-out ${isDrawerOpen ? 'w-[calc(100%-380px)] opacity-60' : 'w-full'}`}>
        
        {/* Top Header */}
        <div className="flex-none flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-white">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Organization</h1>
            <p className="text-xs text-gray-500 mt-1">Manage departments, positions, and company structure.</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => openDrawer('create')} 
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-xs font-medium hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add {activeTab === 'departments' ? 'Department' : 'Position'}
            </button>
          </div>
        </div>

        {/* Toolbar / Tabs */}
        <div className="flex-none flex items-center justify-between px-8 py-4 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-8">
            <button
              onClick={() => setActiveTab('departments')}
              className={`text-sm font-semibold transition-colors relative pb-4 -mb-4 ${
                activeTab === 'departments' 
                  ? 'text-gray-900 border-b-2 border-black' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Departments
            </button>
            <button
              onClick={() => setActiveTab('positions')}
              className={`text-sm font-semibold transition-colors relative pb-4 -mb-4 ${
                activeTab === 'positions' 
                  ? 'text-gray-900 border-b-2 border-black' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Positions
            </button>
          </div>
          <div className="flex items-center gap-2 bg-gray-50/80 p-1 rounded-lg border border-gray-100">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white border border-gray-100 text-gray-900' : 'text-gray-400 hover:text-gray-900'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white border border-gray-100 text-gray-900' : 'text-gray-400 hover:text-gray-900'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-auto px-8 pb-8 pt-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-gray-500">Departments</h3>
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{departments.length}</p>
            </div>
            
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-gray-500">Positions</h3>
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{positions.length}</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-gray-500">Assigned Users</h3>
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{totalUsersInDepts}</p>
            </div>
          </div>

          {/* Table / Grid Container */}
          {loading ? (
            <div className="py-12 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading...
              </div>
            </div>
          ) : viewMode === 'list' ? (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="text-gray-400 text-xs font-semibold border-b border-gray-100 bg-gray-50/50">
                      <th className="py-4 px-6 w-1/3">Name</th>
                      <th className="py-4 px-6">Description</th>
                      {activeTab === 'positions' && (
                        <th className="py-4 px-6">Department</th>
                      )}
                      <th className="py-4 px-6 text-center">Users</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-gray-50">
                    {(activeTab === 'departments' ? departments : positions).length === 0 ? (
                      <tr>
                        <td colSpan={activeTab === 'positions' ? 4 : 3} className="py-12 text-center text-gray-400">
                          No {activeTab} found. Click "Add {activeTab === 'departments' ? 'Department' : 'Position'}" to create one.
                        </td>
                      </tr>
                    ) : (activeTab === 'departments' ? departments : positions).map((item) => (
                      <tr 
                        key={item.id} 
                        onClick={() => openDrawer('edit', item)}
                        className="hover:bg-gray-50/50 cursor-pointer transition-colors"
                      >
                        <td className="py-4 px-6 font-medium text-gray-900">{item.name}</td>
                        <td className="py-4 px-6 text-gray-500 truncate max-w-xs">{item.description || '-'}</td>
                        {activeTab === 'positions' && (
                          <td className="py-4 px-6 text-gray-600">
                            <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium text-gray-600">
                              {item.departments?.name || 'No Dept'}
                            </span>
                          </td>
                        )}
                        <td className="py-4 px-6 text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-600 font-medium text-[10px]">
                            {item._count?.users || 0}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(activeTab === 'departments' ? departments : positions).length === 0 ? (
                <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">
                  No {activeTab} found. Click "Add {activeTab === 'departments' ? 'Department' : 'Position'}" to create one.
                </div>
              ) : (activeTab === 'departments' ? departments : positions).map((item) => (
                <div 
                  key={item.id}
                  onClick={() => openDrawer('edit', item)}
                  className="bg-white border border-gray-100 rounded-2xl p-5 cursor-pointer transition-all hover:border-gray-300 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shrink-0 flex items-center justify-center">
                      {activeTab === 'departments' ? <Building2 className="w-5 h-5 text-gray-400" /> : <Briefcase className="w-5 h-5 text-gray-400" />}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{item.description || 'No description provided'}</p>
                  </div>

                  <div className="flex flex-col gap-1.5 mt-1 pt-4 border-t border-gray-50">
                    {activeTab === 'positions' && (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-400">Department</span>
                        <span className="font-medium text-gray-700 truncate ml-2">{item.departments?.name || 'No Dept'}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Users Assigned</span>
                      <span className="font-medium text-gray-700">{item._count?.users || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Pane - Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-[380px] bg-white transition-transform duration-500 ease-in-out transform ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'} z-50 flex flex-col border-l border-gray-100`}
      >
        {/* Drawer Header */}
        <div className="flex-none p-6 flex justify-between items-start">
          <div className="flex gap-2">
            <button className="p-1.5 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors"><LayoutGrid className="w-4 h-4" /></button>
          </div>
          <button onClick={closeDrawer} className="p-1.5 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6 scrollbar-hide">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">{formData.name || `New ${activeTab === 'departments' ? 'Department' : 'Position'}`}</h2>
            <p className="text-sm text-gray-400 mt-1">{activeItem ? 'Editing record' : 'Creating new record'}</p>
          </div>

          <div className="space-y-3">
            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Name</label>
              <input 
                type="text" 
                name="name" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder={`Enter ${activeTab.slice(0, -1)} name`}
              />
            </div>

            {activeTab === 'positions' && (
              <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Department</label>
                <select 
                  value={formData.department_id}
                  onChange={(e) => setFormData({...formData, department_id: e.target.value})}
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none appearance-none"
                >
                  <option value="">Select Department</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}
            
            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] min-h-[140px]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Description (Optional)</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full h-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none resize-none" 
                placeholder="Type description here..."
                rows="4"
              />
            </div>
          </div>
        </div>

        <div className="flex-none p-6 pb-8 flex items-center justify-between bg-white border-t border-gray-50">
          <div className="flex gap-2">
            {modalMode === 'edit' && (
              <button onClick={() => handleDeleteClick(activeItem.id, activeItem.name)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={closeDrawer}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors px-2"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.name}
              className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold rounded-full transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3 h-3 animate-spin" />}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/5 z-40" onClick={closeDrawer} />
      )}

      <VerifyOwnershipModal 
        isOpen={verifyModal.isOpen}
        onClose={() => setVerifyModal({ isOpen: false, id: null, type: null, itemName: '' })}
        onConfirm={handleVerifiedDelete}
        itemName={verifyModal.itemName}
        itemType={verifyModal.type === 'departments' ? 'department' : 'position'}
      />
    </div>
  );
}
