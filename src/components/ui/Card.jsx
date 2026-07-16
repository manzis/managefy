import React from 'react';

export const Card = ({ children, className = '', noPadding = false, ...props }) => {
  return (
    <div 
      className={`bg-ds-white dark:bg-ds-black rounded-[var(--ds-radius-card)] shadow-[var(--ds-shadow-card)] ring-1 ring-ds-gray-100 dark:ring-ds-gray-600 ${noPadding ? '' : 'p-6'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
