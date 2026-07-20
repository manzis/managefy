'use client';
import '../../styles/globals.css';
import Navbar from '../../components/Navbar/Navbar';
import CollapsedNavbar from '../../components/Navbar/CollapsedNavbar';
import RightPanel from '../../components/RightPanel/defaultpanel';
import { ActiveNavProvider } from '../../context/activeNavContext';
import { useState } from 'react';
import { color } from 'framer-motion';
import { SessionProvider, useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import useRecentPagesStore from '../../store/recentPagesStore';

// Wrapper component to handle routing logic inside SessionProvider
function DashboardContent({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { addPage } = useRecentPagesStore();

  useEffect(() => {
    if (!pathname) return;
    
    // Helper to generate a human-readable title based on the pathname
    let title = 'Page';
    const parts = pathname.split('/').filter(Boolean);
    
    if (pathname.includes('/overview/default')) {
      title = 'Overview';
    } else if (pathname.includes('/dashboard/pages/')) {
      const pageName = parts[parts.indexOf('pages') + 1];
      if (pageName) {
        const names = {
          mytasks: 'My Tasks',
          myteams: 'My Teams',
          clients: 'Clients',
          invoicing: 'Invoicing',
          storage: 'Storage',
          chat: 'Chat',
          organization: 'Organization'
        };
        title = names[pageName] || (pageName.charAt(0).toUpperCase() + pageName.slice(1));
      }
    } else if (pathname.includes('/spaces/')) {
      // /dashboard/spaces/[spaceName]/[projectId]/pages/[view]
      const spaceIdx = parts.indexOf('spaces');
      if (spaceIdx !== -1 && parts[spaceIdx + 1]) {
        const spaceName = decodeURIComponent(parts[spaceIdx + 1]);
        if (parts.includes('tasks') && parts.length > spaceIdx + 3) {
          title = `${spaceName} - Task`;
        } else if (parts.includes('pages')) {
          const view = parts[parts.indexOf('pages') + 1];
          title = `${spaceName} - ${view ? view.charAt(0).toUpperCase() + view.slice(1) : 'Project'}`;
        } else {
          title = `Space: ${spaceName}`;
        }
      }
    }

    addPage({ path: pathname, title });
  }, [pathname, addPage]);

  const toggleNavbar = () => {
    setCollapsed(prev => !prev);
  };

  return (
    <ActiveNavProvider>
        <>
          {/* Modal root (used by createPortal) */}
          <div id="modal-root" style={{ position: 'fixed', zIndex: '500', }}></div>

        <div
          style={{
            display: 'flex',
            height: '100vh',
            width: '100%',
            position: 'fixed',
            background: 'transparent',
            transition: 'all 0.5s ease-in-out'
          }}
        >
          {/* Sidebar: fixed width */}
          <div
            style={{
              width: collapsed ? '64px' : '200px',
              height: '100%',
              flexShrink: 0,
              transition: 'width 0.3s ease',
              position: 'relative',
              zIndex: 100,
            }}
          >
            {collapsed ? <CollapsedNavbar toggleNavbar={toggleNavbar} /> : <Navbar toggleNavbar={toggleNavbar} />}
          </div>

          {/* RightPanel: fills remaining space */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              borderTop: '1px solid rgba(28, 28, 28, 0.1)',
              background: 'white',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <RightPanel toggleNavbar={toggleNavbar} isCollapsed={collapsed}>
              {children}
            </RightPanel>
          </div>
        </div>
        </>
    </ActiveNavProvider>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <DashboardContent>{children}</DashboardContent>
  );
}