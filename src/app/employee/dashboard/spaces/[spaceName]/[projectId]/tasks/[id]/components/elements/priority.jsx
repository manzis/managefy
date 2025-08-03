
'use client';
import { useEffect, useRef, useState } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

export default function Priority() {

    const task = useTaskStore((state) => state.task);

   




    return (
        <div className={styles['dropdown-wrapper-priority']} >
            <div className={styles['button-f9']} >
                <div className={styles['text-da']}>
                    <img
                        src={
                            task?.priority
                                ? `/icons/priority-${task.priority.toLowerCase()}.svg`
                                : '/icons/priority-default.svg'
                        }
                        className={styles['crosshair-e4']}
                        alt={`${task?.priority || 'default'} priority`}
                    />

                    <span className={styles['in-progress-f8']}>{task.priority}</span>
                </div>
            </div>

   


        </div>




    )
};