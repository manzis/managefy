
'use client';
import { useEffect, useRef, useState } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

export default function Priority() {

    const task = useTaskStore((state) => state.task);
    const setTask = useTaskStore((state) => state.setTask); // Assuming setTask is available
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    const toggleDropdown = () => {
        setShowDropdown((prev) => !prev);
    };

    const priorityOptions = [
        { label: 'Low', icon: '/icons/priority/low.svg' },
        { label: 'Normal', icon: '/icons/priority/normal.svg' },
        { label: 'High', icon: '/icons/priority/high.svg' }
    ];


    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = async (priority) => {
        setShowDropdown(false);

        if (priority.label === task.priority) return;

        const previousPriority = task.priority;

        // Local UI update
        setTask({ ...task, priority: priority.label });

        try {
            const res = await fetch(`/api/tasks/priorityUpdate/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    priority: priority.label,
                    previousPriority: previousPriority,
                }),
            });

            if (!res.ok) {
                console.error('Failed to update status');
                // Revert UI if needed
            }
        } catch (err) {
            console.error('Error updating status:', err);
        }
    };


    return (
        <div className={styles['dropdown-wrapper-priority']} ref={dropdownRef}>
            <div className={styles['button-f9']} onClick={toggleDropdown}>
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

            {showDropdown && (
                <div className={styles['project-dropdown-status']}>
                    <ul className={styles['project-list']}>
                        {priorityOptions.map((priority) => (
                            <li
                                key={priority.label}
                                onClick={() => handleSelect(priority)}
                                className={styles['project-item']}
                            >
                                <img
                                    src={priority.icon}
                                    alt={priority.label}
                                    style={{ width: '13px', height: '13px', marginRight: '8px' }}
                                />
                                {priority.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}


        </div>




    )
};