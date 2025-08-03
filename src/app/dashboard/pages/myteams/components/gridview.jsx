'use client';
import { useEffect, useState } from "react";
import { useSearch } from '../../../../../context/teamSearchContext'; // Adjust path if needed
import styles from "../team.module.css";

export default function GridView() {
  const [users, setUsers] = useState([]);
  const { searchQuery } = useSearch(); // Access global search input

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch('/api/users');
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    }
    fetchUsers();
  }, []);

  const safeSearch = (searchQuery || "").toLowerCase();

  const filteredUsers = users.filter((user) => {
    const name = user.name || "";
    const email = user.email || "";
    return name.toLowerCase().includes(safeSearch) || email.toLowerCase().includes(safeSearch);
  });

  return (
    <div className={styles["frame-64"]}>
      {filteredUsers.length === 0 ? (
        <div className={styles["no-users-found"]}>No users found.</div>
      ) : (
        filteredUsers.map((user, index) => {
          const formattedDate = new Date(user.created_at).toLocaleDateString();
          const isDefault = !user.profile_path || user.profile_path === "default.png";

          return (
            <div className={styles["frame-65"]} key={index}>
              <div className={styles["frame-66"]}>
                {!isDefault ? (
                  <img
                    src={`${user.profile_path}`}
                    alt={`${user.name} avatar`}
                    className={styles["frame-66-1"]}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = "none";
                      const fallback = document.createElement("div");
                      fallback.className = styles["gridavatar-placeholder"];
                      fallback.textContent = user.name?.[0]?.toUpperCase() || "?";
                      e.target.parentNode.appendChild(fallback);
                    }}
                  />
                ) : (
                  <div className={styles["gridavatar-placeholder"]}>
                    {user.name?.[0]?.toUpperCase() || "?"}
                  </div>
                )}
              </div>

              <div className={styles["frame-67"]}>
                <div className={styles["frame-68"]}>
                  <div className={styles["frame-69"]}>
                    <span className={styles["id-tag"]}>ID:</span>
                    <span className={styles["id-number"]}>#{user.identity_card_no}</span>
                  </div>
                  <span className={styles["name"]}>{user.name}</span>

                  <div className={styles["frame-6a"]}>
                    <span className={styles["job-title"]}>{user.job_title}</span>
                    <div className={styles["line"]}></div>
                    <span className={styles["job-title-6b"]}>{user.department}</span>
                  </div>
                </div>

                <div className={styles["frame-6c"]}>
                  <div className={styles["frame-6d"]}>
                    <span className={styles["total-task"]}>Total Task :</span>
                    <span className={styles["task-number"]}>{user.total_tasks || 0}</span>
                  </div>
                  <div className={styles["frame-6e"]}>
                    <span className={styles["time-ago"]}>{formattedDate}</span>
                  </div>
                </div>
              </div>

              <div className={styles["button-6f"]}>
                <div className={styles["icon-set-70"]}>
                  <div className={styles["vertical-dots"]}></div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
