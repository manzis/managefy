'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import '../styles/globals.css';
import useLoadingStore from '../store/loadingStore';
import Loader from '../components/loader/loader';
import { ToastProvider } from '../components/toast/ToastContext';
import { SessionProvider } from 'next-auth/react';

export default function RootLayout({ children }) {
  const { loading, setLoading } = useLoadingStore();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/login') return; // Skip simulated loader on login page

    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 700); // Simulating the loading duration
    return () => clearTimeout(timer); // Clean up the timer when the component unmounts or pathname changes
  }, [pathname]);

  return (
    <html lang="en">
      <head />
      <body>
        {/* Display loader while loading state is true */}
        {loading && <Loader />}

        {/* Wrap your application with ToastProvider */}
        <SessionProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
