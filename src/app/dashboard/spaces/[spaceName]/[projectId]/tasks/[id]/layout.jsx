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
    <div className="flex flex-col lg:flex-row w-full min-h-[calc(100vh-100px)] lg:h-[calc(100vh-100px)] gap-4 lg:gap-6 overflow-y-auto lg:overflow-hidden p-2 md:p-4">
      {/* Left side: Task Info */}
      <div className="flex-1 min-w-0 lg:overflow-y-auto rounded-xl">
        <TaskInfo />
      </div>
      
      {/* Right side: Activity/Drive/Links */}
      <div className="w-full lg:w-[420px] shrink-0 lg:overflow-y-auto rounded-xl bg-gray-50/50 flex flex-col">
        <SidePanel />
      </div>
    </div>
  );
}
