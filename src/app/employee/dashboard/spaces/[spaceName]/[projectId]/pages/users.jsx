'use client';

import styles from "./team.module.css";
import { useEffect, useState } from "react";

export default function ListView({projectDetails}) {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [erroredImages, setErroredImages] = useState({});
  const projectId = projectDetails?.id;

  
  console.log('🚀 project_id:', projectId); 


  useEffect(() => {
    async function fetchUsers() {
      if (!projectDetails.id) return;
  
      try {
        const res = await fetch(`/api/users-project?project_id=${projectDetails.id}`);
        if (!res.ok) {
          console.error('Fetch failed:', res.statusText);
          return;
        }
        const data = await res.json();
        setUsers(data);
        setSelectedUsers(Array.from({ length: data.length }, () => false));
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    }
    fetchUsers();
  }, [projectDetails.id]);
  
  
  const handleIndividualSelect = (index) => {
    setSelectedUsers(prev => {
      const newSelected = [...prev];
      newSelected[index] = !newSelected[index];
      return newSelected;
    });
  };

  return (
    <div className={styles["frame-20"]}>
      {/* HEADER SECTION */}
      <div className={styles["frame-21"]}>
        <div className={styles["icon-set-22"]}>
          <input
            type="checkbox"
            className={styles["checkbox"]}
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
        {users.map((user, index) => {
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
                        {user.name?.[0]?.toUpperCase() || "U"}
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
