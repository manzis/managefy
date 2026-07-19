'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SidePanelNav from './sidePanelNav';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import { mutate } from 'swr';
import { useSession } from 'next-auth/react';
import ApprovalSuccessModal from './ApprovalSuccessModal';

// Tab components
import Activity from './activity';
import Drive from './drive';
import Links from './links';

export default function SidePanelLayout() {
  const [activeTab, setActiveTab] = useState('activity');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [mentionCount, setMentionCount] = useState(0);
  const { task, setTask } = useTaskStore();
  const taskId = task?.id;
  const { data: session } = useSession();

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);

  useEffect(() => {
    if (!task || !session?.user?.id) return;

    const currentUserId = session.user.id;
    const assignmentRecord = task.assignees?.find(a => Number(a.user_id) === Number(currentUserId));
    
    if (assignmentRecord) {
      // 1. Check for New Assignment
      if (!assignmentRecord.has_viewed_assignment) {
        setModalType('NewAssignment');
        setShowModal(true);
        // Mark as viewed
        fetch(`/api/tasks/${taskId}/markViewed`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ has_viewed_assignment: true })
        }).then(() => mutate('/api/tasks/unreadAssigned'));
        
        // Update local state so it doesn't trigger again
        const updatedAssignees = task.assignees.map(a => 
          Number(a.user_id) === Number(currentUserId) ? { ...a, has_viewed_assignment: true } : a
        );
        setTask({ ...task, assignees: updatedAssignees });
        return; // Don't show approval if we're showing assignment first
      }

      // 2. Check for Approval
      if (task.approval === 'Approved' && !assignmentRecord.has_viewed_approval) {
        setModalType('Approved');
        setShowModal(true);
        // Mark as viewed
        fetch(`/api/tasks/${taskId}/markViewed`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ has_viewed_approval: true })
        }).then(() => mutate('/api/tasks/unreadAssigned'));
        
        // Update local state
        const updatedAssignees = task.assignees.map(a => 
          Number(a.user_id) === Number(currentUserId) ? { ...a, has_viewed_approval: true } : a
        );
        setTask({ ...task, assignees: updatedAssignees });
      }
    }
  }, [task, session, taskId, setTask]);

  const handleRefresh = () => {
    if (activeTab === 'activity' && taskId) {
      mutate(`/api/tasks/activityAndComments/${taskId}`);
    }
  };

  const tabHeaders = {
    activity: 'Activity',
    drive: 'Google Drive',
    links: 'Links',
  };

  const [addDriveMode, setAddDriveMode] = useState(false);

  const handleAddClick = () => {
    if (activeTab === 'drive') {
      setAddDriveMode(true); // trigger drive add mode
    } else if (activeTab === 'links') {
      console.log('Add new link logic here');
    }
  };


  const renderTabContent = (tab) => {
    switch (tab) {
      case 'activity':
        return <Activity onMentionCountChange={setMentionCount} />;
      case 'drive':
        return <Drive addDriveMode={addDriveMode} setAddDriveMode={setAddDriveMode} />;
      case 'links':
        return <Links />;
      default:
        return null;
    }
  };



  return (
    <>
      <div className={`${styles['frame-11f']} !w-full !max-w-full !h-full !flex !flex-col overflow-hidden !p-2 lg:!p-2.5 bg-gray-50/50 rounded-xl !border-none`}>
        <div className={`${styles['frame-120']} !w-full !max-w-full !flex-1 !flex !flex-col overflow-hidden bg-white rounded-2xl !border-none`}>
          <div className={`${styles['frame-121']} !w-full !max-w-full !flex-1 !flex !flex-col overflow-hidden relative`}>
          <div className={`${styles['frame-122']} !w-full !max-w-full !flex-1 !flex !flex-col overflow-hidden`}>
            <div className={`${styles['frame-123']} flex justify-between items-center w-full px-2 py-1`}>
              <div className={styles['frame-124']} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles['activity']}>{tabHeaders[activeTab]}</span>
                {activeTab === 'activity' && mentionCount > 0 && (
                  <button
                    onClick={() => document.dispatchEvent(new CustomEvent('scroll-to-mentions'))}
                    className="flex items-center gap-1 text-[11px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full hover:bg-blue-200 transition-colors"
                    title="Scroll to mentions"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
                    {mentionCount} {mentionCount === 1 ? 'Mentioned' : 'Mentioned'}
                  </button>
                )}
              </div>

              {/* Right Side Buttons */}
              <div className="flex items-center gap-2">
                {activeTab === 'activity' && (
                  <button
                    onClick={handleRefresh}
                    className="flex items-center justify-center p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-gray-600"
                    title="Refresh Activity"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  </button>
                )}

                {(activeTab === 'drive' || activeTab === 'links') && (
                  <div className={styles['button-35']} onClick={handleAddClick}>
                    <div className={styles['icon-36']}>
                      <img
                        src="/icons/add-gray.svg"
                        className={styles['add-new']}
                        alt="Add"
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setIsNavOpen(!isNavOpen)}
                  className={`flex items-center justify-center p-1.5 rounded-lg border transition-colors relative z-50 ${isNavOpen ? 'bg-gray-800 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  title="Toggle Navigation"
                >
                  {isNavOpen ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  )}
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className={`${styles['outer-div'] || ''} flex-1 flex flex-col min-h-0 w-full overflow-hidden`}
              >
                {renderTabContent(activeTab)}
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {isNavOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.15 }}
                className="absolute top-12 right-2 z-40 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100"
              >
                <SidePanelNav
                  activeTab={activeTab}
                  setActiveTab={(tab) => {
                    setActiveTab(tab);
                    setIsNavOpen(false);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Modal logic handled locally in the side panel for task opens */}
      <ApprovalSuccessModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        type={modalType} 
      />
      </div>
    </>
  );
}
