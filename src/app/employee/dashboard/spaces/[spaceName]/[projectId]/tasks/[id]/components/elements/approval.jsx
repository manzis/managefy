'use client';

import { useEffect, useRef, useState } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

export default function Approve() {
    
  const task = useTaskStore((state) => state.task);


  return (
    <div className={styles['dropdown-wrapper-approve']} >
      <div className={styles['button-f9']} >
        <div className={styles['text-da']}>
          <img
            src={
              task?.approval
                ? `/icons/approval/${task.approval.toLowerCase()}.svg`
                : '/icons/approval/default.svg'
            }
            className={styles['crosshair-e4']}
            alt={`${task?.approval || 'default'} approval`}
          />
          <span className={styles['in-progress-f8']}>{task.approval}</span>
        </div>
      </div>

  
    </div>
  );
}
