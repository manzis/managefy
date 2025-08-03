'use client';

import { useState } from 'react';
import styles from '../taskDetail.module.css';

export default function DeleteDrive({ linkId, onDelete }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const confirm = window.confirm('Are you sure you want to delete this link?');
    if (!confirm) return;

    setLoading(true);
    try {
      console.log('Deleting link ID:', linkId);

      const res = await fetch(`/api/tasks/deleteDrive/${linkId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        onDelete(); // Refresh links
      } else {
        console.error('Failed to delete link');
      }
    } catch (err) {
      console.error('Error deleting link:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles['button-130']} onClick={handleDelete}>
      <img
        src="/icons/delete-red.svg"
        className={styles['delete-sticker']}
        style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}
        alt="Delete"
      />
    </div>
  );
}
