'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import clsx from 'classnames';

export default function Overview() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const isDefaultActive = pathname === '/dashboard/overview/default';
  const isProjectsActive = pathname.startsWith('/dashboard/overview/projects');

  return (
    <div className="flex flex-col gap-1 pb-2">
      <div className="px-2 pb-1">
        <span className="text-[12px] font-medium text-[#1c1c1c]/50 uppercase">
          Dashboards
        </span>
      </div>

      {/* Default Dashboard Button */}
      <button
        className={clsx(
          "relative flex w-full items-center gap-2 rounded-lg px-2 py-[5px] transition-all duration-300 hover:translate-x-1 focus:outline-none overflow-hidden",
          isDefaultActive
            ? "bg-[#f4f4f4] text-[#1c1c1c] font-medium"
            : "text-[#1c1c1c]/80 hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
        )}
        onClick={() => router.push("/dashboard/overview/default")}
      >
        <div
          className={clsx(
            "absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r bg-[#1c1c1c] transition-transform duration-300",
            isDefaultActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 origin-left"
          )}
        ></div>
        <div className="pl-1 flex items-center gap-2">
          <span className="text-[#1c1c1c] opacity-80">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </span>
          <span className="text-[14px] font-[500] font-inter">Default</span>
        </div>
      </button>

      {/* Projects Overview Button (Admin Only) */}
      {isAdmin && (
        <button
          className={clsx(
            "relative flex w-full items-center gap-2 rounded-lg px-2 py-[5px] transition-all duration-300 hover:translate-x-1 focus:outline-none overflow-hidden",
            isProjectsActive
              ? "bg-[#f4f4f4] text-[#1c1c1c] font-medium"
              : "text-[#1c1c1c]/80 hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
          )}
          onClick={() => router.push("/dashboard/overview/projects")}
        >
          <div
            className={clsx(
              "absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r bg-[#1c1c1c] transition-transform duration-300",
              isProjectsActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 origin-left"
            )}
          ></div>
          <div className="pl-1 flex items-center gap-2">
            <span className="text-[#1c1c1c] opacity-80">
              <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </span>
            <span className="text-[14px] font-[500] font-inter">Projects</span>
          </div>
        </button>
      )}
    </div>
  );
}
