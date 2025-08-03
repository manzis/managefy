import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './create.module.css';

// Import tab components
import TaskTab from './tabs/task';
import NoticeTab from './tabs/notice';
import ReminderTab from './tabs/reminder';
import SpaceTab from './tabs/spaces';
import ProjectTab from './tabs/project';
import DocsTab from './tabs/docs';

// Add more as needed

// Map of tab names to components
const tabComponents = {
  task: TaskTab,
  notice: NoticeTab,
  reminder: ReminderTab,
  space:SpaceTab,
  project:ProjectTab,
  docs:DocsTab,
  // Add more tabs here
};

export default function CreateDialog({ onClose }) {
  const [activeTab, setActiveTab] = useState('task');

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Close on background click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Active tab component to render
  const ActiveTabComponent = tabComponents[activeTab];

  return createPortal(
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles['main-container']}>
        <div className={styles['frame-1']}>
          <div className={styles['frame-2']}>

            {/* TAB NAVIGATION */}
            <div className={styles['frame-4']}>
              <div className={styles['frame-5']}>
                <div className={styles['frame-6']}>

                  <div
                    className={`${styles['frame-7']} ${activeTab === 'space' ? styles.active : ''}`}
                    onClick={() => setActiveTab('space')}
                  >
                    <span className={`${styles['space']} ${activeTab === 'space' ? styles['text-active'] : ''}`}>Space</span>
                  </div>
                  <div
                    className={`${styles['frame-8']} ${activeTab === 'project' ? styles.active : ''}`}
                    onClick={() => setActiveTab('project')}
                  >
                    <span className={`${styles['project']} ${activeTab === 'project' ? styles['text-active'] : ''}`}>Project</span>
                  </div>
                  <div
                    className={`${styles['frame-a']} ${activeTab === 'task' ? styles.active : ''}`}
                    onClick={() => setActiveTab('task')}
                  >
                    <span className={`${styles['task']} ${activeTab === 'task' ? styles['text-active'] : ''}`}>Task</span>
                  </div>
                  <div
                    className={`${styles['frame-c']} ${activeTab === 'docs' ? styles.active : ''}`}
                    onClick={() => setActiveTab('docs')}
                  >
                    <span className={`${styles['docs']} ${activeTab === 'docs' ? styles['text-active'] : ''}`}>Docs</span>
                  </div>
                  <div
                    className={`${styles['frame-e']} ${activeTab === 'notice' ? styles.active : ''}`}
                    onClick={() => setActiveTab('notice')}
                  >
                    <span className={`${styles['notice']} ${activeTab === 'notice' ? styles['text-active'] : ''}`}>Notice</span>
                  </div>
                  <div
                    className={`${styles['frame-10']} ${activeTab === 'reminder' ? styles.active : ''}`}
                    onClick={() => setActiveTab('reminder')}
                  >
                    <span className={`${styles['reminder']} ${activeTab === 'reminder' ? styles['text-active'] : ''}`}>Reminder</span>
                  </div>

                </div>

                <div className={styles['frame-12']}>
                  <div className={styles['frame-13']}>
                    <div className={styles['icon']}>
                      <div className={styles['add']}></div>
                    </div>
                  </div>
                  <div className={styles['icon-14']} onClick={onClose}>
                    <div className={styles['close']}></div>
                  </div>
                </div>
              </div>

              <div className={styles['line-15']}></div>
            </div>

            {/* TAB CONTENT */}
            <div className={styles['tab-content']}>
              {ActiveTabComponent ? (
                <ActiveTabComponent />
              ) : (
                <div className={styles['tab-placeholder']}>No content for this tab yet.</div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')
  );
}
