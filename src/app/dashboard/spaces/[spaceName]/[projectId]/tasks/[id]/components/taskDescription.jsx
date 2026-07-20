'use client';

import { useState } from 'react';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';

export default function TaskDescription() {
  const task = useTaskStore((state) => state.task);
  const [expanded, setExpanded] = useState(false);
  if (!task) return null;

  return (
    <div className={`${styles['frame-ff']} !w-full !max-w-full !box-border overflow-hidden`}>
      <div
        className={`${styles['description-wrapper']} ${expanded ? styles['expanded'] : ''}`}
      >
        <div
          className={styles['development']}
          dangerouslySetInnerHTML={{ __html: task.description }}
        />
      </div>

      <div className={styles['button-108']} onClick={() => setExpanded(!expanded)}>
        <div className={styles['text-109']}>
          <span className={styles['show-more']}>
            {expanded ? 'Show less' : 'Show more'}
          </span>
        </div>
        <div
          className={`${styles['icon-10a']} ${expanded ? styles['rotate'] : ''}`}
        >
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>
    </div>
  );
}
