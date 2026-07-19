'use client';

import { useEffect, useRef, useState } from 'react';
import { mutate } from 'swr';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';


export default function Status() {
    const task = useTaskStore((state) => state.task);
    const setTask = useTaskStore((state) => state.setTask); // Assuming setTask is available
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // Toggle dropdown
    const toggleDropdown = () => {
        setShowDropdown((prev) => !prev);
    };

    const statusOptions = [
        { label: 'To Do', icon: '/icons/status/todo.svg' },
        { label: 'In Progress', icon: '/icons/status/inprogress.svg' },
        { label: 'Complete', icon: '/icons/status/complete.svg' }
    ];

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    
    const handleSelect = async (status) => {
        setShowDropdown(false);
    
        if (status.label === task.status) return;
    
        const previousStatus = task.status;
    
        // Local UI update
        setTask({ ...task, status: status.label });
    
        try {
            const res = await fetch(`/api/tasks/statusUpdate/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: status.label,
                    previousStatus: previousStatus,
                }),
            });
    
            if (!res.ok) {
                console.error('Failed to update status');
                // Revert UI if needed
            } else {
                mutate(`/api/tasks/activityAndComments/${task.id}`);
                if (task?.project_id) {
                    mutate(`/api/projects/${task.project_id}/activities`);
                }
            }
        } catch (err) {
            console.error('Error updating status:', err);
        }
    };
    
    return (
        <div className={styles['dropdown-wrapper']} ref={dropdownRef} style={{ position: 'relative', zIndex: showDropdown ? 9999 : 1 }}>
            {/* Trigger */}
            <div className={styles['button-d2']} onClick={toggleDropdown}>
                <div
                    className={`${styles['text-d3']} ${task.status === 'To Do'
                            ? styles['bg-black']
                            : task.status === 'In Progress'
                                ? styles['bg-purple']
                                : task.status === 'Complete'
                                    ? styles['bg-green']
                                    : ''
                        }`}
                >
                    <span className={styles['in-progress-d4']}>{task.status}</span>
                </div>

                <div className={styles['icon-d5']}>
                    <div className={styles['check']}></div>
                </div>
            </div>

            {/* Dropdown */}
            {showDropdown && (
                <div className={styles['project-dropdown-status']}>
                    <ul className={styles['project-list']}>
                        {statusOptions.map((status) => (
                            <li
                                key={status.label}
                                onClick={() => handleSelect(status)}
                                className={styles['project-item']}
                            >
                                <img
                                    src={status.icon}
                                    alt={status.label}
                                    style={{ width: '13px', height: '13px', marginRight: '8px' }}
                                />
                                {status.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
