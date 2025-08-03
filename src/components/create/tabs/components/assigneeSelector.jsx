'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';
import { formatTimeAgo } from '../../../../../util/FormatTime';

export default function AssigneeSelector({ selectedAssignee, onSelect }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const dropdownRef = useRef(null);

  // Fetch all assignees
  useEffect(() => {
    const fetchAssignees = async () => {
      try {
        const response = await fetch('/api/users/assignee');
        const data = await response.json();

        // Normalize isOnline from 1/0 to boolean
        const normalized = data.map(user => ({
          ...user,
          isOnline: Boolean(user.isOnline),
        }));


        setAssignees(normalized);
      } catch (error) {
        console.error('Failed to fetch assignees:', error);
      }
    };

    fetchAssignees();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
  
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Handle select/deselect
  const handleSelect = (assignee) => {
    const alreadySelected = selectedAssignees.find(a => a.id === assignee.id);
    let updated;
    if (alreadySelected) {
      updated = selectedAssignees.filter(a => a.id !== assignee.id);
    } else {
      updated = [...selectedAssignees, assignee];
    }
    setSelectedAssignees(updated);
    onSelect(updated);
    setSearchQuery('');
  };

  // Filter assignees based on search
  const filteredAssignees = assignees.filter((user) =>
    user.name && user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <div className={styles['dropdown-wrapper']} ref={dropdownRef}>
      {/* Button */}
      <div
        className={styles['button-assignee']}
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className={styles['user-plus']}></div>
        <div className={styles['text']}>
          <span className={styles['text-18']}>
            {selectedAssignees.length > 0
              ? `Selected (${selectedAssignees.length})`
              : 'Select Assignee'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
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
  );
}
