'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ProjectDetailsNav from './projectDetailsNav';
import styles from './projectdetails.module.css';
import { useParams } from 'next/navigation';
import OverviewPage from './pages/overview';
import Users from './pages/users';
import Files from './pages/files';
import Activity from './pages/activity';
import Settings from './pages/settings';
import TaskBoard from './pages/tasks';

export default function ProjectContainer({ projectDetails }) {


  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(tabParam);

  // Sync URL when tab changes
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set('tab', tab);
    router.replace(`?${current.toString()}`); // avoid full reload
  };

const renderTab = () => {
  const props = { projectDetails }; // 👈 define shared props here

  switch (activeTab) {
    case 'overview':
      return <OverviewPage {...props} />;
    case 'tasks':
      return <TaskBoard {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'files':
      return <Files {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'settings':
      return <Settings {...props} />;
    default:
      return <OverviewPage {...props} />;
  }
};


  return (
    <>
      <ProjectDetailsNav activeTab={activeTab} onTabChange={handleTabChange} />
      <div className={styles["renderContainer"]}>{renderTab()}</div>
    </>
  );
}
