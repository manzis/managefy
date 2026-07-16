'use client';

import React, { useState } from 'react';

export default function Avatar({ src, name, className = "" }) {
  const [imageError, setImageError] = useState(false);

  // If no name is provided, default to 'U' for User or '?'
  const initial = name ? name.charAt(0).toUpperCase() : '?';

  // We should render the fallback if there's no src provided, or if the image failed to load.
  // We also check if src explicitly equals "/avatar/default-avatar.png" to force the fallback
  // instead of rendering the old default avatar, to ensure the new design language is used.
  const shouldShowFallback = !src || imageError || src === '/avatar/default-avatar.png';

  if (shouldShowFallback) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-200 text-gray-900 font-semibold rounded-full overflow-hidden shrink-0 select-none ${className}`}
        style={{ width: '100%', height: '100%' }}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "Avatar"}
      className={`rounded-full object-cover shrink-0 ${className}`}
      onError={() => setImageError(true)}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
