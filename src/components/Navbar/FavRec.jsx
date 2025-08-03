'use client';
import { useState } from 'react';
import styles from './Navbar.module.css';

export default function FavRec() {
  const [activeTab, setActiveTab] = useState('favorites');

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className={styles["frame-3"]}>
      <div className={styles.group}>
        <div
          className={styles.button}
          onClick={() => handleTabClick('favorites')}
        >
          <div className={styles["text-4"]}>
            <span
              className={`${styles["text-favorites"]} ${activeTab === 'favorites' ? styles.activeText : styles.inactiveText}`}
            >
              Favorites
            </span>
          </div>
        </div>
        <div
          className={styles["button-5"]}
          onClick={() => handleTabClick('recently')}
        >
          <div className={styles["text-6"]}>
            <span
              className={`${styles["text-recently"]} ${activeTab === 'recently' ? styles.activeText : styles.inactiveText}`}
            >
              Recently
            </span>
          </div>
        </div>
      </div>

      {/* Dummy menus - replace with real fetched data */}
      <div className={styles.content}>
        <div className={styles["icon-text-7"]}>
          <div className={styles["icon-set-8"]}>
            <div className={styles.dot}></div>
          </div>
          <div className={styles["text-9"]}>
            <span className={styles["text-overview"]}>Overview</span>
          </div>
        </div>
      </div>

      <div className={styles["content-a"]}>
        <div className={styles["icon-text-b"]}>
          <div className={styles["icon-set-c"]}>
            <div className={styles["dot-d"]}></div>
          </div>
          <div className={styles.text}>
            <span className={styles["text-projects"]}>Projects</span>
          </div>
        </div>
      </div>
    </div>
  );
}
