'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';

export default function SpaceSelector({ selectedSpace, onSelect, onAddSpaceClick }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [spaces, setSpaces] = useState([]);
  const dropdownRef = useRef(null);

  // Fetch the list of spaces from the API
  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const response = await fetch('/api/spaces'); // lowercase!
        const data = await response.json();
        setSpaces(data);
      } catch (error) {
        console.error('Failed to fetch spaces:', error);
      }
    };
    fetchSpaces();
  }, []);

  const handleSelect = (space) => {
    onSelect(space);
    setShowDropdown(false);
    setSearchQuery('');
  };

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered space list
  const filteredSpaces = spaces.filter((space) =>
    space.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles['dropdown-wrapper']} ref={dropdownRef}>
      <div
        className={styles['button']}
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className={styles['folder']}></div>
        <div className={styles['text']}>
          <span className={styles['text-18']}>
            {selectedSpace ? selectedSpace.label : 'Select Space'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>

      {showDropdown && (
        <div className={styles['project-dropdown']}>
          <div className={styles['search-div']}>
            <input
              type="text"
              placeholder="Search spaces..."
              className={styles['project-search-input']}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <ul className={styles['project-list']}>
            {filteredSpaces.length > 0 ? (
              filteredSpaces.map((space) => (
                <li
                  key={space.id}
                  onClick={() => handleSelect(space)}
                  className={styles['project-item']}
                >
                  {space.label}
                </li>
              ))
            ) : (
              <li className={styles['project-item-disabled']}>No spaces found</li>
            )}
            
            {/* Add Space Button inside dropdown */}
            {onAddSpaceClick && (
              <li className="p-2 border-t border-gray-100 mt-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddSpaceClick();
                    setShowDropdown(false);
                  }}
                  className="w-full flex items-center justify-center py-2 bg-gray-50 text-[13px] font-medium text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                >
                  + Add Space
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
