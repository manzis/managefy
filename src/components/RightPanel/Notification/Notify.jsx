// components/NotificationCenter.jsx
'use client';

import styles from './notify.module.css'; // Adjust path and filename
import React, { forwardRef } from 'react';

const Notification = forwardRef(({ onClose }, ref) => {
  return (
    <div ref={ref}  className={styles['main-container']}>
      <div className={styles.x} onClick={onClose}>
        <div className={styles['x-1']}></div>
      </div>

      <div className={styles['frame-2']}>
        <div className={styles.bell}></div>
        <span className={styles.notification}>Notification</span>
        <div className={styles.text}>
          <span className={styles['text-3']}>⌘/</span>
        </div>
      </div>

      <div className={styles['frame-4']}>
        <div className={styles['icon-text']}>
          <div className={styles['frame-5']}>
            <div className={styles['folder-notch']}></div>
            <div className={styles['text-6']}>
              <span className={styles['text-7']}>New</span>
            </div>
          </div>
          <div className={styles['frame-8']}>
            <span className={styles.new}>2 new</span>
          </div>
        </div>

        <div className={styles['frame-9']}>
          <div className={styles['frame-a']}>
            <div className={styles['frame-b']}>
              <div className={styles.diamond}></div>
            </div>
            <div className={styles['frame-c']}>
              <div className={styles['task-complete']}>
                <span className={styles.manjish}>Manjish </span>
                <span className={styles['task-update']}>has updated the task</span>
                <span className={styles['manjish-d']}> “Logo Designing” </span>
                <span className={styles['task-update-e']}>Status as</span>
                <span className={styles['manjish-f']}> Complete</span>
              </div>
            </div>
            <div className={styles.button}>
              <div className={styles['text-10']}>
                <span className={styles.view}>View</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles['frame-11']}>
        <div className={styles['icon-text-12']}>
          <div className={styles['folder-notch-13']}></div>
          <div className={styles['text-14']}>
            <span className={styles['text-task']}>Task</span>
          </div>
        </div>

        <div className={styles['div-frame']}>
          <div className={styles['div-frame-15']}>
            <div className={styles['div-frame-16']}>
              <div className={styles['div-diamond']}></div>
            </div>
            <div className={styles['div-frame-17']}>
              <div className={styles['div-manjish-task']}>
                <span className={styles['span-manjish']}>Manjish </span>
                <span className={styles['span-updated-task']}>has updated the task</span>
                <span className={styles['span-manjish-18']}> “Logo Designing” </span>
                <span className={styles['span-updated-task-19']}>Status as</span>
                <span className={styles['span-manjish-1a']}> Complete</span>
              </div>
            </div>
            <div className={styles['div-button']}>
              <div className={styles['div-text']}>
                <span className={styles['text-view']}>View</span>
              </div>
            </div>
          </div>

          <div className={styles['div-frame-1b']}>
            <div className={styles['div-frame-1c']}>
              <div className={styles['diamond-1d']}></div>
            </div>
            <div className={styles['frame-1e']}>
              <div className={styles['task-complete-1f']}>
                <span className={styles['manjish-20']}>Manjish </span>
                <span className={styles['task-update-21']}>has updated the task</span>
                <span className={styles['manjish-22']}> “Logo Designing” </span>
                <span className={styles['task-update-23']}>Status as</span>
                <span className={styles['manjish-24']}> Complete</span>
              </div>
            </div>
            <div className={styles['button-25']}>
              <div className={styles['text-26']}>
                <span className={styles['view-27']}>View</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles['frame-28']}>
        <div className={styles['icon-text-29']}>
          <div className={styles['folder-notch-2a']}></div>
          <div className={styles['text-2b']}>
            <span className={styles.others}>Others</span>
          </div>
        </div>
        <div className={styles['frame-2c']}>
          <div className={styles['frame-2d']}>
            <div className={styles['frame-2e']}>
              <div className={styles['diamond-2f']}></div>
            </div>
            <div className={styles['frame-30']}>
              <div className={styles['task-complete-31']}>
                <span className={styles['manjish-32']}>Manjish </span>
                <span className={styles['task-update-33']}>has updated the task</span>
                <span className={styles['manjish-34']}> “Logo Designing” </span>
                <span className={styles['task-update-35']}>Status as</span>
                <span className={styles['manjish-36']}> Complete</span>
              </div>
            </div>
            <div className={styles['button-37']}>
              <div className={styles['text-38']}>
                <span className={styles['view-39']}>View</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default Notification;
