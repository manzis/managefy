'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './Navbar.module.css';
import BadgeMenu from './BadgeMenu';
import FallbackAvatar from './FallbackAvatar';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userData, setUserData] = useState({ name: '', avatar: '' });
  const menuRef = useRef(null);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/users/fetchUsers");
        if (response.ok) {
          const data = await response.json();
          setUserData(data);
        } else {
          console.error("Failed to fetch user data");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
  
    fetchUserData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const avatarPath = userData.avatar
  ? encodeURI(`/uploads/${userData.avatar.replace(/^\/+/, '')}`)
  : '';
  const userName = userData.name || 'User';


  return (
    <div className={styles['menu-wrapper']}>
      <div className={styles['name-badge']} onClick={toggleMenu}>
        <div className={styles['icon-text']}>
          <div className={styles['icon-set']}>
            <FallbackAvatar
              src={avatarPath}
              name={userName}
              className={styles['byewind']}
            />
          </div>
          <div className={styles['text']}>
            <span className={styles['pneumotech']}>{userName}</span>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div ref={menuRef} className={styles['badge-menu']}>
          <BadgeMenu />
        </div>
      )}
    </div>
  );
}
