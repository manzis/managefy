'use client';
import { useEffect, useRef, useState } from 'react';
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import styles from '../../create.module.css';

export default function DateRangeSelector({ selectedRange, onSelect }) {
  const [state, setState] = useState([
    {
      startDate: null,
      endDate: null,
      key: 'selection',
    },
  ]);
  const [showCalendar, setShowCalendar] = useState(false);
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

  const handleChange = (ranges) => {
    const { startDate, endDate } = ranges.selection;

    // Only update if both dates are selected
    if (startDate && endDate && startDate !== endDate) {
      setState([ranges.selection]);
      onSelect(ranges.selection);
      setShowCalendar(false);
    } else {
      setState([ranges.selection]); // allow continuing to select
    }
  };

  const displayText = () => {
    const start = state[0].startDate;
    const end = state[0].endDate;
  
    const formatDate = (date) =>
      date?.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
  
    if (!start || !end || start === end) return 'Select Due Date';
    return `${formatDate(start)} - ${formatDate(end)}`;
  };
  return (
    <div ref={dropdownRef} className={styles['dropdown-wrapper']} style={{ position: 'relative' }}>
      <div
        className={styles['button-26']}
        onClick={() => setShowCalendar((prev) => !prev)}
      >
        <div className={styles['calendar-icon']}></div>
        <div className={styles['text-27']}>
          <span className={styles['text-status']}>
            {displayText()}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>

      {showCalendar && (
        <div className={styles['calendar-wrapper']}>
          <DateRange
            onChange={handleChange}
            moveRangeOnFirstSelection={false}
            ranges={state}
            rangeColors={['#3b82f6']}
            showDateDisplay={false}
            months={1}
            direction="horizontal"
          />
        </div>
      )}
    </div>
  );
}
