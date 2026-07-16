import React, { useState, useRef, useEffect } from 'react';

export const Dropdown = ({ options, onSelect, buttonRef, isOpen, toggleDropdown, className = '' }) => {
  const dropdownRef = useRef(null);

  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 'auto' });

  useEffect(() => {
    if (buttonRef?.current && dropdownRef.current && isOpen) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: buttonRect.bottom + 8,
        left: buttonRect.left,
        width: buttonRect.width,
      });
    }
  }, [buttonRef, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className={`fixed z-50 overflow-hidden rounded-md border border-ds-gray-200 bg-ds-white p-1 shadow-md dark:border-ds-gray-800 dark:bg-ds-black ${className}`}
      style={{
        top: `${dropdownPosition.top}px`,
        left: `${dropdownPosition.left}px`,
        minWidth: `${dropdownPosition.width}px`,
      }}
    >
      <ul className="flex flex-col gap-0.5">
        {options.map((option) => (
          <li
            key={option.id}
            onClick={() => {
              onSelect(option);
              if (toggleDropdown) toggleDropdown();
            }}
            className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[14px] text-ds-black transition-colors hover:bg-ds-gray-100 dark:text-ds-white dark:hover:bg-ds-gray-800"
          >
            {option.icon && (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center text-ds-gray-500">
                {option.icon}
              </span>
            )}
            <span className="truncate">{option.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
