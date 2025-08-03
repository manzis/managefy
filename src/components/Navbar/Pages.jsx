'use client';

import { usePathname, useRouter } from 'next/navigation';
import clsx from 'classnames';
import styles from './Navbar.module.css';

export default function Pages() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className={styles["frame-1c"]}>
      <div className={styles["text-1d"]}>
        <span className={styles["text-pages"]}>Pages</span>
      </div>

      {/* My Teams */}
      <div
        className={clsx(styles["content-1e"], {
          [styles.active]: pathname === "/dashboard/pages/myteams",
          [styles.btnactive]: pathname === "/dashboard/pages/myteams",
        })}
        onClick={() => router.push("/dashboard/pages/myteams")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname === "/dashboard/pages/myteams",
          })}
        ></div>
        <div className={styles["icon-text-1f"]}>
          <div className={styles["icon-set-20"]}>
            <div className={styles["identification-card"]}></div>
          </div>
          <div className={styles["text-21"]}>
            <span className={styles["my-teams"]}>My Teams</span>
          </div>
        </div>
      </div>

      {/* Clients */}
      <div
        className={clsx(styles["content-22"], {
          [styles.active]: pathname === "/dashboard/pages/clients",
          [styles.btnactive]: pathname === "/dashboard/pages/clients",
        })}
        onClick={() => router.push("/dashboard/pages/clients")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname === "/dashboard/pages/clients",
          })}
        ></div>
        <div className={styles["icon-text-23"]}>
          <div className={styles["icon-set-24"]}>
            <div className={styles["users-three"]}></div>
          </div>
          <div className={styles["text-25"]}>
            <span className={styles.clients}>Clients</span>
          </div>
        </div>
      </div>

      {/* Invoicing */}
      <div
        className={clsx(styles["content-26"], {
          [styles.active]: pathname === "/dashboard/pages/invoicing",
          [styles.btnactive]: pathname === "/dashboard/pages/invoicing",
        })}
        onClick={() => router.push("/dashboard/pages/invoicing")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname === "/dashboard/pages/invoicing",
          })}
        ></div>
        <div className={styles["icon-text-27"]}>
          <div className={styles["icon-set-28"]}>
            <div className={styles.notebook}></div>
          </div>
          <div className={styles["text-29"]}>
            <span className={styles.invoicing}>Invoicing</span>
          </div>
        </div>
      </div>

      {/* Chat */}
      <div
        className={clsx(styles["content-2a"], {
          [styles.active]: pathname === "/dashboard/pages/chat",
          [styles.btnactive]: pathname === "/dashboard/pages/chat",
        })}
        onClick={() => router.push("/dashboard/pages/chat")}
      >
        <div
          className={clsx(styles.rectangle, {
            [styles.rectangleActive]: pathname === "/dashboard/pages/chat",
          })}
        ></div>
        <div className={styles["icon-text-2b"]}>
          <div className={styles["icon-set-2c"]}>
            <div className={styles["chats-teardrop"]}></div>
          </div>
          <div className={styles["text-2d"]}>
            <span className={styles.chat}>Chat</span>
          </div>
        </div>
      </div>
    </div>
  );
}
