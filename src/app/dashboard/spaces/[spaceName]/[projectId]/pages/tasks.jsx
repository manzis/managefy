'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { motion } from 'framer-motion';
import styles from './tasks.module.css';
import useTaskStore from '../../../../../../store/useTaskStore';
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import clsx from 'clsx';

import ListView from '../../../../pages/mytasks/components/ListView';
import CardView from '../../../../pages/mytasks/components/CardView';
import TimelineView from '../../../../pages/mytasks/components/TimelineView';

const TaskBoard = ({ projectDetails }) => {
  const setTask = useTaskStore((state) => state.setTask);
  const params = useParams();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const { spaceName, projectId } = params;
  const [tasks, setTasks] = useState([]);
  const [flatTasks, setFlatTasks] = useState([]);

  const [newTaskInputs, setNewTaskInputs] = useState({}); // { "To Do": true, ... }
  const [newTaskTitles, setNewTaskTitles] = useState({}); // { "To Do": "New task title" }
  const [viewMode, setViewMode] = useState('board'); // 'board', 'list', 'grid', 'timeline'


  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch(`/api/tasks/fetchProjectTask?projectId=${projectDetails.id}`);
        const data = await res.json();

        if (data.error) {
          console.error(data.error);
          setTasks([]);
          return;
        }

        const unreadRes = await fetch('/api/notifications/unread');
        let unreadByTask = {};
        if (unreadRes.ok) {
          const unreadData = await unreadRes.json();
          unreadByTask = unreadData.byTask || {};
        }

        const grouped = ["To Do", "In Progress", "Complete", "Approved"].map((status) => {
          const filtered = data
            .filter(task => task.status === status)
            .map(task => ({
              id: task.id.toString(),
              title: task.name,
              attachments: task.totalAttachments || 0,
              dueDate: task.end_date || task.due_date || "",
              priority: task.priority || "Low",
              unreadCount: unreadByTask[task.id] || 0,
            }));

          return {
            status,
            items: filtered,
            count: filtered.length,
          };
        });

        setTasks(grouped);
        
        const formattedFlatTasks = data.map(task => ({
          id: task.id.toString(),
          task_name: task.name,
          project_name: projectDetails?.name,
          project_image: projectDetails?.image_path,
          space_name: decodeURIComponent(spaceName),
          status: task.status,
          priority: task.priority || "Low",
          end_date: task.end_date || task.due_date,
          start_date: task.start_date,
          project_id: projectDetails?.id,
          assignees: []
        }));
        setFlatTasks(formattedFlatTasks);
      } catch (error) {
        console.error("Failed to fetch tasks:", error);
      }
    };

    if (projectDetails?.id) {
      fetchTasks();
    }
  }, [projectDetails]);


  const handleDragEnd = (result) => {
    const { destination, source } = result;
    if (!destination) return;

    const updatedTasks = [...tasks];
    const [movedTask] = updatedTasks[source.droppableId].items.splice(source.index, 1);
    updatedTasks[destination.droppableId].items.splice(destination.index, 0, movedTask);
    console.log(updatedTasks);
  };

  const statusVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: "spring", stiffness: 100, damping: 25 },
    },
  };

  return (
    <div className="flex flex-col gap-6 w-full h-full">
      
      {/* View Toggle Bar */}
      <div className="flex items-center gap-2 mb-2">
        {['board', 'list', 'grid', 'timeline'].map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              viewMode === mode 
                ? 'bg-white text-gray-900 border border-gray-200' 
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            {mode} View
          </button>
        ))}
      </div>

      {viewMode === 'board' && (
        <div className={styles["main-container"]}>
      <DragDropContext onDragEnd={handleDragEnd}>
        {tasks.map((taskColumn, i) => (
          <Droppable droppableId={i.toString()} key={i} direction="vertical">
            {(provided) => (
              <motion.div
                className={clsx(
                  styles["frame-1"], // Base frame class
                  styles[`frame-${taskColumn.status.toLowerCase().replace(/\s/g, "-")}`] // Conditional background class
                )}
                ref={provided.innerRef}
                {...provided.droppableProps}
                variants={statusVariants}
                initial="hidden"
                animate="visible"
              >

                <div className={styles["frame-2d"]}>
                  <div className={styles[`frame-${i === 0 ? "3" : i === 1 ? "1a" : i === 2 ? "2e" : "3a"}`]}>
                    <span className={styles[taskColumn.status.toLowerCase().replace(/\s/g, "-")]}>
                      {taskColumn.status}
                    </span>
                  </div>
                  <span className={styles["number-2"]}>{taskColumn.count}</span>
                </div>

                {taskColumn.items.map((item, j) => (
                  <Draggable key={item.id} draggableId={item.id} index={j}>
                    {(provided) => (
                      <Link
                        className={styles["clean-link"]}
                        href={`/dashboard/spaces/${spaceName}/${projectId}/tasks/${item.id}`}
                        onClick={() => setTask(item)}
                      >
                        <div
                          className={styles["frame-3c"]}
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                            <div className={styles["frame-1d"]}>
                              {item.unreadCount > 0 && (
                                <div className="absolute top-2 right-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white shadow-sm z-10">
                                  {item.unreadCount}
                                </div>
                              )}
                              <span className={styles["wordpress-website"]}>{item.title}</span>
                            <div className={styles["frame-3f"]}>
                              <div className={styles["button-40"]}>
                                <div className={styles["paperclip-horizontal-41"]}></div>
                                <span className={styles["span-32"]}>{item.attachments}</span>
                              </div>
                              <div className={styles["button-43"]}>
                                <div className={styles["calendar-blank"]}></div>
                                <div className={styles["text"]}>
                                  <span className={styles["date"]}>{item.dueDate}</span>
                                </div>
                              </div>
                              <div className={styles["button-47"]}>
                                <div className={styles["flag-banner-48"]}></div>
                                <div className={styles["text-9"]}>
                                  <span className={styles["span-high"]}>{item.priority}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )}
                  </Draggable>
                ))}

                {isAdmin && (
                  <div className={styles["button-a9"]} onClick={() => {
                    setNewTaskInputs(prev => ({ ...prev, [taskColumn.status]: true }));
                  }}>
                    <div className={styles["icon-set-aa"]}>
                      <div className={styles["four-leaf-clover-ab"]}></div>
                    </div>
                    <div className={styles["text-ac"]}>
                      <span className={styles["text-ad"]}>Add a Task</span>
                    </div>
                  </div>
                )}
                {newTaskInputs[taskColumn.status] && (
                  <div className={styles["frame-3c"]}>
                    <div className={styles["frame-1d"]}>
                      <button
                        className={styles["cancel-button"]}
                        onClick={() => {
                          setNewTaskTitles(prev => ({ ...prev, [taskColumn.status]: "" }));
                          setNewTaskInputs(prev => ({ ...prev, [taskColumn.status]: false }));
                        }}
                        title="Cancel"
                      >
                        <img
                          src="/icons/close-gray.svg" // replace this with your actual image path later
                          alt="Task Icon"
                          className={styles["task-icon"]}
                        />
                      </button>
                      <input
                        className={styles["wordpress-website"]}
                        placeholder="Enter task title"
                        autoFocus
                        value={newTaskTitles[taskColumn.status] || ""}
                        onChange={(e) =>
                          setNewTaskTitles(prev => ({ ...prev, [taskColumn.status]: e.target.value }))
                        }
                        onKeyDown={async (e) => {
                          if (e.key === "Enter") {
                            const title = newTaskTitles[taskColumn.status]?.trim();
                            if (!title) return;

                            try {
                              const res = await fetch('/api/tasks/addTask', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  name: title,
                                  project_id: projectDetails.id,
                                  status: taskColumn.status,
                                }),
                              });

                              const data = await res.json();
                              if (res.ok) {
                                const newTask = {
                                  id: data.id.toString(),
                                  title,
                                  attachments: 0,
                                  dueDate: "",
                                  priority: "Low",
                                };

                                setTasks(prev => prev.map(col => {
                                  if (col.status === taskColumn.status) {
                                    return {
                                      ...col,
                                      items: [newTask, ...col.items],
                                      count: col.count + 1,
                                    };
                                  }
                                  return col;
                                }));

                                setNewTaskTitles(prev => ({ ...prev, [taskColumn.status]: "" }));
                                setNewTaskInputs(prev => ({ ...prev, [taskColumn.status]: false }));
                              } else {
                                alert("Failed to add task.");
                              }
                            } catch (err) {
                              console.error("Failed to add task:", err);
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                {provided.placeholder}
              </motion.div>
            )}
          </Droppable>
        ))}
      </DragDropContext>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden min-h-[400px]">
          <ListView tasks={flatTasks} />
        </div>
      )}
      {viewMode === 'grid' && (
        <div className="flex-1 min-h-[400px]">
          <CardView tasks={flatTasks} />
        </div>
      )}
      {viewMode === 'timeline' && (
        <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden min-h-[400px]">
          <TimelineView tasks={flatTasks} />
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
