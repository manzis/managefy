'use client';

import React from 'react';
import styles from './Menu.module.css';
import { signOut } from 'next-auth/react';

export default function Menu() {

    const handleLogout = () => {
        signOut({ callbackUrl: '/login' });
      };

  return (
    <div className={styles['main-container']}>
      <div className={styles['frame-1']}>
        <div className={styles['frame-2']}>
          <div className={styles['frame-3']}>
            <div className={styles['text']}>
              <span className={styles['menu-text']}>Menu</span>
            </div>
            <div className={styles['content']}>
              <div className={styles['icon-text']}>
                <div className={styles['user-check']}></div>
                <div className={styles['text-4']}>
                  <span className={styles['my-profile']}>My Profile</span>
                </div>
              </div>
            </div>
            <div className={styles['content-5']}>
              <div className={styles['icon-text-6']}>
                <div className={styles['bell-ringing']}></div>
                <div className={styles['text-7']}>
                  <span className={styles['notifications']}>Notifications</span>
                </div>
              </div>
            </div>
            <div className={styles['content-8']}>
              <div className={styles['icon-text-9']}>
                <div className={styles['gear-six']}></div>
                <div className={styles['text-a']}>
                  <span className={styles['settings']}>Settings</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles['frame-b']} onClick={handleLogout}>
        <div className={styles['power']}></div> 
        <span className={styles['log-out']}>Log Out</span>
      </div>
    </div>
  );
}
