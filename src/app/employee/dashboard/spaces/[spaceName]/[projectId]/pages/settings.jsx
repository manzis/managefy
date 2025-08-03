'use client';
import styles from './pages.module.css';

export default function SettingsPanel({ projectDetails }) {

  const {
    name,
    description,
    image_path,
    chartData = []
  } = projectDetails || {};

  return (
    <div className={styles.settings}>
      <div className={styles['frame-191']}>
        <div className={styles['frame-192']}>

          <div className={styles.input}>
            <div className={styles['frame-193']}>
              <div className={styles['upload-simple']}></div>
            </div>
            <div className={styles['frame-194']}>
              <div className={styles['text-195']}>
                <span className={styles['text-shankharnagar-khanepani']}>
                  {name || 'Organization Name'}
                </span>
              </div>
              <div className={styles['text-196']}>
                <span className={styles['text-uploar-the-picture-to-change-the-profile']}>
                  Upload the picture to change the profile
                </span>
              </div>
            </div>
          </div>

          <div className={styles['frame-197']}>
            <span className={styles['more-settings']}>More Settings</span>

            <div className={styles['input-198']}>
              <div className={styles['text-199']}>
                <span className={styles['text-project-name']}>Project Name</span>
              </div>
              <div className={styles['text-19a']}>
                <span className={styles['text-text']}>{name|| 'N/A'}</span>
              </div>
            </div>

            <div className={styles['input-19b']}>
              <div className={styles['text-19c']}>
                <span className={styles['text-project-description']}>Project Description</span>
              </div>
              <div className={styles['text-19d']}>
                <span className={styles['text-text-19e']}>{description || 'N/A'}</span>
              </div>
            </div>

            <div className={styles['input-19f']}>
              <div className={styles['text-1a0']}>
                <span className={styles['text-associated-with-client']}>Associated with Client</span>
              </div>
              <div className={styles['text-1a1']}>
                <span className={styles['text-text-1a2']}>{'N/A'}</span>
              </div>
            </div>

            <div className={styles['input-1a3']}>
              <div className={styles['text-1a4']}>
                <span className={styles['text-due-date']}>Due date</span>
              </div>
              <div className={styles['text-1a5']}>
                <span className={styles['text-text-1a6']}>
                  {'N/A'}
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
