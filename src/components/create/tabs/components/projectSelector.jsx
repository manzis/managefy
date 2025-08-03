'use client';
import { useState, useEffect, useRef } from 'react';
import styles from '../../create.module.css';

export default function ProjectSelector({ selectedProject, onSelect }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [projects, setProjects] = useState([]);
  const dropdownRef = useRef(null);

  // Fetch the list of projects from the API
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/projects');
        const data = await response.json();
        setProjects(data); // Set the list of projects in the state
        
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      }
    };
    fetchProjects();
  }, []);

  
  const handleSelect = (project) => {
    onSelect(project);
    setShowDropdown(false);
    setSearchQuery(''); // reset search after selection
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setSearchQuery(''); // clear search when closing dropdown
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered project list
  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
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
            {selectedProject ? selectedProject.name : 'Select Project'}
          </span>
        </div>
        <div className={styles['icon-set']}>
          <div className={styles['arrow-line-down']}></div>
        </div>
      </div>

      {showDropdown && (
        <div className={styles['project-dropdown']}>
          {/* Search Input */}
          <div className={styles['search-div']}>
            <input
              type="text"
              placeholder="Search projects..."
              className={styles['project-search-input']}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filtered List */}
          <ul className={styles['project-list']}>
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <li
                  key={project.id}
                  onClick={() => handleSelect(project)}
                  className={styles['project-item']}
                >
                  {project.name}
                </li>
              ))
            ) : (
              <li className={styles['project-item-disabled']}>No projects found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
