'use client';

import { useEffect } from 'react';
import Loader from '../../../../../../../components/loader/loader';
import styles from './taskDetail.module.css';
import TaskInfo from './components/taskinfo';
import SidePanel from './components/sidePanel';
import useTaskStore from '../../../../../../../store/useTaskStore';
import { useParams } from 'next/navigation';

export default function TaskDetailsLayout({ children }) {
  const { id } = useParams();
  const { task, loading, error, fetchTask } = useTaskStore();

  useEffect(() => {
    if (id) {
      fetchTask(id);
      fetch(`/api/notifications/markTaskRead?taskId=${id}`, { method: 'PATCH' }).catch(console.error);
    }
  }, [id, fetchTask]);

  if (loading) return <Loader />;
  if (error) return <p>Error: {error}</p>;
  if (!loading && !task) return <p>No task Found</p>;
  

  return (
    <div className={styles["frame-ae"]}>
      <TaskInfo />
      <SidePanel  />
    </div>
  );
}
