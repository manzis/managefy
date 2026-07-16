'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import ProjectDetailsNav from './projectDetailsNav';
import { useParams } from 'next/navigation';
import OverviewPage from './pages/overview';
import Users from './pages/users';
import Files from './pages/files';
import Activity from './pages/activity';
import Settings from './pages/settings';
import TaskBoard from './pages/tasks';
import TargetsPage from './pages/targets';
import BudgetPage from './pages/budget';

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
    const props = { projectDetails }; 

    switch (activeTab) {
      case 'overview':
        return <OverviewPage {...props} />;
      case 'targets':
        return <TargetsPage {...props} />;
      case 'tasks':
        return <TaskBoard {...props} />;
      case 'budget':
        return <BudgetPage {...props} />;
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
    <div className="flex flex-col w-full min-h-screen bg-[#FAFAFA]">
      <ProjectDetailsNav activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="flex-1 w-full px-8 py-8 overflow-y-auto">
        {renderTab()}
      </div>
    </div>
  );
}
