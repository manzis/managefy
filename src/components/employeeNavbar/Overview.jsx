'use client';

import { usePathname, useRouter } from 'next/navigation';
import clsx from 'classnames';
import styles from './Navbar.module.css';

export default function Overview() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className={styles["frame-f"]}>
      <div className={styles["text-10"]}>
        <span className={styles["text-dashboards"]}>Dashboards</span>
      </div>

      {/* Default Dashboard Button */}
      <div
        className={clsx(styles["content-11"], {
          [styles.btnactive]: pathname === '/employee/dashboard/overview/default',
        })}
        onClick={() => router.push("/employee/dashboard/overview/default")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname === '/employee/dashboard/overview/default',
          })}
        ></div>

        <div className={styles["icon-text-14"]}>
          <div className={styles["icon-set-15"]}>
            <div className={styles["chart-pie-slice"]}></div>
          </div>
          <div className={styles["text-16"]}>
            <span className={styles["text-default"]}>Default</span>
          </div>
        </div>
      </div>

      {/* Projects Overview Button */}
      <div
        className={clsx(styles["content-17"], {
          [styles.btnactive]: pathname.startsWith('/employee/dashboard/overview/projects'),
        })}
        onClick={() => router.push("/employee/dashboard/overview/projects")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname.startsWith('/employee/dashboard/overview/projects'),
          })}
        ></div>
        <div className={styles["icon-text-18"]}>
          <div className={styles["icon-set-19"]}>
            <div className={styles["folder-notch"]}></div>
          </div>
          <div className={styles["text-1a"]}>
            <span className={styles["text-projects-1b"]}>Projects</span>
          </div>
        </div>
      </div>
    </div>
  );
}
