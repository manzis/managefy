'use client';
import { motion } from 'framer-motion';
import styles from './toast.module.css'; // Keep your existing CSS

export default function Toast({ id, title, message, type, onClose }) {
  // Set the icon class and border class dynamically based on the toast type
  let iconClass = '';
  let borderClass = '';

  if (type === 'success') {
    iconClass = styles['check-square'];  // Success icon class
    borderClass = styles['success-border']; // Success border class
  } else if (type === 'error') {
    iconClass = styles['warning'];  // Error icon class
    borderClass = styles['error-border']; // Error border class
  } else if (type === 'notify') {
    iconClass = styles['bell'];  // Notify icon class
    borderClass = styles['notify-border']; // Notify border class
  }

  const handleClose = () => {
    onClose(id); // Trigger the onClose function passed from ToastProvider to remove the toast
  };

  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      transition={{
        type: 'tween',
        ease: 'easeInOut',
        duration: 0.5,
      }}
      className={styles['toast-wrapper']}
    >
      <div className={`${styles['frame-1']} ${borderClass}`}> {/* Apply borderClass here */}
        <div className={styles['frame-2']}>
          <div className={iconClass}></div>
          <div className={styles['frame-3']}>
            <span className={styles['toast-title']}>{title}</span>
            <span className={styles['toast-message']}>{message}</span>
          </div>
        </div>
        <div className={styles['x']} onClick={handleClose}></div> {/* Close on click */}
      </div>
    </motion.div>
  );
}
