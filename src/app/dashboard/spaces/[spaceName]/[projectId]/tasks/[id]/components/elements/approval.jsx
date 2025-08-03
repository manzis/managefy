'use client';

import { useEffect, useRef, useState } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

export default function Approve() {
  const task = useTaskStore((state) => state.task);
  const setTask = useTaskStore((state) => state.setTask);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => setShowDropdown((prev) => !prev);

  const approveOptions = [
    { label: 'Pending', icon: '/icons/approval/pending.svg' },
    { label: 'Approved', icon: '/icons/approval/approved.svg' },
    { label: 'Rejected', icon: '/icons/approval/rejected.svg' },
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

  const handleSelect = async (approval) => {
    setShowDropdown(false);
    if (approval.label === task.approval) return;

    const previousApproval = task.approval;

    // Update UI immediately
    setTask({ ...task, approval: approval.label });

    try {
      const res = await fetch(`/api/tasks/approvalUpdate/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approval: approval.label,
          previousApproval,
        }),
      });

      if (!res.ok) {
        console.error('Failed to update approval status');
        // Optional: revert on failure
        setTask({ ...task, approval: previousApproval });
      }
    } catch (err) {
      console.error('Error updating approval status:', err);
      setTask({ ...task, approval: previousApproval });
    }
  };

  return (
    <div className={styles['dropdown-wrapper-approve']} ref={dropdownRef}>
      <div className={styles['button-f9']} onClick={toggleDropdown}>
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

      {showDropdown && (
        <div className={styles['project-dropdown-status']}>
          <ul className={styles['project-list']}>
            {approveOptions.map((approval) => (
              <li
                key={approval.label}
                onClick={() => handleSelect(approval)}
                className={styles['project-item']}
              >
                <img
                  src={approval.icon}
                  alt={approval.label}
                  style={{ width: '13px', height: '13px', marginRight: '8px' }}
                />
                {approval.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
