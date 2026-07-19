// Component.jsx
'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './project.module.css';

export default function Component({ searchQuery = '' }) {
    const router = useRouter();


    const [spaces, setSpaces] = useState([]);

    useEffect(() => {
        async function fetchSpaces() {
            try {
                const response = await fetch('/api/spaces-projects');
                const data = await response.json();
                setSpaces(data);
            } catch (error) {
                console.error('Error fetching spaces:', error);
            }
        }

        fetchSpaces();
    }, []);

    function getStatusClass(status) {
        switch (status) {
            case 'To Do':
                return styles['status-todo'];
            case 'In Progress':
                return styles['status-inprogress'];
            case 'Complete':
                return styles['status-complete'];
            case 'None':
                return styles['status-none'];
            default:
                return '';
        }
    }

    const filteredSpaces = spaces.map(space => {
        if (!searchQuery) return space;
        return {
            ...space,
            projects: space.projects?.filter(p => 
                p.projectName?.toLowerCase().includes(searchQuery.toLowerCase())
            )
        };
    }).filter(space => !searchQuery || space.projects?.length > 0 || space.label?.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className={styles["frame-7"]}>
            {filteredSpaces.length === 0 ? (
                <div className={styles["no-data"]}>No spaces or projects found.</div>
            ) : (

                filteredSpaces.map((space) => (
                    <div key={space.id} className={styles["frame-4e"]}>
                        <div className={styles["frame-4f"]}>
                            <div className={styles["icon-text-50"]}>
                                <div className={styles["icon-51"]}>
                                    <div className={styles["stack-52"]}></div>
                                </div>
                                <div className={styles["text-53"]}>
                                    <span className={styles["text-pneumotech-space-54"]}>
                                        {space.label}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className={styles["frame-55"]}>
                            <div className={styles["frame-56"]}>
                                <div className={styles["search-57"]}>
                                    <div className={styles["icon-text-58"]}>
                                        <div className={styles["icon-set-59"]}>
                                            <div className={styles["search-5a"]}></div>
                                        </div>
                                        <div className={styles["text-5b"]}>
                                            <span className={styles["text-search-5c"]}>Search</span>
                                        </div>
                                    </div>
                                    <div className={styles["text-5d"]}>
                                        <span className={styles["text-shortcut-5e"]}>⌘/</span>
                                    </div>
                                </div>
                            </div>
                            <div className={styles["frame-5f"]}>
                                <div className={styles["group-60"]}>
                                    <div className={styles["frame-61"]}>
                                        <div className={styles["button-62"]}>
                                            <div className={styles["icon-set-63"]}>
                                                <div className={styles["add-64"]}></div>
                                            </div>
                                        </div>
                                        <div className={styles["button-65"]}>
                                            <div className={styles["icon-set-66"]}>
                                                <div className={styles["funnel-simple-67"]}></div>
                                            </div>
                                        </div>
                                        <div className={styles["button-68"]}>
                                            <div className={styles["icon-set-69"]}>
                                                <div className={styles["arrows-down-up-6a"]}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={styles["frame-6b"]}>

                        {space.projects?.length === 0 ? (
                                <div className={styles["no-data"]}>No projects found.</div>
                            ) : (

                                space.projects?.map((project) => (
                                    <div key={project.id} className={styles["frame-6c"]} onClick={() => router.push(`/dashboard/spaces/${space.label}/${project.id}`)}>
                                        <div className={styles["frame-6d"]}>
                                            <div className={styles["folder-6e"]}></div>
                                            <span className={styles["shankharnagar-khanepani-6f"]}>
                                                {project.projectName}
                                            </span>
                                        </div>
                                        <div className={styles["frame-70"]}>
                                            <div className={styles["frame-71"]}>
                                                <span className={styles["total-task-72"]}>Total Task</span>
                                                <span className={styles["number-20-73"]}>
                                                    {project.totalTasks}
                                                </span>
                                            </div>
                                            <div className={styles["frame-74"]}>
                                                <span className={styles["total-user-75"]}>Total User</span>
                                                <span className={styles["number-20-76"]}>
                                                    {project.totalUsers}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={styles["frame-77"]}>
                                            <span className={styles["status-78"]}>Status</span>
                                            <div className={`${styles['frame-79']} ${getStatusClass(project.status)}`}>
                                                <span className={styles["in-progress-7a"]}>
                                                    {project.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )))}
                        </div>
                    </div>
                ))
            )}

        </div>
    );
}
