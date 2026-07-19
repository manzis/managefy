'use client';

import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { mutate } from 'swr';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';
import { formatTimeAgo } from '../../../../../../../../../../util/FormatTime';

export default function TaskAssignee() {
  const task = useTaskStore((state) => state.task);
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  // Fetch selected assignees for task
  useEffect(() => {
    if (task?.id) {
      fetch(`/api/tasks/assigneesUpdate/${task.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setSelectedAssignees(data);
          } else {
            console.error('API returned non-array:', data);
            setSelectedAssignees([]);
          }
        })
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

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

      // Revalidate task and project activity caches
      mutate(`/api/tasks/activityAndComments/${task.id}`);
      if (task?.project_id) {
        mutate(`/api/projects/${task.project_id}/activities`);
      }
    } catch (err) {
      console.error(err);
    }
  };


  const filteredAssignees = allAssignees.filter((user) =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const visibleAssignees = selectedAssignees.slice(0, 3);
  const extraCount = selectedAssignees.length - visibleAssignees.length;

  return (
    <div ref={dropdownRef} className={styles['dropdown-wrapper-assignee']} style={{ position: 'relative', zIndex: showDropdown ? 9999 : 1 }}>

      <div className={`${styles['button-f3']} ${!isAdmin ? 'opacity-90' : ''}`}>
        {/* Avatar group preview */}
        <div 
          className={`${styles['avatar-group']} ${!isAdmin ? 'cursor-not-allowed' : ''}`} 
          onClick={() => isAdmin && setShowDropdown(!showDropdown)}
        >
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

        {/* Dropdown */}
        {showDropdown && (
          <div className={styles['project-dropdown-assignee']}>
            {/* Search */}
            <div className={styles['search-div']}>
              <input
                type="text"
                placeholder="Search assignees..."
                className={styles['project-search-input']}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* List */}
            <ul className={styles['project-list2']}>
              {filteredAssignees.length > 0 ? (
                filteredAssignees.map((user) => {
                  const isSelected = selectedAssignees.some((a) => a.id === user.id);
                  return (
                    <li
                      key={user.id}
                      onClick={() => handleSelect(user)}
                      className={`${styles['project-item']} ${isSelected ? styles['selected'] : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Avatar + Online Dot */}
                        <div style={{ position: 'relative' }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              border: '2px solid #ddd',
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: '#f2f2f2',
                            }}
                          >
                            <span style={{ fontSize: '14px' }}>
                              {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                            </span>
                          </div>
                          <div
                            style={{
                              position: 'absolute',
                              bottom: 2,
                              right: 2,
                              width: 10,
                              height: 10,
                              backgroundColor: user.isOnline ? '#22c55e' : '#999',
                              border: '2px solid white',
                              borderRadius: '50%',
                            }}
                          ></div>
                        </div>

                        {/* Name + Info */}
                        <div>
                          <div className={styles['assignee_name']}>{user.name}</div>
                          <div className={styles['assignee_details']}>
                            {user.department} • {formatTimeAgo(user.updated_at)}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })
              ) : (
                <li className={styles['project-item-disabled']}>No assignees found</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
