'use client';

import { motion } from 'framer-motion';
import styles from '../pages.module.css'; // Assuming this is your CSS module

const LatestActivity = () => {
  const comments = [
    {
      name: 'Manjish Upadhaya',
      time: 'Apr 26 2024 at 9:26 PM',
      text: 'I had looked through your design but you need to improve a little bit on UI UX and Development',
      avatarClass: 'female',
    },
    {
      name: 'Ritika Sharma',
      time: 'Apr 28 2024 at 1:12 PM',
      text: 'Great improvements on the mobile responsiveness!',
      avatarClass: 'female-67',
    },
    {
      name: 'Ritika Sharma',
      time: 'Apr 28 2024 at 1:12 PM',
      text: 'Great improvements on the mobile responsiveness!',
      avatarClass: 'female-67',
    },  
    {
      name: 'Ritika Sharma',
      time: 'Apr 28 2024 at 1:12 PM',
      text: 'Great improvements on the mobile responsiveness!',
      avatarClass: 'female-67',
    },
    {
      name: 'Ritika Sharma',
      time: 'Apr 28 2024 at 1:12 PM',
      text: 'Great improvements on the mobile responsiveness!',
      avatarClass: 'female-67',
    },
  ];

  const updates = [
    {
      text: 'You changed the project progress to Complete and updated it',
      time: 'Apr 26 2024 at 9:26 PM',
      iconClass: 'ellipse-57',
    },
    {
      text: 'Task "UI Review" marked as In Progress',
      time: 'Apr 29 2024 at 3:42 PM',
      iconClass: 'ellipse-5e',
    },
  ];

  // Animation variants for both comments and updates
  const listVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { ease: 'easeOut', duration: 0.4 } },
  };

  return (
    <div className={styles["frame-3c"]}>
      <div className={styles["frame-3d"]}>
        <div className={styles["frame-3e"]}>
          <div className={styles["frame-3f"]}>
            <div className={styles["frame-40"]}>
              <div className={styles["frame-41"]}>
                <span className={styles["latest-activity"]}>Latest Activity</span>
              </div>
            </div>

            <motion.div
              className={styles["frame-42"]}
              variants={listVariants}
              initial="hidden"
              animate="visible"
            >
              <div className={styles["frame-43"]}>

                {/* Comments */}
                {comments.map((comment, index) => (
                  <motion.div
                    className={styles["frame-44"]}
                    key={`comment-${index}`}
                    variants={itemVariants}
                  >
                    <div className={styles["frame-45"]}>
                      <div className={styles["content-46"]}>
                        <div className={styles["icon-text-47"]}>
                          <div className={styles["frame-48"]}>
                            <div className={styles["icon-set-49"]}>
                              <div className={styles[comment.avatarClass]}></div>
                            </div>
                            <div className={styles["text-4a"]}>
                              <span className={styles["text-4b"]}>{comment.name}</span>
                            </div>
                          </div>
                          <span className={styles["text-4c"]}>{comment.time}</span>
                        </div>
                      </div>
                      <div className={styles["frame-4d"]}>
                        <span className={styles["text-4e"]}>{comment.text}</span>
                      </div>
                    </div>
                    <div className={styles["frame-4f"]}>
                      <div className={styles["frame-50"]}>
                        <div className={styles["button"]}>
                          <div className={styles["frame-51"]}>
                            <div className={styles["vector"]}></div>
                          </div>
                        </div>
                      </div>
                      <div className={styles["button-52"]}>
                        <div className={styles["smiley-sticker"]}></div>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Updates */}
                {updates.map((update, index) => (
                  <motion.div
                    className={styles["frame-53"]}
                    key={`update-${index}`}
                    variants={itemVariants}
                  >
                    <div className={styles["frame-54"]}>
                      <div className={styles["frame-55"]}>
                        <div className={styles["frame-56"]}>
                          <div className={styles[update.iconClass]}></div>
                        </div>
                        <span className={styles["text-58"]}>{update.text}</span>
                      </div>
                    </div>
                    <span className={styles["text-59"]}>{update.time}</span>
                  </motion.div>
                ))}

              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default LatestActivity;
