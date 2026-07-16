'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';
import ApprovalSuccessModal from '../ApprovalSuccessModal';

export default function Approve() {
  const task = useTaskStore((state) => state.task);
  const setTask = useTaskStore((state) => state.setTask);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [modalType, setModalType] = useState('Approved');
  const dropdownRef = useRef(null);
  
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const toggleDropdown = () => {
    if (!isAdmin) return;
    setShowDropdown((prev) => !prev);
  };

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
      } else {
        if (approval.label === 'Approved' || approval.label === 'Rejected') {
          setModalType(approval.label);
          setShowSuccessModal(true);
        }
      }
    } catch (err) {
      console.error('Error updating approval status:', err);
      setTask({ ...task, approval: previousApproval });
    }
  };

  return (
    <div className={styles['dropdown-wrapper-approve']} ref={dropdownRef} style={{ position: 'relative', zIndex: showDropdown ? 9999 : 1 }}>
      <div className={styles['button-f9']} onClick={toggleDropdown}>
        <div className={styles['text-da']}>
          <img
            src={
              task?.approval
                ? `/icons/approval/${task.approval.toLowerCase()}.svg`
                : '/icons/approval/default.svg'
            }
            className={`${styles['crosshair-e4']} ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
            alt={`${task?.approval || 'default'} approval`}
          />
          <span className={`${styles['in-progress-f8']} ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}>{task.approval}</span>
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

      {/* Success/Rejection Modal */}
      <ApprovalSuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)} 
        type={modalType} 
      />
    </div>
  );
}
