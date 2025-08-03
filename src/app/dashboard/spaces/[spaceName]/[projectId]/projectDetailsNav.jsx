'use client';

import styles from './projectdetails.module.css';
import useDialogStore from '../../../../../store/useDialogStore';

export default function ProjectDetailsNav({ activeTab, onTabChange }) {
  const { openDialog } = useDialogStore();

  return (
    <div className={styles["frame-1e"]}>
      <div className={styles["dashboard-top-tab"]}>
        <div className={styles["group-1f"]}>
          <div
            className={`${styles["tap"]} ${activeTab === "overview" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("overview")}
          >
            <div className={styles["text-21"]}>
              <span className={styles["overview"]}>Overview</span>
            </div>
          </div>

          <div
            className={`${styles["tap-22"]} ${activeTab === "tasks" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("tasks")}
          >
            <div className={styles["text-23"]}>
              <span className={styles["text-targets"]}>Tasks</span>
            </div>
          </div>

          <div
            className={`${styles["tap-26"]} ${activeTab === "users" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("users")}
          >
            <div className={styles["text-27"]}>
              <span className={styles["text-users"]}>Users</span>
            </div>
          </div>

          <div
            className={`${styles["tap-28"]} ${activeTab === "files" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("files")}
          >
            <div className={styles["text-29"]}>
              <span className={styles["text-files"]}>Files</span>
            </div>
          </div>

          <div
            className={`${styles["tap-2a"]} ${activeTab === "activity" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("activity")}
          >
            <div className={styles["text-2b"]}>
              <span className={styles["text-activity"]}>Activity</span>
            </div>
          </div>

          <div
            className={`${styles["tap-2c"]} ${activeTab === "settings" ? styles["active-tab"] : ""}`}
            onClick={() => onTabChange("settings")}
          >
            <div className={styles["text-2d"]}>
              <span className={styles["text-settings"]}>Settings</span>
            </div>
          </div>
        </div>

        {/* Buttons - unchanged */}
        <div className={styles["group-2e"]}>
          <div className={styles["button-2f"]} onClick={openDialog}>
            <div className={styles["icon-30"]}>
              <div className={styles["add-31"]}></div>
            </div>
            <div className={styles["text-32"]}>
              <span className={styles["text-create-new"]}>Add task</span>
            </div>
          </div>
          <div className={styles["button-33"]}>
            <div className={styles["text-34"]}>
              <span className={styles["text-add-target"]}>Add Target</span>
            </div>
          </div>
          <div className={styles["button-35"]}>
            <div className={styles["icon-36"]}>
              <div className={styles["three-dots"]}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
