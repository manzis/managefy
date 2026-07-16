'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import styles from './myTasks.module.css';
import ListView from './components/ListView';
import CardView from './components/CardView';
import TimelineView from './components/TimelineView';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function MyTasksPage() {
  const [activeView, setActiveView] = useState('list'); // 'list', 'card', 'timeline'
  const { data: tasks, error, isLoading } = useSWR('/api/tasks/myTasks', fetcher);

  if (error) return <div className="p-8 text-red-500">Failed to load tasks.</div>;
  if (isLoading) return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-black border-t-transparent"></div>
    </div>
  );

  return (
    <div className={styles['page-container']}>
      {/* Header section */}
      <div className={styles['header']}>
        <div className={styles['header-title']}>
          <h1 className="text-2xl font-semibold text-gray-900">My Tasks</h1>
          <p className="text-sm text-gray-500">Manage all your assigned tasks across projects</p>
        </div>

        {/* View Toggles */}
        <div className={styles['view-toggles']}>
          <button 
            onClick={() => setActiveView('list')}
            className={`${styles['toggle-btn']} ${activeView === 'list' ? styles['active'] : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            List
          </button>
          <button 
            onClick={() => setActiveView('card')}
            className={`${styles['toggle-btn']} ${activeView === 'card' ? styles['active'] : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Cards
          </button>
          <button 
            onClick={() => setActiveView('timeline')}
            className={`${styles['toggle-btn']} ${activeView === 'timeline' ? styles['active'] : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Timeline
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className={styles['content-area']}>
        {activeView === 'list' && <ListView tasks={tasks || []} />}
        {activeView === 'card' && <CardView tasks={tasks || []} />}
        {activeView === 'timeline' && <TimelineView tasks={tasks || []} />}
      </div>
    </div>
  );
}
