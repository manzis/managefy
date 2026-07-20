'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import useSWR from 'swr';
import { 
  LayoutDashboard, Briefcase, CheckSquare, Users, 
  MessageSquare, HardDrive, UserPlus, FileText, 
  Building, Folder, ChevronRight, ChevronDown, Hash
} from 'lucide-react';
import clsx from 'clsx';
import { ActionMenu, ActionMenuGroup, ActionMenuItem } from '../../components/ui/ActionMenu';
import { useState, useEffect } from 'react';
import NameBadge from './NameBadge';

const sanitize = (str) => encodeURIComponent(str.trim().toLowerCase().replace(/\s+/g, '-'));
const fetcher = (url) => fetch(url).then((res) => res.json());
const CollapsibleSpaceItem = ({ space, closeMenu, router }) => {
  const [expanded, setExpanded] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleExpand = async (e) => {
    e.stopPropagation();
    if (!expanded && projects.length === 0) {
      setLoading(true);
      try {
        const res = await fetch(`/api/projects?spaceId=${space.id}`);
        if (res.ok) {
          const data = await res.json();
          setProjects(data || []);
        }
      } catch (error) {
        console.error('Failed to fetch projects', error);
      } finally {
        setLoading(false);
      }
    }
    setExpanded(!expanded);
  };

  return (
    <div className="flex flex-col">
      <button
        onClick={toggleExpand}
        className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-[13px] text-[#1c1c1c] transition-colors hover:bg-[#f4f4f4]"
      >
        <div className="flex items-center gap-2.5">
          <Folder className="w-3.5 h-3.5 text-[#1c1c1c]/50" />
          <span className="font-[450]">{space.label}</span>
        </div>
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-[#1c1c1c]/50" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-[#1c1c1c]/50" />
        )}
      </button>

      {expanded && (
        <div className="flex flex-col pl-6 mt-1 space-y-0.5">
          {loading ? (
            <div className="px-2 py-1 text-[11px] text-gray-400">Loading...</div>
          ) : projects.length > 0 ? (
            projects.map(project => (
              <button
                key={project.id}
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/dashboard/spaces/${sanitize(space.label)}/${project.id}`);
                  if (closeMenu) closeMenu();
                }}
                className="flex items-center gap-2 rounded-[4px] px-2 py-1 text-[12px] text-gray-500 hover:bg-[#f4f4f4] hover:text-[#1c1c1c] transition-colors text-left"
              >
                <Hash className="w-3 h-3 opacity-50" />
                <span className="truncate">{project.name}</span>
              </button>
            ))
          ) : (
            <div className="px-2 py-1 text-[11px] text-gray-400">No projects</div>
          )}
        </div>
      )}
    </div>
  );
};

export default function CollapsedNavbar({ toggleNavbar }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const [spaces, setSpaces] = useState([]);

  useEffect(() => {
    fetch('/api/spaces')
      .then(res => res.json())
      .then(data => setSpaces(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  const { data: unreadData } = useSWR(session ? '/api/tasks/unreadAssigned' : null, fetcher, {
    refreshInterval: 15000 // Poll every 15 seconds
  });
  const unreadCount = unreadData?.count || 0;

  const NavIcon = ({ icon: Icon, path, isActive, onClick, tooltip, badgeCount }) => (
    <button
      onClick={(e) => {
        if (onClick) onClick(e);
        else if (path) router.push(path);
      }}
      title={tooltip}
      className={clsx(
        "relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors group",
        isActive 
          ? "bg-[#f4f4f4] text-[#1c1c1c]" 
          : "text-[#1c1c1c]/50 hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
      <div className={clsx(
        "absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r bg-[#1c1c1c] transition-transform duration-300",
        isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
      )} />
      
      {badgeCount > 0 && (
        <div className="absolute -top-1 -right-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-sm border-2 border-white">
          {badgeCount > 99 ? '99+' : badgeCount}
        </div>
      )}
      
      {/* Tooltip on hover */}
      <div className="absolute left-12 rounded bg-black px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
        {tooltip}
      </div>
    </button>
  );

  return (
    <div className="fixed top-0 left-0 flex h-screen w-[64px] flex-col items-center border-r border-[#1c1c1c]/10 bg-white z-[100] py-4 gap-6">
      
      {/* Top Header Avatar */}
      <div className="flex w-full items-center justify-center pb-2 border-b border-[#1c1c1c]/10">
        <NameBadge collapsed={true} />
      </div>

      {/* Collapse Toggle */}
      <button 
        onClick={toggleNavbar}
        title="Expand sidebar"
        className="absolute -right-3 top-[50px] flex h-6 w-6 items-center justify-center rounded-full border border-[#1c1c1c]/10 bg-white shadow-sm text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c] z-50"
      >
        <ChevronRight className="h-[14px] w-[14px]" />
      </button>

      <div className="flex flex-col gap-3 w-full items-center flex-1 overflow-visible">
        {/* Dashboards */}
        <NavIcon 
          icon={LayoutDashboard} 
          path="/dashboard/overview/default" 
          isActive={pathname === '/dashboard/overview/default'} 
          tooltip="Default Dashboard" 
        />
        
        {isAdmin && (
          <NavIcon 
            icon={Briefcase} 
            path="/dashboard/overview/projects" 
            isActive={pathname.startsWith('/dashboard/overview/projects')} 
            tooltip="Projects Overview" 
          />
        )}

        <div className="w-8 h-px bg-[#1c1c1c]/10 my-1" />

        {/* Pages */}
        <NavIcon 
          icon={CheckSquare} 
          path="/dashboard/pages/mytasks" 
          isActive={pathname === '/dashboard/pages/mytasks'} 
          tooltip="My Tasks"
          badgeCount={unreadCount}
        />
        <NavIcon 
          icon={Users} 
          path="/dashboard/pages/myteams" 
          isActive={pathname === '/dashboard/pages/myteams'} 
          tooltip="My Teams" 
        />
        <NavIcon 
          icon={MessageSquare} 
          path="/dashboard/pages/chat" 
          isActive={pathname === '/dashboard/pages/chat'} 
          tooltip="Chat" 
        />
        <NavIcon 
          icon={HardDrive} 
          path="/dashboard/pages/storage" 
          isActive={pathname === '/dashboard/pages/storage'} 
          tooltip="Storage" 
        />

        {isAdmin && (
          <>
            <NavIcon 
              icon={UserPlus} 
              path="/dashboard/pages/clients" 
              isActive={pathname === '/dashboard/pages/clients'} 
              tooltip="Clients" 
            />
            <NavIcon 
              icon={FileText} 
              path="/dashboard/pages/invoicing" 
              isActive={pathname === '/dashboard/pages/invoicing'} 
              tooltip="Invoicing" 
            />
            <NavIcon 
              icon={Building} 
              path="/dashboard/pages/organization" 
              isActive={pathname === '/dashboard/pages/organization'} 
              tooltip="Organization" 
            />
          </>
        )}

        <div className="w-8 h-px bg-[#1c1c1c]/10 my-1" />

        {/* Spaces Dropdown */}
        <ActionMenu 
          align="left" 
          className="left-14 top-0 min-w-[200px]"
          trigger={
            <div>
              <NavIcon 
                icon={Folder} 
                isActive={pathname.includes('/spaces/')} 
                tooltip="Spaces" 
              />
            </div>
          }
        >
          <ActionMenuGroup title="Your Spaces">
            {spaces.length > 0 ? (
              spaces.map(space => (
                <CollapsibleSpaceItem 
                  key={space.id} 
                  space={space} 
                  router={router} 
                  // closeMenu will be automatically injected by ActionMenuGroup cloning if needed, 
                  // but we also rely on the cloned child props.
                />
              ))
            ) : (
              <div className="px-3 py-2 text-[12px] text-gray-500">No spaces available</div>
            )}
          </ActionMenuGroup>
        </ActionMenu>
      </div>

    </div>
  );
}
