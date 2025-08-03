'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SidePanelNav from './sidePanelNav';
import styles from '../taskDetail.module.css';

// Tab components
import Activity from './activity';
import Drive from './drive';
import Links from './links';

export default function SidePanelLayout() {
  const [activeTab, setActiveTab] = useState('activity');

  const tabHeaders = {
    activity: 'Activity',
    drive: 'Google Drive',
    links: 'Links',
  };

  const [addDriveMode, setAddDriveMode] = useState(false);

const handleAddClick = () => {
  if (activeTab === 'drive') {
    setAddDriveMode(true); // trigger drive add mode
  } else if (activeTab === 'links') {
    console.log('Add new link logic here');
  }
};


  const renderTabContent = (tab) => {
    switch (tab) {
      case 'activity':
        return <Activity />;
      case 'drive':
        return <Drive addDriveMode={addDriveMode} setAddDriveMode={setAddDriveMode} />;
      case 'links':
        return <Links />;
      default:
        return null;
    }
  };
  


  return (
    <div className={styles['frame-11f']}>
      <div className={styles['frame-120']}>
        <div className={styles['frame-121']}>
          <div className={styles['frame-122']}>
            <div className={styles['frame-123']}>
              <div className={styles['frame-124']}>
                <span className={styles['activity']}>{tabHeaders[activeTab]}</span>
              </div>

              {/* Show button only for drive or links */}
              {(activeTab === 'drive' || activeTab === 'links') && (
                <div className={styles['button-35']} onClick={handleAddClick}>
                  <div className={styles['icon-36']}>
                    <img
                      src="/icons/add-gray.svg"
                      className={styles['add-new']}
                      alt="Add"
                    />
                  </div>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className={styles['outer-div']}
              >
                {renderTabContent(activeTab)}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <SidePanelNav activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </div>
    </div>
  );
}
