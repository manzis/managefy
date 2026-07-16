// components/loader/loader.js
import styles from './loader.module.css';

const Loader = () => {
  return (
    <div className={styles.loaderContainer}>
     <div className={styles["spinner"]}>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
  <div></div>
</div>
      </div>
  
  );
};

export default Loader;



