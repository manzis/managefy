'use client';

import { useState } from 'react';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

export default function TaskComment({ onCommentPosted }) {
  const [message, setMessage] = useState('');
  const { task } = useTaskStore();
  const taskId = task?.id;

  const handleSend = async () => {
    if (!message.trim() || !taskId) return;

    try {
      const res = await fetch('/api/tasks/postComment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, taskId }),
      });

      if (res.ok) {
        setMessage('');
        console.log("Commented Successfully");

        // 👉 Trigger parent refresh
        onCommentPosted?.();
      } else {
        console.error('Failed to post comment');
      }
    } catch (err) {
      console.error('Error posting comment:', err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles['frame-196']}>
      <div className={styles['frame-197']}>
        <input
          type="text"
          placeholder="Write your Comment"
          className={styles['write-comment']}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown} // 👈 added key listener
        />
        <div className={styles['button-198']} onClick={handleSend}>
          <div className={styles['text-199']}>
            <span className={styles['send']}>Send</span>
          </div>
          <div className={styles['icon-19a']}>
            <div className={styles['four-pointed-star-19b']}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
