'use client';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from '../../create.module.css';

export default function PrioritySelector({ selectedPriority, onSelect }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const priorityOptions = [
    { label: 'Low', icon: '/icons/priority/low.svg' },
    { label: 'Normal', icon: '/icons/priority/normal.svg' },
    { label: 'High', icon: '/icons/priority/high.svg' },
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

  const handleSelect = (priority) => {
    onSelect(priority.label);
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
            {selectedPriority || 'Low'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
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
                <Image
                  src={priority.icon}
                  alt={priority.label}
                  width={16}
                  height={16}
                  style={{ marginRight: '8px' }}
                />
                {priority.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
