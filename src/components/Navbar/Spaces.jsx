'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import clsx from 'clsx';
import { useToast } from '../../components/toast/ToastContext';
import useDialogStore from '../../store/useDialogStore';
import VerifyOwnershipModal from '../Modals/VerifyOwnershipModal';

export default function Spaces() {
  const [openSpaces, setOpenSpaces] = useState([]);
  const [spacesList, setSpacesList] = useState([]);
  const [projectsCache, setProjectsCache] = useState({});
  const [isCreating, setIsCreating] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [unreadData, setUnreadData] = useState({ total: 0, byProject: {}, byTask: {} });
  const [verifyModal, setVerifyModal] = useState({ isOpen: false, id: null, itemName: '' });
  const { showToast } = useToast();
  const { openDialog } = useDialogStore();
  
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const res = await fetch('/api/spaces');
        if (!res.ok) throw new Error('Failed to fetch spaces');
        const data = await res.json();
        setSpacesList(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching spaces:', error);
        setSpacesList([]);
      }
    };

    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/notifications/unread');
        if (res.ok) {
          const data = await res.json();
          setUnreadData(data);
        }
      } catch (error) {
        console.error('Error fetching unread:', error);
      }
    };

    fetchSpaces();
    fetchUnread();
  }, []);

  const sanitize = (str) => encodeURIComponent(str.trim().toLowerCase().replace(/\s+/g, '-'));

  const toggleSpace = async (id, isProjectClick = false) => {
    if (!isProjectClick) {
      setOpenSpaces((prev) => prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]);
    }
    if (!projectsCache[id]) {
      await fetchProjectsForSpace(id);
    }
  };

  const fetchProjectsForSpace = async (spaceId) => {
    try {
      const res = await fetch(`/api/projects?spaceId=${spaceId}`);
      if (!res.ok) throw new Error('Failed to fetch projects');
      const data = await res.json();
      setProjectsCache((prevCache) => ({ ...prevCache, [spaceId]: data }));
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleDeleteClick = (e, spaceId, spaceName) => {
    e.stopPropagation();
    setVerifyModal({ isOpen: true, id: spaceId, itemName: spaceName });
  };

  const handleVerifiedDelete = async (password) => {
    const { id } = verifyModal;
    try {
      const response = await fetch(`/api/spaces/deleteSpace/${id}`, { 
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (!response.ok) {
         const data = await response.json().catch(() => ({}));
         throw new Error(data.error || 'Failed to delete space');
      }

      setSpacesList((prev) => prev.filter((space) => space.id !== id));
      setVerifyModal({ isOpen: false, id: null, itemName: '' });
      showToast('Success', 'Space deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting space:', error);
      showToast('Error', error.message || 'Error deleting space', 'error');
    }
  };

  const handleCreateSpace = async () => {
    if (!newSpaceName.trim()) return;

    const res = await fetch('/api/spaces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: newSpaceName.trim() }),
    });

    if (res.ok) {
      const newSpace = await res.json();
      setSpacesList((prev) => [...prev, { ...newSpace, projects: [] }]);
      setNewSpaceName('');
      setIsCreating(false);
      showToast('Created', 'Space created successfully', 'success');
    } else {
      console.error('Error creating space:', await res.text());
      showToast('Error', 'Error creating space, try again', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-1 pb-2">
      <div className="flex items-center justify-between px-2 pb-1 group">
        <span className="text-[12px] font-medium text-[#1c1c1c]/50 uppercase">
          Spaces
        </span>
        {isAdmin && (
          <button
            onClick={() => setIsCreating(true)}
            className="rounded p-0.5 text-[#1c1c1c]/50 opacity-0 transition-opacity hover:bg-[#f4f4f4] hover:text-[#1c1c1c] focus:opacity-100 group-hover:opacity-100"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        {spacesList && spacesList.length > 0 ? (
          spacesList.map((space) => {
            const isOpen = openSpaces.includes(space.id);
            const spacePath = sanitize(space.label);
            const projects = projectsCache[space.id] || [];

            return (
              <div key={space.id} className="flex flex-col">
                <div
                  className="group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-[5px] transition-colors hover:bg-[#f4f4f4]"
                  onClick={() => toggleSpace(space.id)}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <svg
                      className={clsx("h-3 w-3 shrink-0 text-[#1c1c1c]/50 transition-transform", { "rotate-90": isOpen })}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <svg className="h-4 w-4 shrink-0 text-[#1c1c1c]/80" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                    </svg>
                    <span className="truncate text-[14px] font-[500] font-inter text-[#1c1c1c]">
                      {space.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                    {isAdmin && (
                      <button
                        onClick={(e) => handleDeleteClick(e, space.id, space.label)}
                        className="rounded p-[3px] text-[#1c1c1c]/40 transition-colors hover:bg-black/5 hover:text-red-500"
                        title="Delete space"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDialog('createProject', { spaceId: space.id });
                      }}
                      className="rounded p-[3px] text-[#1c1c1c]/40 transition-colors hover:bg-black/5 hover:text-[#1c1c1c]"
                      title="Create project"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-1 flex flex-col gap-1 border-l border-[#1c1c1c]/10 ml-[15px] pl-3">
                    <div className="px-2 pb-1 pt-1">
                      <span className="text-[11px] font-medium text-[#1c1c1c]/50 uppercase">Projects</span>
                    </div>
                    {projects.length > 0 ? (
                      projects.map((project) => {
                        const fullPath = `/dashboard/spaces/${spacePath}/${project.id}`;
                        const isActive = pathname === fullPath;
                        const unreadCount = unreadData.byProject[project.id] || 0;

                        return (
                          <div
                            key={project.id}
                            className={clsx(
                              "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-[5px] transition-all duration-300 hover:translate-x-1 overflow-hidden",
                              isActive
                                ? "bg-[#f4f4f4] text-[#1c1c1c] font-medium"
                                : "text-[#1c1c1c]/80 hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
                            )}
                            onClick={() => {
                              if (unreadCount > 0) {
                                fetch(`/api/notifications/markProjectRead?projectId=${project.id}`, { method: 'PATCH' });
                                setUnreadData(prev => ({
                                  ...prev,
                                  byProject: { ...prev.byProject, [project.id]: 0 }
                                }));
                              }
                              router.push(fullPath);
                            }}
                          >
                            <div
                              className={clsx(
                                "absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r bg-[#1c1c1c] transition-transform duration-300",
                                isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 origin-left"
                              )}
                            ></div>
                            <div className="pl-1 flex items-center gap-2">
                              <span className="text-[#1c1c1c] opacity-80">
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                </svg>
                              </span>
                              <span className="truncate text-[13px] font-[500] font-inter">{project.name}</span>
                            </div>
                            {unreadCount > 0 && (
                              <div className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-blue-500 px-1.5 text-[10px] font-bold text-white shrink-0">
                                {unreadCount}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="px-2 py-1 text-[12px] text-[#1c1c1c]/50">No projects available</div>
                    )}

                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openDialog('project');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-[5px] text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
                      >
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="truncate text-[13px] font-medium font-inter">Create Project</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="px-2 py-1 text-[13px] text-[#1c1c1c]/80">No spaces available</div>
        )}

        {isCreating && (
          <div className="flex w-full items-center gap-2 rounded-md px-2 py-1.5">
            <svg className="h-4 w-4 shrink-0 text-[#1c1c1c]/50" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
            </svg>
            <input
              type="text"
              autoFocus
              className="w-full bg-transparent text-[14px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/50"
              placeholder="New space name"
              value={newSpaceName}
              onChange={(e) => setNewSpaceName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateSpace();
                else if (e.key === 'Escape') { setNewSpaceName(''); setIsCreating(false); }
              }}
              onBlur={() => { setNewSpaceName(''); setIsCreating(false); }}
            />
          </div>
        )}
      </div>

      <VerifyOwnershipModal 
        isOpen={verifyModal.isOpen}
        onClose={() => setVerifyModal({ isOpen: false, id: null, itemName: '' })}
        onConfirm={handleVerifiedDelete}
        itemName={verifyModal.itemName}
        itemType="space"
      />
    </div>
  );
}
