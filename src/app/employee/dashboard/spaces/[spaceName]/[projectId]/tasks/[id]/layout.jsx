'use client';

import { useEffect } from 'react';
import Loader from '../../../../../../../../components/loader/loader';
import styles from './taskDetail.module.css';
import TaskInfo from './components/taskinfo';
import SidePanel from './components/sidePanel';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import { useParams } from 'next/navigation';

// ✅ Import the GreetingTask component
import GreetingTask from './components/toast';

export default function TaskDetailsLayout({ children }) {
  const { id } = useParams();
  const { task, loading, error, fetchTask } = useTaskStore();

  useEffect(() => {
    if (id) fetchTask(id);
  }, [id, fetchTask]);

  if (loading) return <Loader />;
  if (error) return <p>Error: {error}</p>;
  if (!loading && !task) return <p>No task Found</p>;

  return (
    <div className={styles['frame-ae']}>
      {/* ✅ Render GreetingTask component */}
      <GreetingTask task={task} />

      <TaskInfo />
      <SidePanel />
      
      {/* Optional: Render the actual page content passed via children */}
      {children}
    </div>
  );
}
