'use client';
import styles from './pages.module.css';

const activityData = [
  {
    type: 'comment',
    user: 'Manjish Upadhaya',
    time: 'Apr 26 2024 at 9:26 PM',
    message:
      'I had looked through your design but you need to improve a little bit on UI UX and Development',
  },
  {
    type: 'update',
    time: 'Apr 26 2024 at 9:26 PM',
    message: 'You changed the project progress to Complete and update it',
  },
  {
    type: 'comment',
    user: 'Manjish Upadhaya',
    time: 'Apr 26 2024 at 9:26 PM',
    message:
      'Revisiting to say, the improvements are going well. Just a few more touches.',
  },
];

export default function Activity() {
  return (
    <div className={styles['activity']}>
      <div className={styles['frame-2ca']}>
        {activityData.map((item, index) => {
          if (item.type === 'comment') {
            return (
              <div className={styles['frame-2cb']} key={index}>
                <div className={styles['frame-2cc']}>
                  <div className={styles['content-2cd']}>
                    <div className={styles['icon-text-2ce']}>
                      <div className={styles['frame-2cf']}>
                        <div className={styles['icon-set-2d0']}>
                          <div className={styles['female-2d1']}></div>
                        </div>
                        <div className={styles['text-2d2']}>
                          <span className={styles['text-2d3']}>{item.user}</span>
                        </div>
                      </div>
                      <span className={styles['text-2d4']}>{item.time}</span>
                    </div>
                  </div>
                  <div className={styles['frame-2d5']}>
                    <span className={styles['text-2d6']}>{item.message}</span>
                  </div>
                </div>
                <div className={styles['frame-2d7']}>
                  <div className={styles['frame-2d8']}>
                    <div className={styles['button-2d9']}>
                      <div className={styles['frame-2da']}>
                        <div className={styles['vector-2db']}></div>
                      </div>
                    </div>
                  </div>
                  <div className={styles['button-2dc']}>
                    <div className={styles['smiley-sticker-2dd']}></div>
                  </div>
                </div>
              </div>
            );
          } else if (item.type === 'update') {
            return (
              <div className={styles['frame-2de']} key={index}>
                <div className={styles['frame-2df']}>
                  <div className={styles['frame-2e0']}>
                    <div className={styles['frame-2e1']}>
                      <div className={styles['ellipse-2e2']}></div>
                    </div>
                    <span className={styles['update-progress']}>
                      {item.message}
                    </span>
                  </div>
                </div>
                <span className={styles['timestamp']}>{item.time}</span>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
}
