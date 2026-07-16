import React from 'react';

export const ListView = ({ children, className = '', divided = true }) => {
  return (
    <div className={`flex flex-col ${divided ? 'divide-y divide-ds-gray-100 dark:divide-ds-gray-600' : 'space-y-4'} ${className}`}>
      {children}
    </div>
  );
};
