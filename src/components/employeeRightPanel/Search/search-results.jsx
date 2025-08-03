'use client';

import { useRouter } from 'next/navigation';
import styles from './search.module.css';

export default function SearchResults({ results = {}, query, onResultClick, filters = {} }) {
  const router = useRouter();
  const { projects = [], spaces = [], tasks = [] } = results;

  // Use active filters or default to all if none selected
  const activeFilters = Object.values(filters).some(Boolean)
    ? filters
    : { projects: true, tasks: true, spaces: true };

  const isEmpty =
    (!activeFilters.projects || projects.length === 0) &&
    (!activeFilters.spaces || spaces.length === 0) &&
    (!activeFilters.tasks || tasks.length === 0);
  
  return (
    <div className={styles['searchResults']}>
      {query && isEmpty && (
        <div className={styles['no-data']}>
          <span className={styles['not-found']}>No results found</span>
        </div>
      )}

      {/* Projects */}
      {activeFilters.projects && projects.length > 0 && (
        <div className={styles['frame-f']}>
          <div className={styles['icon-text-10']}>
            <div className={styles['folder-notch-11']}></div>
            <div className={styles['text-12']}><span className={styles['text-13']}>Projects</span></div>
          </div>
          <div className={styles['frame-14']}>
            {projects.map((project) => (
              <div
                className={styles['icon-text-15']}
                key={project.id}
                onClick={() => {
                  router.push(`/employee/dashboard/spaces/${project.space_name}/${project.id}`);
                  onResultClick?.();
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className={styles['icon-set']}>
                  <div className={styles['folder-notch-16']}></div>
                </div>
                <div className={styles['text-17']}>
                  <span className={styles['text-18']}>{project.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spaces */}
      {activeFilters.spaces && spaces.length > 0 && (
        <div className={styles['frame-19']}>
          <div className={styles['icon-text-1a']}>
            <div className={styles['folder-notch-1b']}></div>
            <div className={styles['text-1c']}><span className={styles['text-1d']}>Spaces</span></div>
          </div>
          <div className={styles['frame-1e']}>
            {spaces.map((space, index) => (
              <div
                className={styles['icon-text-2f']}
                key={space.id}
                onClick={() => {
                  router.push(`/employee/dashboard/spaces/${space.id}`);
                  onResultClick?.();
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className={index === 0 ? styles['icon'] : styles['icon-22']}>
                  <div className={index === 0 ? styles['stack'] : styles['stack-23']}></div>
                </div>
                <div className={index === 0 ? styles['text-20'] : styles['text-24']}>
                  <span className={index === 0 ? styles['text-pneumotech-space'] : styles['text-pneumotech-space-25']}>
                    {space.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tasks */}
      {activeFilters.tasks && tasks.length > 0 && (
        <div className={styles['frame-26']}>
          <div className={styles['icon-text-27']}>
            <div className={styles['folder-notch-28']}></div>
            <div className={styles['text-29']}><span className={styles['text-task']}>Task</span></div>
          </div>
          <div className={styles['frame-2a']}>
            {tasks.map((task, index) => (
              <div
                className={styles['icon-text-2f']}
                key={task.id}
                onClick={() => {
                  router.push(`/employee/dashboard/spaces/${task.space_name}/${task.project_id}/tasks/${task.id}`);
                  onResultClick?.();
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className={index === 0 ? styles['icon-2c'] : styles['icon-30']}>
                  <div className={index === 0 ? styles['four-pointed-star'] : styles['four-pointed-star-31']}></div>
                </div>
                <div className={index === 0 ? styles['text-2d'] : styles['text-32']}>
                  <span className={index === 0 ? styles['text-2e'] : styles['text-33']}>
                    {task.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
