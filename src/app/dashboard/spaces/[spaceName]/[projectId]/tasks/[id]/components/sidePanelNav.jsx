'use client';

import { useState, useRef, useEffect } from 'react';
import styles from '../taskDetail.module.css';
import { useToast } from '../../../../../../../../components/toast/ToastContext';

export default function SidePanelNav({ activeTab, setActiveTab }) {
  const [showMore, setShowMore] = useState(false);
  const dropdownRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowMore(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAppClick = () => {
    showToast?.('Info', 'Integrating soon !', 'info');
    setShowMore(false);
  };

  return (
    <div className={styles['frame-19c']}>
      <div className={styles['frame-19d']}>
        <div
          className={`${styles['frame-19e']} ${activeTab === 'activity' ? styles.active : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          <div className={styles['content-19f']}>
            <div className={styles['icon-1a0']}>
              <div className={styles['chat-centered-dots']}></div>
            </div>
          </div>
          <span className={styles['activity-1a1']}>Activity</span>
        </div>

        <div
          className={`${styles['frame-1a2']} ${activeTab === 'drive' ? styles.active : ''}`}
          onClick={() => setActiveTab('drive')}
        >
          <div className={styles['content-1a3']}>
            <div className={styles['frame-1a4']}>
              <div className={styles['vector-1a5']}></div>
            </div>
          </div>
          <span className={styles['google-drive']}>Google<br />Drive</span>
        </div>

        <div
          className={`${styles['frame-1a6']} ${activeTab === 'links' ? styles.active : ''}`}
          onClick={() => setActiveTab('links')}
        >
          <div className={styles['content-1a7']}>
            <div className={styles['link-simple']}></div>
          </div>
          <span className={styles['links']}>Links</span>
        </div>
      </div>

      <div className={styles['frame-1a8']}>
        <div className={styles['line-1a9']}></div>
      </div>

      <div className="relative" ref={dropdownRef}>
        <div 
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors p-2 w-16`}
          onClick={() => setShowMore(!showMore)}
        >
          <div className={styles['content-1ab']}>
            <div className={styles['dots-three-outline']}></div>
          </div>
          <span className={styles['more']}>More</span>
        </div>

        {showMore && (
          <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-bottom-2">
            <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Integrations</div>
            
            <button onClick={handleAppClick} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left">
              <div className="w-6 h-6 flex items-center justify-center bg-gray-50 rounded-md border border-gray-100">
                <img src="https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg" alt="Figma" className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold text-gray-700">Figma</span>
            </button>
            
            <button onClick={handleAppClick} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left">
              <div className="w-6 h-6 flex items-center justify-center bg-gray-50 rounded-md border border-gray-100">
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/d5/Slack_icon_2019.svg" alt="Slack" className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold text-gray-700">Slack</span>
            </button>
            
            <button onClick={handleAppClick} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left">
              <div className="w-6 h-6 flex items-center justify-center bg-gray-50 rounded-md border border-gray-100">
                <img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg" alt="GitHub" className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold text-gray-700">GitHub</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
