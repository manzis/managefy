import styles from "../team.module.css";

export default function Pagination() {
  return (
    <div className={styles["pagination"]}>
      <div className={styles["button-96"]}>
        <div className={styles["icon-set-97"]}>
          <div className={styles["arrow-line-left"]}></div>
        </div>
      </div>

      <div className={styles["button-98"]}>
        <div className={styles["text-99"]}>
          <span className={styles["text-9a"]}>1</span>
        </div>
      </div>

      <div className={styles["button-9b"]}>
        <div className={styles["text-9c"]}>
          <span className={styles["text-9d"]}>2</span>
        </div>
      </div>

      <div className={styles["button-9e"]}>
        <div className={styles["text-9f"]}>
          <span className={styles["text-a0"]}>3</span>
        </div>
      </div>

      <div className={styles["button-a1"]}>
        <div className={styles["text-a2"]}>
          <span className={styles["text-a3"]}>4</span>
        </div>
      </div>

      <div className={styles["button-a4"]}>
        <div className={styles["text-a5"]}>
          <span className={styles["text-a6"]}>5</span>
        </div>
      </div>

      <div className={styles["button-a7"]}>
        <div className={styles["icon-set-a8"]}>
          <div className={styles["arrow-line-right"]}></div>
        </div>
      </div>
    </div>
  );
}
