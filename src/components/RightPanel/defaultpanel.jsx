import styles from './defaultpanel.module.css';
import TopNav from './TopNav';
import Breadcrumb from './BreadCrumb';
import MainPageContainer from './MainPageContainer';

export default function DefaultPanel({ toggleNavbar, isCollapsed, children }) {
  return (
    <div className={styles["main-container"]}>
      <TopNav />
      <Breadcrumb toggleNavbar={toggleNavbar} isCollapsed={isCollapsed} />
      
      <div className={styles["frame-11"]}>
        <div className={styles["frame-1d"]}>
          <MainPageContainer>
            {children}
          </MainPageContainer>
        </div>
      </div>
    </div>
  );
}
