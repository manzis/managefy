'use client';

import { useState, useRef } from 'react';
import CreateDialog from '../create/CreateDialog'; // Adjust path if needed
import styles from './defaultpanel.module.css';
import SearchPanel from './Search/search'; // adjust the path as needed
import useDialogStore from '../../store/useDialogStore';
import Notification from './Notification/Notify';
import useClickOutside from './hooks/useClickOutside';



export default function TopNav() {
  const { isDialogOpen, openDialog, closeDialog } = useDialogStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

    const [isNotifOpen, setIsNotifOpen] = useState(false);
  
    const notifRef = useRef(null);
    useClickOutside(notifRef, () => {
      if (isNotifOpen) setIsNotifOpen(false);
    });
  

  return (
    <>
      <div className={styles["frame-1"]}>
        <div className={styles["frame-2"]}>
          <div className={styles["frame-3"]}>

            <div className={styles.search} onClick={() => setIsSearchOpen(true)}>

              <div className={styles["icon-text"]}>
                <div className={styles.icon}>
                  <div className={styles["search-4"]}></div>
                </div>
                <div className={styles.text}>
                  <span className={styles["text-5"]}>Search</span>
                </div>
              </div>
              <div className={styles["text-6"]}>
                <span className={styles["text-7"]}>/</span>
              </div>
            </div>

            {/* New Button to open dialog */}
            <div className={styles.button} onClick={openDialog}>
              <div className={styles["icon-8"]}>
                <svg
                  className={styles.add}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className={styles["text-9"]}>
                <span className={styles["text-a"]}>New</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right-side buttons */}
        <div className={styles.group}>
          <div className={styles["button-b"]}>
            <div className={styles["icon-c"]}>
              <div className={styles.sun}></div>
            </div>
          </div>
          <div className={styles["button-d"]} onClick={() => setIsNotifOpen((prev) => !prev)}>
            <div className={styles["icon-e"]}>
              <div className={styles.bell}></div>
            </div>
          </div>
          <div className={styles["button-f"]}>
            <div className={styles["icon-10"]}>
              <div className={styles.sidebar}></div>
            </div>
          </div>
        </div>
      </div>

  {isNotifOpen && (
  <Notification ref={notifRef} onClose={() => setIsNotifOpen(false)} />
)}
     
     {/* Render dialog if open */}
     {isDialogOpen && <CreateDialog onClose={closeDialog} />}

      {isSearchOpen && <SearchPanel onClose={() => setIsSearchOpen(false)} />}


    </>
  );
}
