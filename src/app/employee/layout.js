'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import useLoadingStore from '../../store/loadingStore';
import Loader from '../../components/loader/loader';
import { ToastProvider } from '../../components/toast/ToastContext'; // ✅ Make sure this path is correct

export default function RootLayout({ children }) {
  const { loading, setLoading } = useLoadingStore();
  const pathname = usePathname();

  useEffect(() => {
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
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
