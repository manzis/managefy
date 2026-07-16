'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import clsx from 'classnames';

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
    <div className="flex items-center gap-1.5 overflow-hidden">
      {/* Home Icon */}
      <div 
        className="flex cursor-pointer items-center justify-center rounded-[6px] p-1 text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
        onClick={() => router.push('/dashboard/overview')}
      >
        <svg className="h-[14px] w-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </div>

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
          <div key={index} className="flex items-center gap-1.5 min-w-0 shrink">
            <span className="text-[14px] font-[400] text-[#1c1c1c]/30 shrink-0">/</span>
            
            <div
              className={clsx(
                "cursor-pointer rounded-[6px] px-1.5 py-1 text-[14px] transition-colors hover:bg-[#f4f4f4] truncate",
                isLast ? "font-[500] text-[#1c1c1c]" : "font-[400] text-[#1c1c1c]/60 hover:text-[#1c1c1c]"
              )}
              onClick={() => {
                if (!isLast) router.push(pathLinks[index]);
              }}
              title={label}
            >
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
