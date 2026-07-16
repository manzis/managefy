import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import styles from '../taskDetail.module.css';

export default function TaskHeader() {
  const { data: session } = useSession();
  const { spaceName, projectId, id } = useParams();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) return;
    
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/tasks/deleteTask/${id}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        router.push(`/dashboard/spaces/${spaceName}/${projectId}?tab=tasks`);
      } else {
        const errorData = await res.json();
        alert(`Failed to delete task: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('An unexpected error occurred while deleting the task.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex items-center justify-between w-full">
      <div className={styles['button-b2']}>
        <div className={styles['frame-b3']}>
          <div className={styles['frame-b4']}>
            <div className={styles['icon-b5']}>
              <div className={styles['four-pointed-star']}></div>
            </div>
            <div className={styles['text-b6']}>
              <span className={styles['text-b7']}>Task</span>
            </div>
          </div>
          <div className={styles['icon-b8']}>
            <div className={styles['arrow-line-down-s']}></div>
          </div>
        </div>
        <div className={styles['line']}></div>
        <div className={styles['frame-b9']}>
          <div className={styles['text-ba']}>
            <span className={styles['text-bb']}>TYUIO6789</span>
          </div>
          <div className={styles['icon-bc']}>
            <div className={styles['files']}></div>
          </div>
        </div>
      </div>

      {session?.user?.role === 'admin' && (
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="ml-auto flex items-center justify-center p-2 rounded hover:bg-red-50 text-red-500 transition-colors"
          title="Delete Task"
        >
          <svg className={`w-5 h-5 ${isDeleting ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
}