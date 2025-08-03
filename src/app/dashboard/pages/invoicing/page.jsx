
import styles from './page.module.css';

export default function DeafultPage() {
  return (

     <div className={styles["frame-outer"]}>
    <div className={styles["frame"]}>

      <div className={styles['button-fff']} >

          <div className={styles.plus}></div>
          <div className={styles['text-10']}>
            <span className={styles['text-14']}>Page : Invoicing</span>
          </div>
        </div>


 <div className={styles['button-f']} >

          <div className={styles.plus}></div>
          <div className={styles['text-10']}>
            <span className={styles['text-11']}>Contact Support</span>
          </div>
        </div>

      <video
        src="/icons/maintenance.mp4"
        autoPlay
        loop
        muted
        className={styles["maintenance-video"]}
      />
       <div className={styles["frame-text"]}>
      <div className={styles["text-maintain"]}> The Page is under Maintenace and is not ready to use</div>
      <div className={styles["subtext"]}>Please try again later</div>
      </div>

       <div className={styles['button-ff']} >

          <div className={styles.plus}></div>
          <div className={styles['text-10']}>
            <span className={styles['text-12']}>Development running by:</span><span className={styles['text-13']}>Manjish Upadhaya</span>
          </div>
        </div>

    </div>
    </div>
  );
}
