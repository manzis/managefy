'use client';
import styles from '../team.module.css';
import { useSelection } from '../../../../../context/selectionContext';

export default function ViewToggle({ viewType, setViewType }) {
  return (
    <div className={styles['frame-17']}>
      {/* List Button */}
      <div
        className={`${styles['button-18']} ${viewType === 'list' ? styles.actionActive : ''}`}
        onClick={() => setViewType('list')}
      >
        <div className={styles['icon-set-19']}>
          <div className={styles['four-leaf-clover']} />
        </div>
        <div className={styles['text-1a']}>
          <span className={styles['text-1b']}>List</span>
        </div>
      </div>

      {/* Grid Button */}
      <div
        className={`${styles['button-1c']} ${viewType === 'grid' ? styles.actionActive : ''}`}
        onClick={() => setViewType('grid')}
      >
        <div className={styles['icon-set-1d']}>
          <div className={styles['four-leaf-clover-1e']} />
        </div>
        <div className={styles['text-1f']}>
          <span className={styles['grid']}>Grid</span>
        </div>
      </div>

      {/*how many selected Button*/}

      <div
        className={styles['button-1c1']}
      >
        <div className={styles['icon-wrapper']}>
          <img src="/icons/close-white.svg" alt="remove" className={styles['close-white']}/>
        </div>
        <div className={styles['text-1f']}>
          <span className={styles['grid-selected']}>20 Selected</span>
        </div>
        <div className={styles['icon-wrapper']}>
          <img src="/icons/delete-white.svg" alt="remove" className={styles['close-white']}/>
        </div>
      </div>

    </div>
  )
}
