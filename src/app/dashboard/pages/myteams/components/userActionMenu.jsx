// components/UserActionMenu.jsx
'use client';
import { useEffect, useRef } from "react";
import styles from "../team.module.css"; // adjust the path if needed

export default function UserActionMenu({ isOpen, onToggle, onView, onEdit, onDelete, index }) {
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onToggle(null); // Close menu
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, onToggle]);

    return (
        <div className={styles["group-60"]} style={{ position: "relative" }} ref={menuRef}>
            <div className={styles["button-61"]} onClick={() => onToggle(index)}>
                <div className={styles["icon-set-62"]}>
                    <div className={styles["dots-three-outline-vertical-63"]}></div>
                </div>
            </div>

            {isOpen && (
                <div className={styles["action-menu"]}>
                    <ul className={styles["menu-list"]}>
                        <li onClick={onView}>
                            <img src="/icons/view.svg" alt="View" className={styles["menu-icon"]} />
                            View Profile
                        </li>
                        <li onClick={onEdit}>
                            <img src="/icons/edit.svg" alt="Edit" className={styles["menu-icon"]} />
                            Edit
                        </li>
                        <li onClick={onDelete}>
                            <img src="/icons/delete.svg" alt="Delete" className={styles["menu-icon"]} />
                            Delete
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
}
