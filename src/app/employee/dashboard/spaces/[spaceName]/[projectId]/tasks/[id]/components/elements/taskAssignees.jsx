'use client';

import { useEffect, useState, useRef } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';
import { formatTimeAgo } from '../../../../../../../../../../../util/FormatTime';

export default function TaskAssignee() {
  const task = useTaskStore((state) => state.task);
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Fetch selected assignees for task
  useEffect(() => {
    if (task?.id) {
      fetch(`/api/tasks/assigneesUpdate/${task.id}`)
        .then((res) => res.json())
        .then((data) => setSelectedAssignees(data))
        .catch((err) => console.error('Failed to fetch task assignees:', err));
    }
  }, [task]);

  // Fetch all possible users (assignees)
  useEffect(() => {
    const fetchAssignees = async () => {
      try {
        const res = await fetch('/api/users/assignee');
        const data = await res.json();

        const normalized = data.map((user) => ({
          ...user,
          isOnline: Boolean(user.isOnline),
        }));
        setAllAssignees(normalized);
      } catch (error) {
        console.error('Failed to fetch all users:', error);
      }
    };

    fetchAssignees();
  }, []);


  // Toggle Assignee Selection
  const handleSelect = async (user) => {
    const alreadySelected = selectedAssignees.some((u) => u.id === user.id);

    try {
      const res = await fetch(`/api/tasks/assigneesUpdate/${task.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          action: alreadySelected ? 'remove' : 'add',
        }),
      });

      if (!res.ok) throw new Error('Failed to update assignee');

      if (alreadySelected) {
        setSelectedAssignees((prev) => prev.filter((u) => u.id !== user.id));
      } else {
        setSelectedAssignees((prev) => [...prev, user]);
      }
    } catch (err) {
      console.error(err);
    }
  };




  const visibleAssignees = selectedAssignees.slice(0, 3);
  const extraCount = selectedAssignees.length - visibleAssignees.length;

  return (
    <div className={styles['dropdown-wrapper-assignee']} style={{ position: 'relative' }}>

      <div className={styles['button-f3']}>
        {/* Avatar group preview */}
        <div className={styles['avatar-group']} >
          {selectedAssignees.length === 0 ? (
            <div className={styles['in-progress-f8']}>Not assigned yet</div>
          ) : (
            <>
              {visibleAssignees.map((user) =>
                user.avatar ? (
                  <img
                    key={user.id}
                    src={user.avatar}
                    alt={user.name}
                    className={styles['avatar']}
                  />
                ) : (
                  <div key={user.id} className={styles['avatar-fallback']}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                )
              )}
              {extraCount > 0 && (
                <div className={styles['avatar-more']}>+{extraCount}</div>
              )}
            </>
          )}

        </div>

      </div>
    </div>
  );
}
