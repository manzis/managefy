import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: "bg-ds-badge-bg text-ds-badge-text",
    success: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    danger: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    neutral: "bg-ds-gray-100 text-ds-gray-600 dark:bg-ds-gray-600 dark:text-ds-white",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[var(--ds-radius-pill)] text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
