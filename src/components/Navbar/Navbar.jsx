// components/Navbar/Navbar.jsx
'use client';

import styles from './Navbar.module.css';
import NameBadge from './NameBadge';
import FavRec from './FavRec';
import Pages from './Pages';
import Overview from './Overview';
import Spaces from './Spaces';
import NavFooter from './NavFooter';

export default function Navbar() {
  return (
    <div className={styles["main-container"]}>
      <div className={styles["frame-1"]}>
        <div className={styles.sidebar}>
          <div className={styles["frame-2"]}>
            <NameBadge />
            <FavRec />
            <Overview />
            <Pages />
            <Spaces />
          </div>
        </div>
        <NavFooter />
      </div>
    </div>
  );
}
