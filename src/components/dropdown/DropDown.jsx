import React, { useState, useRef, useEffect } from 'react';
import styles from './Dropdown.module.css';

export const Dropdown = ({ options, onSelect, buttonRef, isOpen, toggleDropdown }) => {
  const dropdownRef = useRef(null);

  // Automatically adjust dropdown's position relative to the button
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 'auto' });

  useEffect(() => {
    if (buttonRef.current && dropdownRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: buttonRect.bottom + 8, // 8px gap from the button
        left: buttonRect.left,
        width: buttonRect.width, // Match the button width
      });
    }
  }, [buttonRef, isOpen]); // Recalculate position if the dropdown is opened or button ref changes

  return (
    <div
      ref={dropdownRef}
      className={`${styles['dropdown']} ${isOpen ? styles['open'] : ''}`}
      style={{
        top: `${dropdownPosition.top}px`,
        left: `${dropdownPosition.left}px`,
        width: `${dropdownPosition.width}px`,
      }}
    >
      <ul className={styles['dropdown-list']}>
        {options.map((option) => (
          <li key={option.id} onClick={() => onSelect(option)} className={styles['dropdown-item']}>
            {option.name}
          </li>
        ))}
      </ul>
    </div>
  );
};
