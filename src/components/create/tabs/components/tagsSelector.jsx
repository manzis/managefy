'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';

export default function TagsSelector({ selectedTags, onSelect }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  const tagOptions = [
    'Bug',
    'Feature',
    'Urgent',
    'Research',
    'Web-Design',
    'UI UX',
    'Report',
    'Presentation'
  ];

  const filteredTags = tagOptions.filter(tag =>
    tag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTagToggle = (tag) => {
    const isSelected = selectedTags.includes(tag);

    if (isSelected) {
      onSelect(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < 3) {
      onSelect([...selectedTags, tag]);
    }
  };

  return (
    <div className={styles['dropdown-wrapper']} ref={dropdownRef} style={{ position: 'relative' }}>
      <div
        className={styles['button-26']}
        onClick={() => setShowDropdown((prev) => !prev)}
      >
        <div className={styles['tag-icon']}></div>
        <div className={styles['text-27']}>
          <span className={styles['text-status']}>
            {selectedTags.length > 0 ? selectedTags.join(', ') : 'Add Tags'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>

      {showDropdown && (
        <div className={styles['project-dropdown-status']}>
          <div className={styles['search-div']}>
            <input
              type="text"
              placeholder="Search tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles['project-search-input']}
            />
          </div>

          <ul className={styles['project-list']}>
            {filteredTags.length > 0 ? (
              filteredTags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                const isDisabled = !isSelected && selectedTags.length >= 3;

                return (
                  <li
                    key={tag}
                    onClick={() => !isDisabled && handleTagToggle(tag)}
                    className={`${styles['project-item']} ${isDisabled ? styles['disabled'] : ''}`}
                    style={{ cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.5 : 1 }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      style={{ marginRight: '8px' }}
                    />
                    {tag}
                  </li>
                );
              })
            ) : (
              <li className={styles['project-item']} style={{ opacity: 0.6, fontStyle: 'italic' }}>
                No tags found
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
