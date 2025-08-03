// ProjectPage.jsx

import React from 'react';
import styles from './project.module.css';
import Toggles from './Toggles';
import ProjectAndSpaces from './projectSpaces';

export default function ProjectPage() {
  return (
    <div className={styles["main-container"]}>
      <div className={styles["frame-1"]}>
        <Toggles />
        <ProjectAndSpaces />
      </div>
    
    </div>
  );
}
