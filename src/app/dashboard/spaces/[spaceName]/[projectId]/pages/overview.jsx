import { useState, useRef, useMemo } from 'react';
import useSWR, { mutate } from 'swr';
import { Download, Loader2, Trash2 } from 'lucide-react';
import { formatDistanceToNow, format, startOfWeek, addDays, isSameDay, parseISO, differenceInDays, differenceInHours } from 'date-fns';
import ConfirmationModal from '../../../../../../components/ConfirmationModal';
import Avatar from '../../../../../../components/ui/Avatar';
import { useSession } from 'next-auth/react';
import { parseLocalTime } from '../../../../../../util/parseLocalTime';

const fetcher = (url) => fetch(url).then((res) => res.json());

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return 'Unknown Size';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export default function OverviewPage({ projectDetails }) {
  const { data: session } = useSession();
  const isEmployee = session?.user?.role === 'employee';
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const filesApiUrl = `/api/projects/${projectDetails?.id}/files`;
  const activitiesApiUrl = `/api/projects/${projectDetails?.id}/activities`;
  const budgetApiUrl = `/api/projects/${projectDetails?.id}/budget`;

  const { data: filesData, error: filesError } = useSWR(projectDetails?.id ? filesApiUrl : null, fetcher);
  const { data: activitiesData } = useSWR(projectDetails?.id ? activitiesApiUrl : null, fetcher);
  const { data: budgetData } = useSWR(projectDetails?.id && !isEmployee ? budgetApiUrl : null, fetcher);

  const latestFiles = Array.isArray(filesData) ? filesData.slice(0, 5) : [];

  // Filter activities based on selectedDate and take the top 3
  const filteredActivities = useMemo(() => {
    if (!Array.isArray(activitiesData)) return [];
    const filtered = activitiesData.filter(act => isSameDay(parseLocalTime(act.time), selectedDate));
    return filtered.slice(0, 3);
  }, [activitiesData, selectedDate]);

  // Calculate project due date based on tasks
  const maxDueDate = useMemo(() => {
    if (!projectDetails?.tasks || projectDetails.tasks.length === 0) return null;
    const dates = projectDetails.tasks
      .map(t => t.end_date ? parseLocalTime(t.end_date) : null)
      .filter(d => d !== null);
    if (dates.length === 0) return null;
    return new Date(Math.max(...dates));
  }, [projectDetails]);

  // Compute spendings data dynamically
  const spendingsData = useMemo(() => {
    if (!projectDetails?.tasks) return [];
    
    return projectDetails.tasks.map(task => {
      // Find main assignee
      const assignee = task.task_assignees?.[0];
      const managerName = assignee?.users?.name || 'Unassigned';
      const avatar = assignee?.users?.avatar || '/avatar/default-avatar.png';
      
      // Compute Time Spent
      let timeSpent = '0h';
      if (assignee?.assigned_on) {
        const start = parseLocalTime(assignee.assigned_on);
        const end = task.status === 'Completed' ? (task.updated_at ? parseLocalTime(task.updated_at) : new Date()) : new Date();
        const days = differenceInDays(end, start);
        const hours = differenceInHours(end, start) % 24;
        if (days > 0) {
          timeSpent = `${days}d ${hours}h`;
        } else if (hours > 0) {
          timeSpent = `${hours}h`;
        }
      }

      // Compute task budget sum
      let budgetAmount = 'Unknown';
      if (task.task_budgets && task.task_budgets.length > 0 && !isEmployee) {
        const sum = task.task_budgets.reduce((acc, curr) => acc + curr.amount, 0);
        budgetAmount = `$${sum.toLocaleString()}`;
      } else if (task.task_budgets && task.task_budgets.length === 0 && !isEmployee) {
        budgetAmount = 'Unknown';
      }

      // Determine Status color
      const statusText = task.status || 'Pending';
      let statusColor = "text-blue-500";
      let dotColor = "bg-blue-500";
      if (statusText === 'In Progress') {
        statusColor = "text-purple-500";
        dotColor = "bg-purple-500";
      } else if (statusText === 'Completed') {
        statusColor = "text-green-500";
        dotColor = "bg-green-500";
      } else if (statusText === 'To Do' || statusText === 'Pending') {
        statusColor = "text-gray-500";
        dotColor = "bg-gray-500";
      }

      return {
        id: task.id,
        taskName: task.name,
        manager: managerName,
        avatar: avatar,
        date: task.updated_at ? format(parseLocalTime(task.updated_at), 'MMM dd, yyyy') : 'No Date',
        amount: budgetAmount,
        time: timeSpent,
        status: statusText,
        statusColor,
        dotColor
      };
    });
  }, [projectDetails, isEmployee]);

  // Compute unique task assignees for the project
  const projectAssignees = useMemo(() => {
    if (!projectDetails?.tasks) return [];
    const uniqueUsers = new Map();
    projectDetails.tasks.forEach(task => {
      task.task_assignees?.forEach(assignee => {
        if (assignee.users && !uniqueUsers.has(assignee.users.name)) {
          uniqueUsers.set(assignee.users.name, assignee.users);
        }
      });
    });
    return Array.from(uniqueUsers.values());
  }, [projectDetails]);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('files', file);
    });

    try {
      const res = await fetch(`/api/projects/${projectDetails.id}/files`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        mutate(filesApiUrl);
      } else {
        console.error('File upload failed');
      }
    } catch (err) {
      console.error('Error uploading file:', err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    try {
      const res = await fetch(`/api/projects/${projectDetails.id}/files`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: fileToDelete.id })
      });
      if (res.ok) {
        mutate(filesApiUrl);
      } else {
        console.error('File deletion failed');
      }
    } catch (err) {
      console.error('Error deleting file:', err);
    } finally {
      setFileToDelete(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      
      {/* Top KPI Section */}
      <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100 relative overflow-hidden">
        
        {/* SnowUI Logo mock */}
        <div className="absolute top-6 right-6">
          <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
             {/* Replace with actual SnowUI SVG if available */}
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L12 22M2 12L22 12M4.92893 4.92893L19.0711 19.0711M4.92893 19.0711L19.0711 4.92893" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
             </svg>
          </div>
        </div>

        <div className="flex flex-col mb-8 gap-2">
          <h2 className="text-xl font-bold text-gray-900">{projectDetails?.name || 'Project Overview'}</h2>
          {projectDetails?.description && (
            <p className="text-[14px] text-gray-500 leading-relaxed max-w-3xl">
              {projectDetails.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-y-8 gap-x-12 lg:gap-x-20">
          <div className="flex flex-col gap-3 min-w-[140px]">
            <span className="text-[13px] font-medium text-gray-500">Status</span>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 font-semibold text-sm rounded-full ${
                (projectDetails?.tasks || []).length > 0 && (projectDetails?.tasks || []).every(t => t.status === 'Completed')
                  ? 'bg-green-100 text-green-600'
                  : (projectDetails?.tasks || []).some(t => t.status === 'Completed' || t.status === 'In Progress')
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {(projectDetails?.tasks || []).length > 0 && (projectDetails?.tasks || []).every(t => t.status === 'Completed')
                  ? 'Completed'
                  : (projectDetails?.tasks || []).some(t => t.status === 'Completed' || t.status === 'In Progress')
                  ? 'In Progress'
                  : 'Pending'}
              </span>
              <span className="text-gray-400 text-sm">/</span>
              <span className="font-bold text-gray-900">
                {projectDetails?.tasks?.length > 0 
                  ? Math.round((projectDetails.tasks.filter(t => t.status === 'Completed').length / projectDetails.tasks.length) * 100)
                  : 0}%
              </span>
            </div>
          </div>

          <div className="w-px h-12 bg-gray-100 hidden md:block"></div>

          <div className="flex flex-col gap-3 min-w-[120px]">
            <span className="text-[13px] font-medium text-gray-500">Total Tasks</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-gray-900">{projectDetails?.total_tasks || 0}</span>
              <span className="text-gray-400 font-medium">Tasks</span>
            </div>
          </div>

          <div className="w-px h-12 bg-gray-100 hidden md:block"></div>

          <div className="flex flex-col gap-3 min-w-[120px]">
            <span className="text-[13px] font-medium text-gray-500">Due Date</span>
            <span className="text-xl font-bold text-gray-900">
              {maxDueDate ? format(maxDueDate, 'dd MMM, yyyy') : 'No Due Date'}
            </span>
          </div>

          <div className="w-px h-12 bg-gray-100 hidden md:block"></div>

          <div className="flex flex-col gap-3 min-w-[160px]">
            <span className="text-[13px] font-medium text-gray-500">Budgets</span>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xl font-bold text-gray-900">
                {isEmployee ? 'Unknown' : budgetData?.amount ? `$${budgetData.amount.toLocaleString()}` : 'Undefined'}
              </span>
              <div className="flex -space-x-2">
                {projectAssignees.slice(0, 3).map((user, idx) => (
                  <div key={idx} className="w-8 h-8 rounded-full bg-blue-50 border-2 border-white flex items-center justify-center overflow-hidden">
                      <Avatar src={user.avatar || '/avatar/default-avatar.png'} name={user.name || 'User'} />
                  </div>
                ))}
                {projectAssignees.length > 3 && (
                  <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-semibold text-gray-600 z-10">
                    +{projectAssignees.length - 3}
                  </div>
                )}
                {projectAssignees.length === 0 && (
                  <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center overflow-hidden">
                      <Avatar src="/avatar/default-avatar.png" name="Unknown" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Timeline */}
        <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-6">What's on the road?</h3>
          
          {/* Calendar Strip */}
          <div className="flex overflow-x-auto justify-between items-center mb-8 px-2 pb-2 gap-2 scrollbar-hide">
            {Array.from({ length: 7 }).map((_, idx) => {
              const d = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), idx);
              const isActive = isSameDay(d, selectedDate);
              return (
                <button 
                  key={idx} 
                  onClick={() => setSelectedDate(d)}
                  className={`flex flex-col items-center justify-center w-10 h-12 rounded-xl flex-shrink-0 transition-colors ${isActive ? 'bg-black text-white' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                  <span className={`text-[11px] ${isActive ? 'font-medium' : ''}`}>{format(d, 'EE')}</span>
                  <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-gray-900'}`}>{format(d, 'd')}</span>
                </button>
              );
            })}
          </div>

          {/* Timeline List */}
          <div className="flex flex-col relative pl-4 flex-1">
            <div className="absolute left-[27px] top-4 bottom-4 w-px bg-gray-200"></div>
            {filteredActivities.length === 0 ? (
              <div className="flex items-center justify-center h-full text-[13px] text-gray-400">
                No updates for {format(selectedDate, 'MMM d')}.
              </div>
            ) : (
              filteredActivities.map((item) => (
                <div key={item.id} className="flex gap-4 relative mb-6 last:mb-0">
                  <div className="relative z-10 w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                     <Avatar src={item.avatar} name={item.user} />
                  </div>
                  <div className="flex flex-col pt-1 w-full overflow-hidden">
                    <span className="text-[13px] font-semibold text-gray-900 truncate" title={item.message}>{item.message}</span>
                    <span className="text-[12px] text-gray-400">
                      {formatDistanceToNow(parseLocalTime(item.time), { addSuffix: true })} by {item.user}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest Files */}
        <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-6">Latest Files</h3>
          
          <div className="flex flex-col gap-4 flex-1">
            {!filesData && !filesError && (
              <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
            )}
            {latestFiles.map((file) => (
              <div key={file.id} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-100/50 flex items-center justify-center text-gray-400 border border-gray-100 flex-shrink-0">
                   {file.icon === 'pdf' ? (
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                   ) : file.icon === 'jpg' || file.icon === 'png' ? (
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                   ) : (
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                   )}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-[13px] font-semibold text-gray-900 truncate" title={file.name}>{file.name}</span>
                  <span className="text-[11px] text-gray-400 truncate">
                    {formatBytes(file.sizeBytes)} / {file.time ? formatDistanceToNow(parseLocalTime(file.time), { addSuffix: true }) : 'Unknown'} / {file.uploader}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {file.downloadable && file.url && (
                    <a href={file.url} download target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                  <button 
                    onClick={() => setFileToDelete(file)}
                    className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {latestFiles.length === 0 && filesData && (
              <span className="text-[13px] text-gray-400">No files uploaded yet.</span>
            )}
          </div>

          <div className="mt-6 p-4 rounded-xl border-2 border-dashed border-gray-200 bg-white flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="text-[13px] text-gray-400 font-medium">Drop files here or upload files</span>
            <input 
              type="file" 
              multiple 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 text-[13px] font-semibold rounded-lg transition-colors flex items-center gap-2"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>

      </div>

      {/* Spendings Table */}
      <div className="bg-white rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        <h3 className="text-sm font-bold text-gray-900 mb-6">Project Spendings</h3>
        
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Manager</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Date</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Time / Amount</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {spendingsData.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-2">
                    <div className="flex flex-col gap-2">
                      <span className="text-[13px] font-semibold text-gray-900 line-clamp-1" title={row.taskName}>{row.taskName}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                           <Avatar src={row.avatar} name={row.manager} />
                        </div>
                        <span className="text-[11px] font-medium text-gray-500">{row.manager}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-[13px] text-gray-600 font-medium">{row.date}</td>
                  <td className="py-4 px-2">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-gray-900">{row.amount}</span>
                      <span className="text-[11px] text-gray-400">{row.time}</span>
                    </div>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${row.dotColor}`}></div>
                      <span className={`text-[13px] font-medium ${row.statusColor}`}>{row.status}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {spendingsData.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-[13px] text-gray-400">
                    No tasks found in this project.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal 
        isOpen={!!fileToDelete}
        onClose={() => setFileToDelete(null)}
        onConfirm={handleDeleteFile}
        title="Delete File"
        message={`Are you sure you want to delete "${fileToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete File"
      />
    </div>
  );
}
