'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './defaultpanel.module.css';

export default function BreadCrumb({ toggleNavbar }) {
  const pathname = usePathname();
  const router = useRouter();

  // Break down path into segments
  const rawSegments = pathname.split('/').filter(Boolean);
  const segments = rawSegments.slice(1); // Skip the first path segment

  const [projectName, setProjectName] = useState(null);
  const [taskTitle, setTaskTitle] = useState(null);
  const [loadingProject, setLoadingProject] = useState(false);
  const [loadingTask, setLoadingTask] = useState(false);

  const spacesIndex = rawSegments.findIndex(seg => seg === 'spaces');
  const tasksIndex = rawSegments.findIndex(seg => seg === 'tasks');

  const projectIdIndex = spacesIndex !== -1 ? spacesIndex + 2 : -1;
  const taskIdIndex = tasksIndex !== -1 ? tasksIndex + 1 : -1;

  const projectId = projectIdIndex !== -1 ? rawSegments[projectIdIndex] : null;
  const taskId = taskIdIndex !== -1 ? rawSegments[taskIdIndex] : null;

  useEffect(() => {
    if (projectId && !isNaN(projectId)) {
      setLoadingProject(true);
      fetch(`/api/projects/projectDetails/${projectId}`)
        .then(res => res.json())
        .then(data => {
          if (data?.name) setProjectName(data.name);
        })
        .catch(console.error)
        .finally(() => setLoadingProject(false));
    }

    if (taskId && !isNaN(taskId)) {
      setLoadingTask(true);
      fetch(`/api/tasks/fetchTaskName/${taskId}`)
        .then(res => res.json())
        .then(data => {
          if (data?.title) setTaskTitle(data.title);
        })
        .catch(console.error)
        .finally(() => setLoadingTask(false));
    }
  }, [pathname]);

  // Create paths for each segment
  const pathLinks = segments.map((_, index) => {
    return '/' + rawSegments.slice(0, index + 2).join('/');
  });

  
  const capitalize = str =>
    str.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div className={styles['icon-breadcrumb']}>
      <div className={styles['group-12']}>
        <div className={styles['button-13']} onClick={toggleNavbar} style={{ cursor: 'pointer' }}>
          <div className={styles['icon-14']}><div className={styles['sidebar-15']}></div></div>
        </div>
        <div className={styles['button-16']}>
          <div className={styles['icon-17']}><div className={styles.star}></div></div>
        </div>
      </div>

      <div className={styles.breadcrumb}>
        {segments.map((segment, index) => {
          const rawIndex = index + 1; // Adjusted for skipped first segment
          const isLast = index === segments.length - 1;

          // Skip if dynamic values haven't loaded yet
          if (rawIndex === projectIdIndex && !projectName && loadingProject) return null;
          if (rawIndex === taskIdIndex && !taskTitle && loadingTask) return null;

          let label = capitalize(decodeURIComponent(segment));

          if (rawIndex === projectIdIndex && projectName) label = projectName;
          if (rawIndex === taskIdIndex && taskTitle) label = taskTitle;

          return (
            <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
              {index !== 0 && (
                <div className={styles['text-1a']}>
                  <span className={styles['text-slash']}>/</span>
                </div>
              )}
              <div
                className={styles['button-1b']}
                onClick={() => {
                  if (!isLast) router.push(pathLinks[index]);
                }}
                style={{ cursor: isLast ? 'default' : 'pointer' }}
              >
                <div className={styles['text-1c']}>
                  <span
                    className={styles['text-overview']}
                    style={{
                      color: isLast ? '#000' : 'rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    {label}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
