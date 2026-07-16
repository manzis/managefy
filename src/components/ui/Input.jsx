import React from 'react';

export const Input = React.forwardRef(({
  label,
  error,
  className = '',
  wrapperClassName = '',
  icon,
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col space-y-1.5 ${wrapperClassName}`}>
      {label && (
        <label className="text-sm font-medium text-ds-black dark:text-ds-white">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ds-gray-500">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={`
            flex h-10 w-full rounded-md border bg-ds-white dark:bg-ds-black px-3 py-2 text-sm 
            transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium 
            placeholder:text-ds-gray-400 focus-visible:outline-none focus-visible:ring-2 
            focus-visible:ring-ds-focus-blue focus-visible:border-transparent
            disabled:cursor-not-allowed disabled:opacity-50
            ${error ? 'border-ds-ship-red focus-visible:ring-ds-ship-red' : 'border-ds-gray-100 dark:border-ds-gray-600'}
            ${icon ? 'pl-10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs font-medium text-ds-ship-red mt-1">
          {error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';
