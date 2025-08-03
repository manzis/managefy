'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';

export default function StatusSelector({ selectedStatus, onSelect }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    { label: 'To Do', icon: '/icons/status/todo.svg' },
    { label: 'In Progress', icon: '/icons/status/inprogress.svg' },
    { label: 'Complete', icon: '/icons/status/complete.svg' },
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

  const handleSelect = (status) => {
    onSelect(status.label);
    setShowDropdown(false);
  };

  return (
    <div className={styles['dropdown-wrapper']} ref={dropdownRef} style={{ position: 'relative' }}>
      <div
        className={styles['button-26']}
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className={styles['chart-polar']}></div>
        <div className={styles['text-27']}>
          <span className={styles['text-status']}>
            {selectedStatus || 'To Do'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>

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
