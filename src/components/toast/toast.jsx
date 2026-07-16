'use client';
import React from 'react';

export default function Toast({ id, title, message, type, onClose }) {
  const icons = {
    success: (
      <svg className="h-5 w-5 text-[#34A853] dark:text-[#34A853]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    error: (
      <svg className="h-5 w-5 text-ds-ship-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    notify: (
      <svg className="h-5 w-5 text-ds-link-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  };

  return (
    <div className="pointer-events-auto flex w-[356px] items-start gap-3 rounded-[var(--ds-radius-card)] border border-white/15 bg-ds-black p-4 text-ds-white shadow-[var(--ds-shadow-card-full)] dark:border-black/10">
      <div className="mt-0.5 shrink-0">
        {icons[type] || icons.notify}
      </div>
      <div className="flex-1 space-y-1">
        <p className="text-[14px] font-medium leading-tight">{title}</p>
        {message && <p className="text-[13px] text-[#888888] leading-tight">{message}</p>}
      </div>
      <button
        onClick={() => onClose(id)}
        className="shrink-0 rounded-md p-1 text-[#888888] opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
