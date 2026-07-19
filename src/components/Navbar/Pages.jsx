'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import useSWR from 'swr';
import clsx from 'classnames';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function Pages() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const { data: unreadData } = useSWR(session ? '/api/tasks/unreadAssigned' : null, fetcher, {
    refreshInterval: 15000 // Poll every 15 seconds
  });
  const unreadCount = unreadData?.count || 0;

  const pages = [
    {
      id: 'mytasks',
      path: '/dashboard/pages/mytasks',
      label: 'My Tasks',
      icon: (
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    },
    {
      id: 'myteams',
      path: '/dashboard/pages/myteams',
      label: 'My Teams',
      icon: (
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
        </svg>
      )
    },
    {
      id: 'chat',
      path: '/dashboard/pages/chat',
      label: 'Chat',
      icon: (
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      )
    },
    {
      id: 'storage',
      path: '/dashboard/pages/storage',
      label: 'Storage',
      icon: (
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      )
    }
  ];

  if (isAdmin) {
    pages.push(
      {
        id: 'clients',
        path: '/dashboard/pages/clients',
        label: 'Clients',
        icon: (
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        )
      },
      {
        id: 'invoicing',
        path: '/dashboard/pages/invoicing',
        label: 'Invoicing',
        icon: (
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      },
      {
        id: 'organization',
        path: '/dashboard/pages/organization',
        label: 'Organization',
        icon: (
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        )
      }
    );
  }

  return (
    <div className="flex flex-col gap-1 pb-2">
      <div className="px-2 pb-1">
        <span className="text-[12px] font-medium text-[#1c1c1c]/50 uppercase">
          Pages
        </span>
      </div>

      {pages.map((page) => {
        const isActive = pathname === page.path;
        return (
          <button
            key={page.id}
            className={clsx(
              "relative flex w-full items-center gap-2 rounded-lg px-2 py-[5px] transition-all duration-300 hover:translate-x-1 focus:outline-none overflow-hidden",
              isActive
                ? "bg-[#f4f4f4] text-[#1c1c1c] font-medium"
                : "text-[#1c1c1c]/80 hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
            )}
            onClick={() => router.push(page.path)}
          >
            {/* Active Pill Indicator */}
            <div
              className={clsx(
                "absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r bg-[#1c1c1c] transition-transform duration-300",
                isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 origin-left"
              )}
            ></div>

            <div className="pl-1 flex items-center justify-between w-full pr-2">
              <div className="flex items-center gap-2">
                <span className="text-[#1c1c1c] opacity-80">{page.icon}</span>
                <span className="text-[14px] font-[500] font-inter">{page.label}</span>
              </div>
              {page.id === 'mytasks' && unreadCount > 0 && (
                <div className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
