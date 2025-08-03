import { useState, useEffect } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

export default function TaskTitle() {
  const task = useTaskStore((state) => state.task);
  const setTask = useTaskStore((state) => state.setTask); // optional if you want to update local store
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (task?.title) {
      setTitle(task.title); // initialize local title
    }
  }, [task]);

  const handleChange = (e) => {
    setTitle(e.target.value);
  };

  const handleBlur = async () => {
    if (!task || title === task.title) return;
  
    try {
      const response = await fetch(`/api/tasks/titleUpdate/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title }),
      });
  
      if (!response.ok) throw new Error('Failed to update task title');
  
      // ✅ Re-fetch the latest task data from backend
      const { fetchTask } = useTaskStore.getState(); // ✅ use zustand method outside hook
      await fetchTask(task.id); // fetch full updated task including timestamp, etc.
    } catch (err) {
      console.error('Failed to update title:', err);
    }
  };
  

  return (
    <div className={styles['frame-be']}>
      <input
        type='text'
        value={title}
        onChange={handleChange}
        onBlur={handleBlur}
        className={styles['development-yeti-studios-social-management-digital-marketing']}
      />
    </div>
  );
}
