import styles from '../taskDetail.module.css';

export default function TaskDescription() {
  return (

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

            )};