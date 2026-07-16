'use client';
import { useState } from 'react';
import { Loader2, Edit2, Save, X, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import ConfirmationModal from '../../../../../../components/ConfirmationModal';
import VerifyOwnershipModal from '../../../../../../components/Modals/VerifyOwnershipModal';
import ClientSelector from '../../../../../../components/create/tabs/components/clientSelector';

export default function SettingsPanel({ projectDetails }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(projectDetails?.name || '');
  const [description, setDescription] = useState(projectDetails?.description || '');
  const [selectedClient, setSelectedClient] = useState(projectDetails?.clients || null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/projects/projectDetails/${projectDetails.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          description,
          client_id: selectedClient ? selectedClient.id : null
        })
      });

      if (res.ok) {
        setIsEditing(false);
        // Using router.refresh() to reload the page data
        router.refresh();
      } else {
        console.error('Failed to update project settings');
      }
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setName(projectDetails?.name || '');
    setDescription(projectDetails?.description || '');
    setSelectedClient(projectDetails?.clients || null);
    setIsEditing(false);
  };

  const handleDeleteProject = async (password) => {
    try {
      setIsSaving(true);
      const res = await fetch(`/api/projects/deleteProject/${projectDetails.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      if (res.ok) {
        setShowDeleteModal(false);
        // Navigate away after deletion
        router.push('/dashboard/overview');
        router.refresh();
      } else {
        const data = await res.json();
        console.error('Failed to delete project:', data.error);
        alert(data.error || 'Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl pb-10">
      
      {/* General Settings */}
      <div className="bg-white rounded-[24px] border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h3 className="text-[16px] font-bold text-gray-900">General Settings</h3>
          {!isEditing ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-[13px] font-semibold text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit Details
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCancel}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-[13px] font-semibold text-gray-700 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-black text-[13px] font-semibold text-white rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          )}
        </div>

        <div className="p-6 lg:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold text-gray-700">Project Name</label>
            {isEditing ? (
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-[#FAFAFA] border border-gray-200 rounded-xl text-[14px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-300 transition-all"
                placeholder="Enter project name"
              />
            ) : (
              <p className="text-[14px] text-gray-900 px-4 py-3 bg-gray-50 rounded-xl border border-transparent">{name || 'N/A'}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold text-gray-700">Project Description</label>
            {isEditing ? (
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-[#FAFAFA] border border-gray-200 rounded-xl text-[14px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-300 transition-all resize-none"
                placeholder="Enter project description"
              />
            ) : (
              <p className="text-[14px] text-gray-900 px-4 py-3 bg-gray-50 rounded-xl border border-transparent whitespace-pre-wrap">{description || 'No description provided.'}</p>
            )}
          </div>

          {isAdmin && (
            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-semibold text-gray-700">Associated Client</label>
              {isEditing ? (
                <ClientSelector 
                  selectedClient={selectedClient}
                  onSelect={(client) => setSelectedClient(client)}
                  onAddClientClick={() => {
                    window.location.href = '/dashboard/clients'; // Fallback
                  }}
                />
              ) : (
                <p className="text-[14px] text-gray-900 px-4 py-3 bg-gray-50 rounded-xl border border-transparent">
                  {selectedClient ? selectedClient.name : 'N/A'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="bg-white rounded-[24px] border border-red-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-red-100 bg-red-50/50">
          <h3 className="text-[16px] font-bold text-red-600">Advanced Settings</h3>
        </div>
        
        <div className="p-6 lg:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-[14px] font-semibold text-gray-900">Delete Project</h4>
            <p className="text-[13px] text-gray-500">Permanently remove this project and all associated data. This action cannot be undone.</p>
          </div>
          <button 
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center justify-center whitespace-nowrap px-6 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 text-[13px] font-semibold rounded-xl transition-colors border border-red-100"
          >
            Delete Project
          </button>
        </div>
      </div>

      <VerifyOwnershipModal 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteProject}
        itemName={name}
        itemType="project"
      />
    </div>
  );
}
