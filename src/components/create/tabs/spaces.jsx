'use client';

import { useState } from 'react';
import styles from '../create.module.css';
import RichTextEditor from '../../RichTextEditor/RichTextEditor';
import { useToast } from '../../toast/ToastContext'; // Adjust path based on your setup

export default function TaskTab() {
  const [showDescription, setShowDescription] = useState(false);
  const [spaceName, setSpaceName] = useState('');
  const { showToast } = useToast(); // Optional, if using toast notifications

  const handleDescriptionClick = () => {
    setShowDescription(true);
  };

  const handleCreateSpace = async () => {
    if (!spaceName.trim()) {
      showToast?.('Name required', 'Space name cannot be empty', 'error');
      return;
    }

    try {
      const res = await fetch('/api/spaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: spaceName }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast?.('Success', `Space "${data.label}" created successfully`, 'success');
        setSpaceName('');

      } else {
        showToast?.('Error', 'Failed to create space', 'error');
      }
    } catch (err) {
      console.error('Create Space Error:', err);
      showToast?.('Error', 'An error occurred', 'error');
    }
  };

  return (
    <>
      <div className={styles['frame-16']}>
        <div className={styles['frame-17']}>
          {/* Task Type Button */}
          <div className={styles['button-19']}>
            <div className={styles['check-circle']}></div>
            <div className={styles['text-1a']}>
              <span className={styles['text-1b']}>Space</span>
            </div>
            <div className={styles['icon-set-1c']}>
              <div className={styles['arrow-line-down-1d']}></div>
            </div>
          </div>
        </div>

        {/* Space Name */}
        <div className={styles['button-1e']}>
          <input
            type="text"
            className={`${styles['text-1f']} outline-none focus:outline-none focus:ring-0 w-full bg-transparent`}
            placeholder="Space Name"
            value={spaceName}
            onChange={(e) => setSpaceName(e.target.value)}
          />
        </div>

        {/* Description Area */}
        <div className={styles['frame-21']}>
          {!showDescription ? (
            <div className={styles['button-22']} onClick={handleDescriptionClick}>
              <div className={styles['file']}></div>
              <div className={styles['text-23']}>
                <span className={styles['text-24']}>Add a description</span>
              </div>
            </div>
          ) : (
            <div className={styles['rich-description']}>
              <RichTextEditor />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="mt-auto flex w-full flex-col pt-6">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-end">
          <button 
            onClick={handleCreateSpace} 
            className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)]"
          >
            Create Space
          </button>
        </div>
      </div>
    </>
  );
}
