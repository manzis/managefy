import React, { useState } from 'react';
import styles from '../pages.module.css'; // Create corresponding CSS for styling

const FallbackAvatar = ({ src, name, className }) => {

  const [imageError, setImageError] = useState(false);
  const initial = name?.charAt(0).toUpperCase() || '?';



  if (!src || imageError) {
    return (
      <div className={`${styles.fallbackAvatar} ${className}`}>
        {initial}
      </div>
    );
  }
  
  return (
    <img
      src={`${src}`}
      alt="User Avatar"
      className={className}
      onError={() => setImageError(true)}
    />
  );
};


export default FallbackAvatar;
