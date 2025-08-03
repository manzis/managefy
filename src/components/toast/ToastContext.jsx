'use client';

import { createContext, useContext, useState } from 'react';
import { motion } from 'framer-motion'; // ✅ Import motion for animations
import Toast from './Toast'; // ✅ Adjust path if needed

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (title, message, type = 'notify') => {
    const id = Date.now();
    setToasts((prev) => [
      ...prev,
      { id, title, message, type },
    ]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4500);
  };

  // Function to remove toast manually by id
  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
      style={{
        position: 'fixed',
        top: 80, // Spacing from the bottom
        right: 60,  // Spacing from the right
        display: 'flex',
        flexDirection: 'column-reverse', // Show newest at the bottom
        gap: '12px',
        zIndex: 9999,
        alignItems: 'flex-end',
      }}
      >
        {toasts.map(({ id, title, message, type }) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{
              type: 'tween',
              ease: 'easeInOut',
              duration: 0.4,
            }}
          >
            <Toast
              id={id}
              title={title}
              message={message}
              type={type}
              onClose={removeToast} // Pass the removeToast function to the Toast component
            />
          </motion.div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
