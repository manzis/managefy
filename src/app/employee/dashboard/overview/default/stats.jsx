import Styles from './page.module.css';
import { useEffect, useState } from 'react';

export default function Stats() {

    const [stats, setStats] = useState({
    totalAssigned: 0,
    totalApproved: 0,
    totalCompleted: 0,
    performanceScore: 0
  });

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch('/api/users/stats');
      if (res.ok) setStats(await res.json());
    }
    fetchStats();
  }, []);

  return (

<div className={Styles['frame-17']}>
                  <div className={Styles['frame-18']}>
                    <div className={Styles['icon-text-19']}>
                      <div className={Styles['icon']}>
                        <div className={Styles['stack']}></div>
                      </div>
                      <div className={Styles['text-1a']}>
                        <span className={Styles['text-1b']}>Overall Stats</span>
                      </div>
                    </div>
                  </div>
                  <div className={Styles['frame-1c']}>
                    <div className={Styles['frame-1d']}>
                      <div className={Styles['frame-1e']}>
                        <div className={Styles['frame-1f']}>
                          <div className={Styles['folder']}></div>
                          <span className={Styles['total-task-assigned']}>
                            Total Task Assigned
                          </span>
                        </div>
                        <div className={Styles['frame-20']}>
                          <div className={Styles['frame-21']}>
                            <span className={Styles['text-a']}>{stats.totalAssigned}</span>
                          </div>
                        </div>
                      </div>
                      <div className={Styles['frame-22']}>
                        <div className={Styles['frame-23']}>
                          <div className={Styles['folder-24']}></div>
                          <span className={Styles['total-task-approved']}>
                            Total Task Approved
                          </span>
                        </div>
                        <div className={Styles['frame-25']}>
                          <div className={Styles['frame-26']}>
                            <span className={Styles['text-c']}>{stats.totalApproved}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={Styles['frame-27']}>
                      <div className={Styles['frame-28']}>
                        <div className={Styles['frame-29']}>
                          <div className={Styles['folder-2a']}></div>
                          <span className={Styles['total-task-completed']}>
                            Total Task Completed
                          </span>
                        </div>
                        <div className={Styles['frame-2b']}>
                          <div className={Styles['frame-2c']}>
                            <span className={Styles['text-20']}>{stats.totalCompleted}</span>
                          </div>
                        </div>
                      </div>
                      <div className={Styles['frame-2d']}>
                        <div className={Styles['frame-2e']}>
                          <div className={Styles['folder-2f']}></div>
                          <span className={Styles['performance-score']}>
                            Performance Score
                          </span>
                        </div>
                        <div className={Styles['frame-30']}>
                          <div className={Styles['frame-31']}>
                            <span className={Styles['text-20-32']}>{stats.performanceScore}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

  )};
