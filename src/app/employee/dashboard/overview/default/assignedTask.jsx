'use client';

import { useState, useEffect } from 'react';
import Styles from './page.module.css';
import Link from 'next/link';

export default function AssignedTask() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTasks() {
      try {
        const res = await fetch('/api/tasks/userTask');
        if (!res.ok) throw new Error('Fetch failed: ' + res.status);
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchTasks();
  }, []);

  return (
    <div className={Styles['frame-33']}>
      <div className={Styles['frame-34']}>
        <div className={Styles['frame-35']}>
          <div className={Styles['frame-36']}>
            <div className={Styles['frame-37']}>
              <div className={Styles['icon-text-38']}>
                <div className={Styles['icon-39']}>
                  <div className={Styles['stack-3a']}></div>
                </div>
                <div className={Styles['text-3b']}>
                  <span className={Styles['task-assigned-to-you']}>
                    Task Assigned To You
                  </span>
                </div>
              </div>
              <div className={Styles['frame-3c']}>
                <div className={Styles['frame-3d']}>
                  <div className={Styles['search']}>
                    <div className={Styles['icon-text-3e']}>
                      <div className={Styles['icon-set']}>
                        <div className={Styles['search-3f']}></div>
                      </div>
                      <div className={Styles['text-40']}>
                        <span className={Styles['text-search']}>Search</span>
                      </div>
                    </div>
                    <div className={Styles['text-41']}>
                      <span className={Styles['text-command']}>⌘/</span>
                    </div>
                  </div>
                </div>
                <div className={Styles['frame-42']}>
                  <div className={Styles['group']}>
                    <div className={Styles['frame-43']}>
                      <div className={Styles['button-44']}>
                        <div className={Styles['icon-set-45']}>
                          <div className={Styles['add']}></div>
                        </div>
                      </div>
                      <div className={Styles['button-46']}>
                        <div className={Styles['icon-set-47']}>
                          <div className={Styles['arrows-down-up']}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={Styles['task_container']}>
              {loading ? (
                <p className={Styles['no-tasks']}>Loading tasks…</p>
              ) : tasks.length === 0 ? (
                <p className={Styles['no-tasks']}>No tasks have been assigned to you.</p>
              ) : (
                tasks.map(task => (
                  <Link
                    key={task.id}
                    href={`/employee/dashboard/spaces/${task.spaceName}/${task.projectId}/tasks/${task.id}`}
                    className={Styles['content']}
                  >
                    <div className={Styles['frame-48']}>
                      <div className={Styles['icon-set-49']}>
                        <div className={Styles['clipboard-text']}></div>
                      </div>
                      <div className={Styles['text-4a']}>
                        <span className={Styles['nest-lane-olivette']}>
                          {task.name}
                        </span>
                      </div>
                    </div>
                    <div className={Styles['frame-4b']}>
                      <span className={Styles['status']}>Status</span>
                      <div className={Styles['frame-4c']}>
                        <span className={Styles['in-progress']}>
                          {task.status}
                        </span>
                      </div>
                    </div>
                    <div className={Styles['frame-4d']}>
                      <div className={Styles['button-4f']}>
                        <div className={Styles['calendar-blank']}></div>
                        <div className={Styles['text-50']}>
                          <span className={Styles['span-51']}>
                            {new Date(task.assignedDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
