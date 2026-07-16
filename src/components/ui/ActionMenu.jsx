'use client';

import React, { useState, useRef, useEffect } from 'react';

export function ActionMenu({ trigger, children, align = 'right', className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left z-50" ref={menuRef}>
      <div onClick={toggleMenu} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={`absolute mt-2 min-w-[220px] rounded-[8px] border border-[#1c1c1c]/10 bg-white p-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.08)] ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${className}`}
        >
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
              return React.cloneElement(child, { closeMenu });
            }
            return child;
          })}
        </div>
      )}
    </div>
  );
}

export function ActionMenuGroup({ title, children, closeMenu }) {
  return (
    <div className="py-0.5">
      {title && (
        <div className="px-2 pb-1 pt-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#1c1c1c]/50 uppercase">
          {title}
        </div>
      )}
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { closeMenu });
        }
        return child;
      })}
    </div>
  );
}

export function ActionMenuItem({ icon, label, onClick, closeMenu, danger = false }) {
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (closeMenu) closeMenu();
  };

  return (
    <button
      onClick={handleClick}
      className={`flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-[13px] transition-colors hover:bg-[#f4f4f4] ${
        danger ? 'text-red-600 hover:text-red-700' : 'text-[#1c1c1c]'
      }`}
    >
      {icon && (
        <div className={`flex items-center justify-center ${danger ? 'text-red-600' : 'text-[#1c1c1c]/50'}`}>
          {icon}
        </div>
      )}
      <span className="font-[450]">{label}</span>
    </button>
  );
}

export function ActionMenuDivider() {
  return <div className="-mx-1.5 my-1.5 h-[1px] w-[calc(100%+12px)] bg-[#1c1c1c]/10" />;
}
