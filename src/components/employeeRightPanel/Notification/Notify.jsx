'use client';

import React, { forwardRef, useEffect, useState } from 'react';
import styles from './notify.module.css';
import { formatTimeAgo } from '../../../../util/FormatTime';

const NotificationCard = ({ notif, onView }) => {
  const user = notif.content?.user || 'You'; // fallback
  const message = notif.content?.message || '';
  const taskName = notif.task?.title || '';

  return (
    <div className={styles['frame-9']}>
      <div
        className={`${styles['frame-a']} ${!notif.is_read ? styles.unread : ''}`}
      >
        <div className={styles['frame-b']}>
          <div className={styles.diamond}></div>
        </div>
        <div className={styles['frame-c']}>
          <div className={styles['task-complete']}>
            <span className={styles.manjish}>{user} </span>
            <span className={styles['task-update']}>{message} </span>
            <span className={styles.manjish}>"{taskName}" </span>
            <div className={styles['time']}>{formatTimeAgo(notif.created_at)}</div>
          </div>
        </div>
        <div className={styles.button} onClick={() => onView(notif)}>
          <div className={styles['text-10']}>
            <span className={styles.view}>View</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Notification = forwardRef(({ onClose }, ref) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true); // ✅ Fix: add loading state

  useEffect(() => {
    fetch('/api/notifications')
      .then((res) => res.json())
      .then((data) => {
        setNotifications(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching notifications', err);
        setLoading(false);
      });
  }, []);

  const handleView = async (notif) => {
    if (!notif.is_read) {
      await fetch(`/api/notifications/${notif.id}/`, {
        method: 'PATCH',
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
    }
    if (notif.task) {
      const { space_name, project_id, id } = notif.task;
      window.location.href = `/employee/dashboard/spaces/${space_name}/${project_id}/tasks/${id}`;
    }

  };

  const categorized = {
    new: notifications.filter((n) => !n.is_read),
    task: notifications.filter((n) => n.type === 'task'),
    other: notifications.filter((n) => n.type === 'other'),
  };

  return (
    <div ref={ref} className={styles['main-container']}>
      <div className={styles.x} onClick={onClose}>
        <div className={styles['x-1']}></div>
      </div>

      <div className={styles['frame-2']}>
        <div className={styles.bell}></div>
        <span className={styles.notification}>Notification</span>
        <div className={styles.text}>
          <span className={styles['text-3']}>⌘/</span>
        </div>
      </div>

      <div className={styles['notification-container']}>
        {loading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.loader}></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className={styles.emptyContainer}>
            <p className={styles.emptyMessage}>You have no notifications yet.</p>
          </div>
        ) : (
          <>
            {/* New Notifications */}
            {categorized.new.length > 0 && (
              <div className={styles['frame-4']}>
                <div className={styles['icon-text']}>
                  <div className={styles['frame-5']}>
                    <div className={styles['folder-notch']}></div>
                    <div className={styles['text-6']}>
                      <span className={styles['text-7']}>New</span>
                    </div>
                  </div>
                  <div className={styles['frame-8']}>
                    <span className={styles.new}>{categorized.new.length} new</span>
                  </div>
                </div>
                {categorized.new.map((notif) => (
                  <NotificationCard key={notif.id} notif={notif} onView={handleView} />
                ))}
              </div>
            )}

            {/* Task Notifications */}
            {categorized.task.length > 0 && (
              <div className={styles['frame-11']}>
                <div className={styles['icon-text-12']}>
                  <div className={styles['folder-notch-13']}></div>
                  <div className={styles['text-14']}>
                    <span className={styles['text-task']}>Task</span>
                  </div>
                </div>
                <div className={styles['div-frame']}>
                  {categorized.task.map((notif) => (
                    <NotificationCard key={notif.id} notif={notif} onView={handleView} />
                  ))}
                </div>
              </div>
            )}

            {/* Other Notifications */}
            {categorized.other.length > 0 && (
              <div className={styles['frame-11']}>
                <div className={styles['icon-text-12']}>
                  <div className={styles['folder-notch-13']}></div>
                  <div className={styles['text-14']}>
                    <span className={styles['text-task']}>Others</span>
                  </div>
                </div>
                <div className={styles['div-frame']}>
                  {categorized.other.map((notif) => (
                    <NotificationCard key={notif.id} notif={notif} onView={handleView} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});

export default Notification;
