import { useState, useEffect } from 'react';
import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

export default function TaskTitle() {
  const task = useTaskStore((state) => state.task);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (task?.title) {
      setTitle(task.title); // initialize local title
    }
  }, [task]);

  

  return (
    <div className={styles['frame-be']}>
      <div
        className={styles['development-yeti-studios-social-management-digital-marketing']}
      >{title}</div>
    </div>
  );
}
