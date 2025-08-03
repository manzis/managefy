'use client';

import { useEffect, useState } from 'react';
import styles from './toast.module.css';

export default function GreetingTask({ task }) {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [user, setUser] = useState({ id: '', name: '' });

  const taskId = task?.id;
  const taskStatus = task?.status?.toLowerCase();
  const approvalStatus = task?.approval?.toLowerCase();
  const hideToast = () => setShow(false);


  useEffect(() => {
    fetch('/api/users/fetchUsers')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setUser({id: data.id, name: data.name});
      })
      .catch(console.error);
  }, []);

  // Assume task.assignee.id is the assignee's unique identifier (adjust as needed)
  const taskEndDate = task?.end_date;
  const { id: userId, name: username } = user;
  const [header, setHeader] = useState(`Hi ${username}!`);
  const assigneeId = task?.assignee?.id || username;

  const statusImages = {
    assigned: '/icons/assigned.png',
    completed: '/icons/completed.png',
    approved: '/icons/approved.png',
    rejected: '/icons/rejected.png',
    overdue: '/icons/overdue.png',
    default: '/icons/greeting.png',
  };
  useEffect(() => {
    if (!task) {
      setShow(false);
      return;
    }
  
    const shownKey = `shownToast_${taskId}_${assigneeId}`;
    const alreadyShown = localStorage.getItem(shownKey);
    let msg = '', currentStatus = '', currentHeader = `Hi ${username}!`;
    const now = new Date();
    const dueDate = taskEndDate ? new Date(taskEndDate) : null;
  
    const isOverdue = dueDate && (() => {
      const d = new Date(dueDate);
      d.setHours(23, 59, 59, 999);
      return now > d;
    })();
  
    if (!alreadyShown) {
      // New task notification
      msg = 'Yay, you have a New Task!';
      currentStatus = 'assigned';
      currentHeader = 'New Task Assigned';
      setShow(true);
      localStorage.setItem(shownKey, 'true');
    } else if (approvalStatus === 'approved') {
      msg = 'Great! Your task has been approved by Pneumotech.';
      currentStatus = 'approved';
      currentHeader = 'Task Approved';
      setShow(true);
    } else if (approvalStatus === 'rejected') {
      msg = 'Oh oh, Task Rejected…';
      currentStatus = 'rejected';
      currentHeader = 'Task Rejected';
      setShow(true);
    } else if (['complete','completed'].includes(taskStatus)) {
      msg = 'Hurray! Task Completed. Waiting for approval.';
      currentStatus = 'completed';
      currentHeader = 'Task Completed';
      setShow(true);
    } else if (approvalStatus !== 'approved' && isOverdue) {
      // Only run overdue logic if NOT approved
      msg = 'Task is overdue. Please ask to extend the deadline.';
      currentStatus = 'overdue';
      currentHeader = 'Task Overdue';
      setShow(true);
    } else {
      setShow(false);
    }
  
    setMessage(msg);
    setStatus(currentStatus);
    setHeader(currentHeader);
  }, [
    task, taskId, assigneeId, taskStatus, approvalStatus,
    taskEndDate, username
  ]);
  

  if (!show) return null;

  const containerClass = [
    styles['main-container'],
    status && styles[`bg-${status}`],
    status && styles[`border-${status}`],
  ].filter(Boolean).join(' ');

  const imageSrc = statusImages[status] || statusImages['default'];

  return (
    <div className={containerClass}>
      <div className={styles['x']} onClick={hideToast}>
        <div className={styles['x-1']}></div>
      </div>
      <div className={styles['frame-2']}>
        <img src={imageSrc} className={styles['augmented-reality']} alt={status} />
        <div className={styles['frame-3']}>
          <div className={styles['text']}>
            <div className={styles['task-details']}>
              <span className={styles['header']}>{header}<br /></span>
              <span className={styles['yay-you-have-4']}>{message}</span>
            </div>
          </div>
          <button className={styles['button']} onClick={hideToast}>
            <div className={styles['text-5']}>
              <span className={styles['lets-do-it']}>
                {status === 'assigned' ? 'Let’s Do It' : 'Got it!'}
              </span>
            </div>
            <div className={styles['arrow-up-right']}></div>
          </button>
        </div>
      </div>
    </div>
  );
}
