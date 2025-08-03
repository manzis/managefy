// app/projects/[projectName]/layout.js
'use client';

import styles from './projectdetails.module.css';
import { SessionProvider } from 'next-auth/react';

export default function ProjectLayout({ children }) {
  return (
    <SessionProvider>
    <div className={styles["frame-1d"]}>
      {/* Removed <ProjectDetailNav /> */}
      {children}
    </div>
    </SessionProvider>
  );
}
