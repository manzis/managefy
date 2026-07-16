'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../toast/ToastContext';
import clsx from 'clsx';

export const ShareMenu = ({ title = "Share Link", url = "", isOpen, onClose, triggerRef }) => {
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (triggerRef?.current && isOpen) {
      const buttonRect = triggerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: buttonRect.bottom + 8,
        left: buttonRect.left - 150 + (buttonRect.width / 2), // Try to center it, offset by typical menu width
      });
    }
  }, [triggerRef, isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose, triggerRef]);

  const copyToClipboard = () => {
    const shareUrl = url || window.location.href;
    navigator.clipboard.writeText(shareUrl);
    showToast("Copied to clipboard", "The link has been copied to your clipboard.", "success");
    onClose();
  };

  const shareViaEmail = () => {
    const shareUrl = url || window.location.href;
    window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-[240px] rounded-md border border-ds-gray-200 bg-ds-white p-1 shadow-lg dark:border-ds-gray-800 dark:bg-ds-black"
      style={{
        top: `${dropdownPosition.top}px`,
        left: `${Math.max(10, dropdownPosition.left)}px`, // prevent it from going offscreen left
      }}
    >
      <div className="px-3 py-2">
        <span className="text-[12px] font-medium text-ds-gray-500 uppercase tracking-wide">Share</span>
      </div>
      <ul className="flex flex-col gap-0.5">
        <li>
          <button
            onClick={copyToClipboard}
            className="flex w-full items-center gap-3 rounded px-3 py-2 text-[14px] text-ds-black transition-colors hover:bg-ds-gray-100 dark:text-ds-white dark:hover:bg-ds-gray-800"
          >
            <svg className="h-4 w-4 shrink-0 text-ds-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span className="font-medium">Copy Link</span>
          </button>
        </li>
        <li>
          <button
            onClick={shareViaEmail}
            className="flex w-full items-center gap-3 rounded px-3 py-2 text-[14px] text-ds-black transition-colors hover:bg-ds-gray-100 dark:text-ds-white dark:hover:bg-ds-gray-800"
          >
            <svg className="h-4 w-4 shrink-0 text-ds-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="font-medium">Email</span>
          </button>
        </li>
      </ul>
      
      <div className="my-1 border-t border-ds-gray-100 dark:border-ds-gray-800"></div>
      
      <div className="px-2 py-1.5 flex items-center justify-between">
         <span className="text-[12px] text-ds-gray-500 truncate mr-2">{url || "Current Page"}</span>
         <button onClick={copyToClipboard} className="text-[12px] text-ds-link-blue hover:underline whitespace-nowrap">
           Copy
         </button>
      </div>
    </div>
  );
};
