'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './defaultpanel.module.css';

export default function BreadCrumb({ toggleNavbar }) {
  const pathname = usePathname();
  const router = useRouter();
  const segments = pathname.split('/').filter(Boolean);

  const [taskTitle, setTaskTitle] = useState(null);

  // Detect if the last segment is likely a task ID and fetch its title
  useEffect(() => {
    const maybeId = segments[segments.length - 1];
    const isTaskPath = segments.includes('tasks');
    const isProjectPath = segments.includes('spaces') && !isNaN(maybeId); // e.g. /dashboard/spaces/slug/53
  
    if (isTaskPath && maybeId) {
      fetch(`/api/tasks/${maybeId}`)
        .then(res => res.json())
        .then(data => {
          if (data?.title) {
            setTaskTitle(data.title);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch task title", err);
        });
    }
  
    if (isProjectPath && maybeId) {
      fetch(`/api/projects/projectDetails/${maybeId}`)
        .then(res => res.json())
        .then(data => {
          if (data?.name) {
            setTaskTitle(data.name); // Reusing the same state
          }
        })
        .catch((err) => {
          console.error("Failed to fetch project name", err);
        });
    }
  }, [pathname]);
  

  const visibleSegments = segments.slice(2);
  const pathLinks = visibleSegments.map((_, index) => '/' + segments.slice(0, index + 2).join('/'));

  function capitalize(str) {
    return str.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  return (
    <div className={styles["icon-breadcrumb"]}>
      <div className={styles["group-12"]}>
        {/* Toggle Sidebar Button */}
        <div
          className={styles["button-13"]}
          onClick={toggleNavbar}
          style={{ cursor: 'pointer' }}
        >

          <div className={styles["icon-14"]}>
            <div className={styles["sidebar-15"]}></div>
          </div>
        </div>
        <div className={styles["button-16"]}>
          <div className={styles["icon-17"]}>
            <div className={styles.star}></div>
          </div>
        </div>
      </div>

      {/* Breadcrumb path rendering */}
      <div className={styles.breadcrumb}>
        {visibleSegments.map((segment, index) => {
          const isLast = index === visibleSegments.length - 1;
          const label = isLast && taskTitle
            ? taskTitle
            : capitalize(decodeURIComponent(segment));

          return (
            <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
              {index !== 0 && (
                <div className={styles["text-1a"]}>
                  <span className={styles["text-slash"]}>/</span>
                </div>
              )}
              <div
                className={styles["button-1b"]}
                onClick={() => router.push(pathLinks[index])}
                style={{ cursor: isLast ? 'default' : 'pointer' }}
              >
                <div className={styles["text-1c"]}>
                  <span
                    className={styles["text-overview"]}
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
