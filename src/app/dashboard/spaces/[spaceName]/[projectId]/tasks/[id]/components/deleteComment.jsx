'use client';

import { useState } from 'react';
import styles from '../taskDetail.module.css';
import { useToast } from '../../../../../../../../components/toast/ToastContext';

export default function DeleteComment({ commentId, onDelete }) {
  const [loading, setLoading] = useState(false);
    const { showToast } = useToast();
  

  const handleDelete = async () => {
    const confirm = window.confirm('Are you sure you want to delete this comment?');
    if (!confirm) return;

    setLoading(true);
    try {
      console.log(commentId);
      const res = await fetch(`/api/tasks/deleteComment/${commentId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast?.('Success', 'Comment deleted successfully', 'success');
        onDelete(); // Re-fetch activity data

      } else {
        console.error('Failed to delete comment');
      }
    } catch (err) {
      console.error('Error:', err);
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
