'use client';
import styles from './Navbar2.module.css';

export default function Navbar2() {
  return (
    
    <>
    <div className={styles['Navbar2']}>
    <div className={styles['main-container']}>
      <div className={styles.frame}>
        <div className={styles['frame-1']}>
          <div className={styles['frame-2']}>
            <div className={styles['snow-ui-logo']}>
              <div className={styles['frame-3']}></div>
            </div>
          </div>
          <div className={styles['frame-4']}>
            <div className={styles['frame-5']}>
              <div className={styles.content}>
                <div className={styles.line}></div>
                <div className={styles.icon}>
                  <div className={styles['chart-pie-slice']}></div>
                </div>
              </div>
              <span className={styles.default}>Default</span>
            </div>
            <div className={styles['frame-6']}>
              <div className={styles['content-7']}>
                <div className={styles['icon-8']}>
                  <div className={styles['chat-centered-dots']}></div>
                </div>
              </div>
              <span className={styles.chat}>Chat</span>
            </div>
            <div className={styles['frame-9']}>
              <div className={styles['content-a']}>
                <div className={styles['icon-b']}>
                  <div className={styles['folder-notch']}></div>
                </div>
              </div>
              <span className={styles.project}>Project</span>
            </div>
            <div className={styles['frame-c']}>
              <div className={styles['content-d']}>
                <div className={styles.users}></div>
              </div>
              <span className={styles.teams}>Teams</span>
            </div>
            <div className={styles['frame-e']}>
              <div className={styles['content-f']}>
                <div className={styles['file-text']}></div>
              </div>
              <span className={styles.invoice}>Invoice</span>
            </div>
          </div>
        </div>
        <div className={styles['line-12']}></div>
        <div className={styles['frame-13']}>
          <div className={styles['frame-14']}>
            <div className={styles['content-15']}>
              <div className={styles['icon-16']}>
                <div className={styles.stack}></div>
              </div>
            </div>
            <span className={styles.spaces}>Spaces</span>
          </div>
          <div className={styles['frame-17']}>
            <div className={styles['content-18']}>
              <div className={styles['icon-19']}>
                <div className={styles['squares-four']}></div>
              </div>
            </div>
            <span className={styles.favorites}>Favorites</span>
          </div>
          <div className={styles['frame-1a']}>
            <div className={styles['content-1b']}>
              <div className={styles['icon-1c']}>
                <div className={styles['dots-three-outline']}></div>
              </div>
            </div>
            <span className={styles.others}>Others</span>
          </div>
        </div>
      </div>
      <div className={styles['bye-wind']}>
        <div className={styles['icon-1d']}>
          <div className={styles['avatar-bye-wind']}>
            <div className={styles['frame-1e']}></div>
          </div>
        </div>
      </div>
      </div>
      </div>
    </>
  );
}
