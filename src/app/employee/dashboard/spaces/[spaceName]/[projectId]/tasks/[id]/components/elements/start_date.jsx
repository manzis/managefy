'use client';
import { useState, useRef, useEffect } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

function toLocalDateInputValue(dateStr) {
  const date = new Date(dateStr);
  const tzOffset = date.getTimezoneOffset() * 60000;
  const localISODate = new Date(date.getTime() - tzOffset).toISOString().split('T')[0];
  return localISODate;
}

export default function StartDate() {
  const task = useTaskStore((state) => state.task);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() =>
    task.start_date ? toLocalDateInputValue(task.start_date) : ''
  );

  return (
    <div className={styles['dropdown-wrapper-date']} style={{ position: 'relative' }}>
      <div
        className={styles['button-d6']}
        
      >
        <div className={styles['text-da']}>
          <span className={styles['in-progress-f8']}>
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
