'use client';
import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

function toLocalDateInputValue(dateStr) {
  const date = new Date(dateStr);
  const tzOffset = date.getTimezoneOffset() * 60000;
  const localISODate = new Date(date.getTime() - tzOffset).toISOString().split('T')[0];
  return localISODate;
}

export default function StartDate() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const task = useTaskStore((state) => state.task);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() =>
    task.start_date ? toLocalDateInputValue(task.start_date) : ''
  );

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDateChange = async (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    setShowCalendar(false);

    try {
      const res = await fetch(`/api/tasks/startDate_update/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ start_date: newDate }),
      });

      const result = await res.json();
      if (!res.ok) {
        console.error('Failed:', result);
      }
    } catch (err) {
      console.error('Error updating start date:', err);
    }
  };

  return (
    <div ref={dropdownRef} className={styles['dropdown-wrapper-date']} style={{ position: 'relative', zIndex: showCalendar ? 9999 : 1 }}>
      <div
        className={styles['button-d6']}
        onClick={() => isAdmin && setShowCalendar((prev) => !prev)}
      >
        <div className={styles['text-da']}>
          <span className={`${styles['in-progress-f8']} ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}>
            {selectedDate || 'Select Start Date'}
          </span>
        </div>
      </div>

      {showCalendar && (
        <div className={styles['calendar-popup']}>
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className={styles['date-input']}
          />
        </div>
      )}
    </div>
  );
}
