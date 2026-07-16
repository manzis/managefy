'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';

export default function ClientSelector({ selectedClient, onSelect, onAddClientClick }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [clients, setClients] = useState([]);
  const dropdownRef = useRef(null);

  // Fetch the list of clients from the API
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch('/api/clients');
        if (response.ok) {
          const data = await response.json();
          setClients(data);
        }
      } catch (error) {
        console.error('Failed to fetch clients:', error);
      }
    };
    fetchClients();
  }, []);

  const handleSelect = (client) => {
    onSelect(client);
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

  // Filtered client list
  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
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
            {selectedClient ? selectedClient.name : 'Select Client (Optional)'}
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
              placeholder="Search clients..."
              className={styles['project-search-input']}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <ul className={styles['project-list']}>
            {/* Option to clear selection */}
            <li
              onClick={() => handleSelect(null)}
              className={styles['project-item']}
            >
              <span className="text-gray-400 italic">No Client (Clear Selection)</span>
            </li>
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <li
                  key={client.id}
                  onClick={() => handleSelect(client)}
                  className={styles['project-item']}
                >
                  {client.name}
                </li>
              ))
            ) : (
              <li className={styles['project-item-disabled']}>No clients found</li>
            )}
            
            {/* Add Client Button inside dropdown */}
            <li className="p-2 border-t border-gray-100 mt-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddClientClick();
                  setShowDropdown(false);
                }}
                className="w-full flex items-center justify-center py-2 bg-gray-50 text-[13px] font-medium text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
              >
                + Add Client
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
