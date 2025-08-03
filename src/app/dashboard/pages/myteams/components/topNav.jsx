'use client';
import styles from '../team.module.css';
import { useSearch } from '../../../../../context/teamSearchContext'; // adjust the path if needed

export default function TopNav({ onAddUserClick }) {

  const { searchQuery, setSearchQuery } = useSearch(); // ✅ Use correct variable names

  return (
    <div className={styles.content}>
      <div className={styles.frame}>
        <div className={styles['frame-1']}>
          <div className={styles['frame-2']}>
            <div className={styles.group}>
              <div className={styles['frame-3']}>
                <div className={styles.button}>
                  <div className={styles['icon-set']}>
                    <div className={styles.add}></div>
                  </div>
                </div>
                <div className={styles['button-4']}>
                  <div className={styles['icon-set-5']}>
                    <div className={styles['funnel-simple']}></div>
                  </div>
                </div>
                <div className={styles['button-6']}>
                  <div className={styles['icon-set-7']}>
                    <div className={styles['arrows-down-up']}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles['frame-8']}>
            <div className={styles.search}>
              <div className={styles['icon-text']}>
                <div className={styles['icon-set-9']}>
                  <div className={styles['search-a']}></div>
                </div>
                <div className={styles.text}>
                  <input
                    type="text"
                    placeholder="Search"
                    className={styles['text-b']}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className={styles['text-c']}>
                <span className={styles['text-d']}>⌘/</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles['frame-e']}>
      <div className={styles['button-f']} onClick={onAddUserClick}>

          <div className={styles.plus}></div>
          <div className={styles['text-10']}>
            <span className={styles['text-11']}>Add User</span>
          </div>
        </div>
        <div className={styles['button-12']}>
          <div className={styles.wrench}></div>
          <div className={styles['text-13']}>
            <span className={styles['text-14']}>Roles</span>
          </div>
        </div>
        <div className={styles['button-15']}>
          <div className={styles['dots-three']}></div>
        </div>
      </div>
    </div>
  );
}
