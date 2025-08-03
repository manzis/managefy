import styles from '../taskDetail.module.css';
import TaskDescription from'./taskDescription';
import UploadedFiles from './uploadedFiles';
import TaskKeyInfo from './taskKeyInfo';
import TaskHeader from './taskHeader';

export default function TaskComponent() {
  return (
    <div className={styles['frame-af']}>
      <div className={styles['frame-b0']}>
        <div className={styles['frame-b1']}>
<TaskHeader/>

<TaskKeyInfo/>       
        </div>
<TaskDescription/>
      </div>
<UploadedFiles/>


    </div>
  );
}
