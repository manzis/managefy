'use client';

import { Plus, MoreHorizontal } from 'lucide-react';
import useDialogStore from '../../../../../store/useDialogStore';
import { useSession } from 'next-auth/react';

export default function ProjectDetailsNav({ activeTab, onTabChange }) {
  const { openDialog } = useDialogStore();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  let tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'targets', label: 'Targets' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'budget', label: 'Budget' },
    { id: 'users', label: 'Users' },
    { id: 'files', label: 'Files' },
    { id: 'activity', label: 'Activity' },
    { id: 'settings', label: 'Settings' }
  ];

  if (!isAdmin) {
    tabs = tabs.filter(t => t.id !== 'budget' && t.id !== 'settings');
  }

  return (
    <div className="w-full shrink-0 border-b border-gray-100 bg-white px-8 h-16 flex items-center justify-between z-10 sticky top-0">
      
      {/* Tabs */}
      <div className="flex items-center gap-6 h-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative h-full px-1 flex items-center text-[14px] transition-colors ${
                isActive 
                  ? 'text-gray-900 font-medium' 
                  : 'text-gray-400 hover:text-gray-600 font-normal'
              }`}
            >
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-t-full"></div>
              )}
            </button>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        
        {activeTab === 'users' && (
          <button 
            className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-black hover:bg-gray-900 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add User
          </button>
        )}

        {activeTab === 'targets' && (
          <button 
            className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-black hover:bg-gray-900 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Target
          </button>
        )}

        {activeTab === 'tasks' && (
          <button 
            onClick={() => openDialog('task')}
            className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-black hover:bg-gray-900 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        )}

        <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors bg-gray-50 border border-gray-200">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
