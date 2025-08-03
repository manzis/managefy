// Component.jsx

import React from 'react';
import styles from './project.module.css';

export default function Toggles() {
  return (
    <div className={styles["frame-2"]}>
      <div className={styles["button"]}>
        <div className={styles["icon-set"]}>
          <div className={styles["four-leaf-clover"]}></div>
        </div>
        <div className={styles["text"]}>
          <span className={styles["text-list"]}>List</span>
        </div>
      </div>
      <div className={styles["button-3"]}>
        <div className={styles["icon-set-4"]}>
          <div className={styles["four-leaf-clover-5"]}></div>
        </div>
        <div className={styles["text-6"]}>
          <span className={styles["text-grid"]}>Grid</span>
        </div>
      </div>
    </div>
  );
}
