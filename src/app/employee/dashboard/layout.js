'use client';
import '../../../styles/globals.css';
import Navbar from '../../../components/employeeNavbar/Navbar';
import Navbar2 from '../../../components/Navbar/Navbar2/Navbar2'; // Make sure the path is correct
import RightPanel from '../../../components/employeeRightPanel/defaultpanel';
import { ActiveNavProvider } from '../../../context/ActiveNavContext';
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
        <div id="modal-root" style={{ position: 'fixed',zIndex : '500', }}></div>

        <div
          style={{
            display: 'flex',
            paddingLeft: '12px',
            paddingRight: '20px',
            paddingTop: '20px',
            paddingBottom: '20px',
            minHeight: '100vh',
            boxSizing: 'border-box',
            width:'100%',
            position : 'fixed',
            background : 'transparent',
            transition: 'all 0.5s ease-in-out'
          }}
        > {/* Sidebar: fixed width */}
        <div
          style={{
            width: collapsed ? '92px' : '224px',
            height: '100%',
            flexShrink: 0,
            transition: 'width 0.5s ease',
          }}
        >
          {collapsed ? <Navbar2 /> : <Navbar />}
        </div>

        {/* RightPanel: fills remaining space */}
        <div
          style={{
            flex: 1,
            height: '100%',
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