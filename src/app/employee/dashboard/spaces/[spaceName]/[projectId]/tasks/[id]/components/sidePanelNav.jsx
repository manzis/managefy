'use client';

import styles from '../taskDetail.module.css';

export default function SidePanelNav({ activeTab, setActiveTab }) {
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

      <div className={styles['frame-1aa']}>
        <div className={styles['content-1ab']}>
          <div className={styles['dots-three-outline']}></div>
        </div>
        <span className={styles['more']}>More</span>
      </div>
    </div>
  );
}
