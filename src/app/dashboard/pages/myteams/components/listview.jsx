'use client';
import { useEffect, useRef, useState } from "react";
import { useSearch } from '../../../../../context/teamSearchContext'; // <-- Adjust path if needed
import { useSelection } from '../../../../../context/selectionContext';
import styles from "../team.module.css";
import UserActionMenu from './UserActionMenu'; // adjust path if needed
import { useToast } from '../../../../../components/toast/ToastContext'; // Adjust path based on your setup




export default function ListView({ onEditUser, onDeleteUser, onViewUser }) {

    const { showToast } = useToast();
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const { searchQuery } = useSearch();
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const menuRef = useRef(null); // <-- NEW
    const [erroredImages, setErroredImages] = useState({});


    const toggleMenu = (index) => {
        setOpenMenuIndex((prev) => (prev === index ? null : index));
    };


    const handleViewUser = (user) => {
        // Implement as needed
        console.log("Viewing user", user);
    };

    const handleEditUser = (user) => {
        if (onEditUser) {
            onEditUser(user);
        }
    };

    const handleDeleteUser = (user) => {
        // Implement delete logic
        console.log("Deleting user", user);
        onDeleteUser(user);
    };


    // Close action menu on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpenMenuIndex(null);
            }
        };

        if (openMenuIndex !== null) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [openMenuIndex]);



    // <-- Access global search input

    useEffect(() => {
        async function fetchUsers() {
            try {
                const res = await fetch('/api/users');
                const data = await res.json();
                setUsers(data);
                setSelectedUsers(new Array(data.length).fill(false));
            } catch (err) {
                console.error("Failed to fetch users:", err);
            }
        }
        fetchUsers();
    }, []);

    const handleSelectAll = (e) => {
        const checked = e.target.checked;
        setSelectedUsers(new Array(users.length).fill(checked));
    };

    const handleIndividualSelect = (index) => {
        const updatedSelection = [...selectedUsers];
        updatedSelection[index] = !updatedSelection[index];
        setSelectedUsers(updatedSelection);
    };


    const allSelected = selectedUsers.length > 0 && selectedUsers.every(Boolean);

    // 🔍 Apply search filter on name and email
    const safeSearch = (searchQuery || "").toLowerCase();

    const filteredUsers = users.filter((user) => {
        const name = user.name || "";
        const email = user.email || "";
        return name.toLowerCase().includes(safeSearch) || email.toLowerCase().includes(safeSearch);
    });


    return (
        <div className={styles["frame-20"]}>
            {/* HEADER SECTION */}
            <div className={styles["frame-21"]}>
                <div className={styles["icon-set-22"]}>
                    <input
                        type="checkbox"
                        className={styles["checkbox"]}
                        checked={allSelected}
                        onChange={handleSelectAll}
                    />
                </div>
                <div className={styles["text-23"]}><span className={styles["text-24"]}>User ID</span></div>
                <div className={styles["text-25"]}><span className={styles["text-26"]}>User</span></div>
                <div className={styles["text-27"]}><span className={styles["text-28"]}>Email</span></div>
                <div className={styles["text-29"]}><span className={styles["text-2a"]}>Position</span></div>
                <div className={styles["text-2b"]}><span className={styles["text-2c"]}>Department</span></div>
                <div className={styles["text-2d"]}><span className={styles["text-2e"]}>Registered on</span></div>
                <div className={styles["group-2f"]}>
                    <div className={styles["button-30"]}>
                        <div className={styles["icon-set-31"]}>
                            <div className={styles["dots-three-outline-vertical"]}></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles["user_container"]}>

                {filteredUsers.map((user, index) => {
                    const imagePath = user.profile_path;
                    const isDefault = !imagePath || imagePath === "default.png";
                    const formattedDate = new Date(user.created_at).toLocaleDateString();

                    return (

                        <div className={styles["frame-4a"]} key={index}>
                            <div className={styles["icon-set-4b"]}>
                                <input
                                    type="checkbox"
                                    className={styles["checkbox-4c"]}
                                    checked={selectedUsers[index] || false}
                                    onChange={() => handleIndividualSelect(index)}
                                />
                            </div>
                            <div className={styles["text-4d"]}>
                                <span className={styles["text-cm9804"]}>#{user.identity_card_no}</span>
                            </div>
                            <div className={styles["content-4e"]}>
                                <div className={styles["icon-text-4f"]}>
                                    <div className={styles["icon-set-50"]}>
                                        {!isDefault && !erroredImages[user.id] ? (
                                            <img
                                                src={imagePath}
                                                alt={user.name}
                                                className={styles["male-51"]}
                                                onError={() =>
                                                    setErroredImages((prev) => ({ ...prev, [user.id]: true }))
                                                }
                                            />
                                        ) : (
                                            <div className={styles["avatar-placeholder"]}>
                                                {user.name?.[0].toUpperCase()}
                                            </div>
                                        )}


                                    </div>
                                    <div className={styles["text-52"]}>
                                        <span className={styles["text-orlando-diggs"]}>{user.name}</span>
                                    </div>
                                </div>
                            </div>
                            <div className={styles["content-53"]}>
                                <div className={styles["text-54"]}>
                                    <span className={styles["text-manjishupadhaya-gmail-com"]}>{user.email}</span>
                                </div>
                            </div>
                            <div className={styles["content-55"]}>
                                <div className={styles["text-56"]}>
                                    <span className={styles["text-hr-manager"]}>{user.job_title}</span>
                                </div>
                            </div>
                            <div className={styles["content-57"]}>
                                <div className={styles["icon-text-58"]}>
                                    <div className={styles["text-59"]}>
                                        <span className={styles["text-human-resource"]}>{user.department}</span>
                                    </div>
                                </div>
                            </div>
                            <div className={styles["content-5a"]}>
                                <div className={styles["icon-text-5b"]}>
                                    <div className={styles["icon-set-5c"]}>
                                        <div className={styles["calendar-blank-5d"]}></div>
                                    </div>
                                    <div className={styles["text-5e"]}>
                                        <span className={styles["text-1-hour-ago-5f"]}>{formattedDate}</span>
                                    </div>
                                </div>
                            </div>
                            <UserActionMenu
                                isOpen={openMenuIndex === index}
                                index={index}
                                onToggle={() => toggleMenu(index)} // Also define this correctly
                                onView={() => handleViewUser(user)}
                                onEdit={() => onEditUser(user)}
                                onDelete={() => handleDeleteUser(user)}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
