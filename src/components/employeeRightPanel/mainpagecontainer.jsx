// components/RightPanel/MainPageContainer.jsx
import styles from './defaultpanel.module.css';

export default function MainPageContainer({ children }) {
  return (
    <div className={styles["main-content-container"]}>
        
      {children}

    </div>
  );
}
