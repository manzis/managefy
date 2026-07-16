import React from 'react';

export const Label = React.forwardRef(({ children, className = '', htmlFor, required = false, ...props }, ref) => {
  return (
    <label
      ref={ref}
      htmlFor={htmlFor}
      className={`text-sm font-medium leading-none text-ds-black dark:text-ds-white peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
      {...props}
    >
      {children}
      {required && <span className="text-ds-ship-red ml-1">*</span>}
    </label>
  );
});

Label.displayName = 'Label';
