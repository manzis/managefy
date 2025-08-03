import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CommentInput from './commentInput';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';
import DeleteComment from './deleteComment';
import { useSession } from 'next-auth/react';
import { formatTimeAgo } from '../../../../../../../../../../util/FormatTime';



const listVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const commentVariants = {
  hidden: { opacity: 0, x: 100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring', stiffness: 60, damping: 15 },
  },
  exit: {
    opacity: 0,
    x: 100,
    transition: { duration: 0.2, ease: 'easeInOut' },
  },
};



export default function Activity() {
  const { data: session } = useSession();
  const sessionUserId = session?.user?.id;

  const [activityData, setActivityData] = useState([]);
  const { task } = useTaskStore();
  const taskId = task?.id;

  const [imageErrors, setImageErrors] = useState({}); // key: commentId, value: true if error

  const handleImageError = (commentId) => {
    setImageErrors((prev) => ({
      ...prev,
      [commentId]: true,
    }));
  };

  const fetchData = useCallback(async () => {
    if (!taskId) return;
    try {
      const res = await fetch(`/api/tasks/activityAndComments/${taskId}`);
      const data = await res.json();
      setActivityData(data);
    } catch (err) {
      console.error('Failed to load activity data:', err);
    }
  }, [taskId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);



  return (
    <div className={styles['frame-125']}>
      <motion.div
        className={styles['frame-126']}
        variants={listVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence initial={false}>
          {activityData.map((entry, index) => {
            if (entry.type === 'comment') {
              return (
                <motion.div
                  className={`${styles['frame-127']} ${entry.userId === sessionUserId ? styles['highlight-border'] : ''
                    }`}
                  key={entry.id}
                  variants={commentVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  {/* COMMENT UI */}
                  <div className={styles['frame-128']}>
                    <div className={styles['content']}>
                      <div className={styles['icon-text-129']}>
                        <div className={styles['frame-12a']}>
                          <div className={styles['icon-set-12b']}>
                            {entry.image_path && !imageErrors[entry.id] ? (
                              <img
                                src={entry.image_path}
                                alt="userimage"
                                className={styles['female']}
                                onError={() => handleImageError(entry.id)}
                              />
                            ) : (
                              <div
                                className={`${styles['female']} ${styles['fallback-avatar']}`}
                                style={{
                                  backgroundColor: '#ccc',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  color: '#fff',
                                  fontWeight: '500',
                                  fontSize: '12px',
                                  display: 'flex',
                                }}
                              >
                                {entry.user?.charAt(0)?.toUpperCase()}
                              </div>
                            )}
                          </div>

                          <div className={styles['text-12c']}>
                            <span className={styles['manjish-upadhaya']}>
                              {entry.user}
                            </span>
                          </div>
                        </div>
                        <span className={styles['apr-at-pm']}>
                          {formatTimeAgo(entry.created_at)}
                        </span>

                      </div>
                    </div>
                    <div className={styles['frame-12d']}>
                      <span className={styles['i-had-looked-through-your-design-but-you-need-to-improve-a-little-bit-on-ui-ux-and-development']}>
                        {entry.message}
                      </span>
                    </div>
                  </div>

                  <div className={styles['line-12e']}></div>

                  <div className={styles['frame-12f']}>
                    <div className={styles['frame-131']}>
                      <div className={styles['button-132']}>
                        <div className={styles['frame-133']}>
                          <div className={styles['vector-134']}></div>
                        </div>
                      </div>
                      <div className={styles['button-135']}>
                        <div className={styles['text-136']}>
                          <span className={styles['reply']}>Reply</span>
                        </div>
                      </div>
                    </div>

                    {entry.userId === sessionUserId && (
                      <DeleteComment commentId={entry.id} onDelete={fetchData} />
                    )}
                  </div>
                </motion.div>
              );
            } else if (entry.type === 'update') {
              return (
                <motion.div
                  key={`update-${entry.id || index}`}
                  className={styles['frame-2de']}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  <div className={styles['frame-2df']}>
                    <div className={styles['frame-2e0']}>
                      <div className={styles['frame-2e1']}>
                        <div className={styles['ellipse-2e2']}></div>
                      </div>

                      <span
                        className={styles['update-progress']}
                        dangerouslySetInnerHTML={{ __html: entry.message }}
                      ></span>
                    </div>
                  </div>
                  <span className={styles['timestamp']}>{formatTimeAgo(entry.time)}</span>

                </motion.div>
              );
            }
          })}
        </AnimatePresence>

      </motion.div>

      <CommentInput onCommentPosted={fetchData} />
    </div>
  );
}
