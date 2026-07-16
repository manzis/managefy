import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSession } from 'next-auth/react';

// Import tab components
import TaskTab from './tabs/task';
import NoticeTab from './tabs/notice';
import ReminderTab from './tabs/reminder';
import SpaceTab from './tabs/spaces';
import ProjectTab from './tabs/project';
import DocsTab from './tabs/docs';

// Map of tab names to components
const tabComponents = {
  space: SpaceTab,
  project: ProjectTab,
  task: TaskTab,
  docs: DocsTab,
  notice: NoticeTab,
  reminder: ReminderTab,
};

const TAB_LIST = [
  { id: 'space', label: 'Space' },
  { id: 'project', label: 'Project' },
  { id: 'task', label: 'Task' },
  { id: 'docs', label: 'Docs' },
  { id: 'notice', label: 'Notice' },
  { id: 'reminder', label: 'Reminder' },
];

import useDialogStore from '../../store/useDialogStore';

export default function CreateDialog({ onClose }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const { initialTab } = useDialogStore();
  const [activeTab, setActiveTab] = useState(initialTab || 'task');

  const visibleTabs = TAB_LIST.filter((tab) => {
    if (!isAdmin && (tab.id === 'space' || tab.id === 'project')) return false;
    return true;
  });

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Close on background click (only if clicking the dark overlay)
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const ActiveTabComponent = tabComponents[activeTab];

  return createPortal(
    <div 
      className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-black/40 backdrop-blur-sm transition-opacity p-4 sm:p-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      onClick={handleOverlayClick}
    >
      {/* Modal Container: Viewport scrolling, visible overflow for dropdowns */}
      <div 
        className="relative my-auto flex w-[750px] h-fit flex-col rounded-[12px] border border-[#1c1c1c]/10 bg-white shadow-[0_20px_40px_rgba(0,0,0,0.1)] outline-none transform-gpu transition-all"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        
        {/* HEADER / TAB NAVIGATION */}
        <div className="flex shrink-0 flex-col bg-white rounded-t-[12px] z-10">
          <div className="flex items-center justify-between px-6 pt-5">
            
            {/* TABS */}
            <div className="flex items-center gap-6">
              {visibleTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-3 text-[14px] font-medium transition-colors ${
                    activeTab === tab.id ? 'text-[#1c1c1c]' : 'text-[#1c1c1c]/50 hover:text-[#1c1c1c]'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full bg-[#1c1c1c]" />
                  )}
                </button>
              ))}
            </div>

            {/* ACTION ICONS (ADD & CLOSE) */}
            <div className="flex items-center gap-2 pb-3">
              <button 
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#1c1c1c]/70 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
                title="Add New"
              >
                <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              
              <button 
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#1c1c1c]/70 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Close"
              >
                <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

          </div>
          
          {/* Divider */}
          <div className="h-[1px] w-full bg-[#1c1c1c]/10" />
        </div>

        {/* TAB CONTENT AREA: Overflow visible for dropdowns */}
        <div className="relative flex flex-1 flex-col bg-white p-6 rounded-b-[12px]">
          {ActiveTabComponent ? (
            <ActiveTabComponent />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[14px] text-[#1c1c1c]/50">
              No content for this tab yet.
            </div>
          )}
        </div>
        
      </div>
    </div>,
    document.getElementById('modal-root')
  );
}
