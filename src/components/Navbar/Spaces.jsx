'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import styles from './Navbar.module.css';
import { useToast } from '../../components/toast/ToastContext'; // ✅ Import useToast

export default function Spaces() {
  const [openSpaces, setOpenSpaces] = useState([]);
  const [spacesList, setSpacesList] = useState([]); // Default to an empty array
  const [projectsCache, setProjectsCache] = useState({}); // Cache for projects by space id
  const [isCreating, setIsCreating] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const { showToast } = useToast(); // ✅ Use the showToast function

  const pathname = usePathname();
  const router = useRouter();

  // Fetch spaces from the API on mount
  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const res = await fetch('/api/spaces');
        if (!res.ok) {
          throw new Error('Failed to fetch spaces');
        }
        const data = await res.json();
        setSpacesList(Array.isArray(data) ? data : []); // Ensure it's an array
      } catch (error) {
        console.error('Error fetching spaces:', error);
        setSpacesList([]); // Fallback to empty array on error
      }
    };

    fetchSpaces();
  }, []);

  // Sanitize space name to use as part of the URL
  const sanitize = (str) =>
    encodeURIComponent(str.trim().toLowerCase().replace(/\s+/g, '-'));

  // Toggle the visibility of the space's projects
  const toggleSpace = async (id, isProjectClick = false) => {
    // Only toggle the space visibility if it's not a project click
    if (!isProjectClick) {
      setOpenSpaces((prev) =>
        prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
      );
    }

    // If projects are not fetched yet, fetch them
    if (!projectsCache[id]) {
      await fetchProjectsForSpace(id);
    }
  };

  // Fetch projects for a specific space
  const fetchProjectsForSpace = async (spaceId) => {
    try {
      const res = await fetch(`/api/projects?spaceId=${spaceId}`); // Pass spaceId as query parameter
      if (!res.ok) {
        throw new Error('Failed to fetch projects');
      }
      const data = await res.json();
      setProjectsCache((prevCache) => ({
        ...prevCache,
        [spaceId]: data, // Store projects for this space in the cache
      }));
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleDelete = async (e, spaceId) => {
    e.stopPropagation(); // prevent toggleSpace from firing
  
    const confirmDelete = window.confirm('Are you sure you want to delete this space?');
    if (!confirmDelete) return; // stop if user cancels
  
    try {
      const response = await fetch(`/api/spaces/deleteSpace/${spaceId}`, {
        method: 'DELETE',
      });
  
      if (!response.ok) throw new Error('Failed to delete space');
  
      // Remove from UI
      setSpacesList(prev => prev.filter(space => space.id !== spaceId));
  
      // ✅ Success log
      showToast('Success', 'Space deleted successfully', 'success'); // ✅ Success Toast
      console.log(`Space with ID ${spaceId} deleted successfully.`);
  
    } catch (error) {
      console.error('Error deleting space:', error);
    }
  };
  
  

  // Handle the creation of a new space
  const handleCreateSpace = async () => {
    if (!newSpaceName.trim()) return; // Don't allow empty space name

    const res = await fetch('/api/spaces', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ label: newSpaceName.trim() }),
    });

    if (res.ok) {
      const newSpace = await res.json();
      setSpacesList((prev) => [...prev, { ...newSpace, projects: [] }]);
      setNewSpaceName('');
      setIsCreating(false);

      showToast('Created', 'Space created successfully', 'success'); // ✅ Success Toast

    } else {
      console.error('Error creating space:', await res.text());
      showToast('Uh Oh, Something went wrong', 'Error creating spaces, Try again', 'error'); // ✅ Success Toast

    }
  };

  return (
    <div className={styles['spaces-container']}>
      <div className={styles['frame-2e']}>
        <div className={styles['text-2f']}>
          <span className={styles.spaces}>Spaces</span>
          <div className={styles['button-30']} onClick={() => setIsCreating(true)}>
            <div className={styles.icon}>
              <div className={styles.add}></div>
            </div>
          </div>
        </div>
      </div>


      <div className={styles['spaces-all']}>



        {/* Render spaces dynamically */}
        {spacesList && spacesList.length > 0 ? (
          spacesList.map((space) => {
            const isOpen = openSpaces.includes(space.id);
            const spacePath = sanitize(space.label);
            const projects = projectsCache[space.id] || []; // Get projects from cache

            return (
              <div key={space.id} className={styles['workspace-nav']}>
                <div className={styles['workspace-menu']}>
                  <div
                    className={styles['workspace-header']}
                    onClick={() => toggleSpace(space.id)}
                  >
                    <div
                      className={clsx(styles['expand-icon'], {
                        [styles.rotated]: isOpen,
                      })}
                    ></div>
                    <div className={styles['workspace-title']}>
                      <div className={styles[space.iconClass || 'workspace-icon']}></div>
                      <div className={styles['labels']}>{space.label}</div>
                      <button
                        className={styles['delete-button']}
                        onClick={(e) => handleDelete(e, space.id)}
                      >
                        <img src="/icons/delete-gray.svg" className={styles[space.iconClass || 'delete-icon']} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Render projects list */}
                <section
                  className={clsx(styles['projects-section'], { [styles.open]: isOpen })}
                >
                  <div className={styles['section-title']}>Projects</div>
                  <div className={styles['project-list']}>
                    {projects.length > 0 ? (
                      projects.map((project) => {
                        const fullPath = `/dashboard/spaces/${spacePath}/${project.id}`;

                        const isActive = pathname === fullPath;

                        return (
                          <div
                          key={project.id}
                          // Use project.id as key
                            className={clsx(styles['project-item'], {
                              [styles.btnactive]: isActive,
                            })}
                            onClick={() => router.push(fullPath)}
                          >
                            <div
                              className={clsx(styles.rectangle, {
                                [styles.rectangleActive]: isActive,
                              })}
                            ></div>
                            <div className={styles[project.iconClass]}>
                              <svg
                                width="18"
                                height="14"
                                viewBox="0 0 18 14"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M15.875 2.625H9.20859L7.04141 1C6.82472 0.838324 6.56176 0.750671 6.29141 0.75H2.125C1.79348 0.75 1.47554 0.881696 1.24112 1.11612C1.0067 1.35054 0.875 1.66848 0.875 2V12.625C0.875 12.9565 1.0067 13.2745 1.24112 13.5089C1.47554 13.7433 1.79348 13.875 2.125 13.875H15.875C16.2065 13.875 16.5245 13.7433 16.7589 13.5089C16.9933 13.2745 17.125 12.9565 17.125 12.625V3.875C17.125 3.54348 16.9933 3.22554 16.7589 2.99112C16.5245 2.7567 16.2065 2.625 15.875 2.625ZM2.125 2H6.29141L7.95859 3.25L6.29141 4.5H2.125V2ZM15.875 12.625H2.125V5.75H6.29141C6.56176 5.74933 6.82472 5.66168 7.04141 5.5L9.20859 3.875H15.875V12.625Z"
                                  fill="#1C1C1C"
                                />
                              </svg>
                            </div>

                            <span className={styles['project-name']}>
                              <span className={styles['marquee-wrapper']}>
                                <span className={styles['marquee-text']}>
                                  {project.name}&nbsp;&nbsp;
                                </span>
                                <span className={styles['marquee-text']}>
                                  {project.name}&nbsp;&nbsp;
                                </span>
                              </span>
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className={styles['no-projects']}>No projects available</div>
                    )}
                  </div>
                </section>
              </div>
            );
          })
        ) : (
          <div className={styles['no-spaces']}>No spaces available</div>
        )}

        {/* Create space input */}
        {isCreating && (
          <div className={styles['workspace-nav']}>
            <div className={styles['workspace-menu']}>
              <div className={styles['workspace-header']}>
                <div className={styles['expand-icon']}></div>
                <div className={styles['workspace-title']}>
                  <div className={styles['workspace-icon']}></div>
                  <input
                    type="text"
                    autoFocus
                    className={styles['labels']}
                    placeholder="New space name"
                    value={newSpaceName}
                    onChange={(e) => setNewSpaceName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateSpace();
                      } else if (e.key === 'Escape') {
                        setNewSpaceName('');
                        setIsCreating(false);
                      }
                    }}
                    onBlur={() => {
                      setNewSpaceName('');
                      setIsCreating(false);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
