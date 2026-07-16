'use client';
import '../../styles/globals.css';
import Navbar from '../../components/Navbar/Navbar';
import Navbar2 from '../../components/Navbar/Navbar2/navbar2'; // Make sure the path is correct
import RightPanel from '../../components/RightPanel/defaultpanel';
import { ActiveNavProvider } from '../../context/activeNavContext';
import { useState } from 'react';
import { color } from 'framer-motion';
import { SessionProvider } from 'next-auth/react';

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  const toggleNavbar = () => {
    setCollapsed(prev => !prev);
  };

  return (
    <SessionProvider>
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
              width: collapsed ? '92px' : '224px',
              height: '100%',
              flexShrink: 0,
              transition: 'width 0.5s ease',
              position: 'relative',
              zIndex: 50,
            }}
          >
            {collapsed ? <Navbar2 toggleNavbar={toggleNavbar} /> : <Navbar toggleNavbar={toggleNavbar} />}
          </div>

          {/* RightPanel: fills remaining space */}
          <div
            style={{
              flex: 1,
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
    </SessionProvider>
  );
}