import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const Dropdown = ({
  trigger,
  items,
  align = 'right',
  width = 'w-48'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-50 mt-2 ${width} ${
              align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
            } bg-ds-white dark:bg-ds-black rounded-[var(--ds-radius-card)] shadow-[var(--ds-shadow-card-full)] ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden`}
          >
            <div className="py-1">
              {items.map((item, index) => {
                if (item.divider) {
                  return <div key={`div-${index}`} className="my-1 border-t border-ds-gray-100 dark:border-ds-gray-600" />;
                }
                
                return (
                  <button
                    key={index}
                    onClick={() => {
                      item.onClick?.();
                      setIsOpen(false);
                    }}
                    className={`
                      w-full text-left px-4 py-2 text-sm flex items-center
                      ${item.danger 
                        ? 'text-ds-ship-red hover:bg-red-50 dark:hover:bg-red-900/20' 
                        : 'text-ds-black dark:text-ds-white hover:bg-ds-gray-50 dark:hover:bg-ds-gray-100'}
                      transition-colors
                    `}
                  >
                    {item.icon && <span className="mr-2">{item.icon}</span>}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
