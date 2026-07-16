import { useState, useRef } from 'react';
import useSWR, { mutate } from 'swr';
import { Download, Upload, Loader2, Trash2, FileText, CheckCircle2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import ConfirmationModal from '../../../../../../components/ConfirmationModal';
import Avatar from '../../../../../../components/ui/Avatar';

const timelineData = [
  { id: 1, text: "You have a bug that needs to be fixed.", time: "Just now", user: "/avatar/user1.png" },
  { id: 2, text: "Released a new version", time: "59 minutes ago", user: "/avatar/user2.png" },
  { id: 3, text: "Submitted a bug", time: "12 hours ago", user: "/avatar/user3.png" },
];

const fetcher = (url) => fetch(url).then((res) => res.json());

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return 'Unknown Size';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const spendings = [
  { id: 1, manager: "ByeWind", avatar: "/avatar/user1.png", date: "Jun 24, 2026", amount: "$942.00", status: "In Progress", statusColor: "text-purple-500", dotColor: "bg-purple-500" },
  { id: 2, manager: "Natali Craig", avatar: "/avatar/user2.png", date: "Mar 10, 2026", amount: "$881.00", status: "Complete", statusColor: "text-green-500", dotColor: "bg-green-500" },
  { id: 3, manager: "Drew Cano", avatar: "/avatar/user3.png", date: "Nov 10, 2026", amount: "$409.00", status: "Pending", statusColor: "text-blue-500", dotColor: "bg-blue-500" },
];

export default function OverviewPage({ projectDetails }) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const filesApiUrl = `/api/projects/${projectDetails?.id}/files`;

  const { data: filesData, error: filesError } = useSWR(
    projectDetails?.id ? filesApiUrl : null, 
    fetcher
  );

  const latestFiles = Array.isArray(filesData) ? filesData.slice(0, 5) : [];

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
              <span className="px-3 py-1 bg-blue-100 text-blue-600 font-semibold text-sm rounded-full">
                In Progress
              </span>
              <span className="text-gray-400 text-sm">/</span>
              <span className="font-bold text-gray-900">51%</span>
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
            <span className="text-xl font-bold text-gray-900">29 Jan, 2026</span>
          </div>

          <div className="w-px h-12 bg-gray-100 hidden md:block"></div>

          <div className="flex flex-col gap-3 min-w-[160px]">
            <span className="text-[13px] font-medium text-gray-500">Budget Spent</span>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xl font-bold text-gray-900">$15,000</span>
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center overflow-hidden">
                    <Avatar src="/avatar/user1.png" name="User 1" />
                </div>
                <div className="w-8 h-8 rounded-full bg-orange-100 border-2 border-white flex items-center justify-center overflow-hidden">
                    <Avatar src="/avatar/user2.png" name="User 2" />
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-semibold text-gray-600">
                  +3
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Timeline */}
        <div className="bg-[#FAFAFA] rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-6">What's on the road?</h3>
          
          {/* Calendar Strip */}
          <div className="flex justify-between items-center mb-8 px-2">
            {['SU\n22', 'Mo\n23', 'Tu\n24', 'We\n25', 'Th\n26', 'Fr\n27', 'Sa\n28'].map((day, idx) => {
              const [d, n] = day.split('\n');
              const isActive = d === 'Mo';
              return (
                <div key={idx} className={`flex flex-col items-center justify-center w-10 h-12 rounded-xl ${isActive ? 'bg-black text-white' : 'text-gray-400'}`}>
                  <span className={`text-[11px] ${isActive ? 'font-medium' : ''}`}>{d}</span>
                  <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-gray-900'}`}>{n}</span>
                </div>
              );
            })}
          </div>

          {/* Timeline List */}
          <div className="flex flex-col relative pl-4">
            <div className="absolute left-[27px] top-4 bottom-4 w-px bg-gray-200"></div>
            {timelineData.map((item, idx) => (
              <div key={item.id} className="flex gap-4 relative mb-6 last:mb-0">
                <div className="relative z-10 w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                   {item.icon ? (
                      <div className="w-5 h-5 rounded-full bg-blue-400"></div>
                   ) : (
                      <Avatar src={item.user} name="User" />
                   )}
                </div>
                <div className="flex flex-col pt-1">
                  <span className="text-[13px] font-semibold text-gray-900">{item.text}</span>
                  <span className="text-[12px] text-gray-400">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Files */}
        <div className="bg-[#FAFAFA] rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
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
                    {formatBytes(file.sizeBytes)} / {file.time ? formatDistanceToNow(new Date(file.time), { addSuffix: true }) : 'Unknown'} / {file.uploader}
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
      <div className="bg-[#FAFAFA] rounded-[24px] p-6 lg:p-8 flex flex-col border border-gray-100">
        <h3 className="text-sm font-bold text-gray-900 mb-6">Project Spendings</h3>
        
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Manager</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Date</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Amount</th>
                <th className="pb-3 text-[12px] font-semibold text-gray-400 px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {spendings.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                         <Avatar src={row.avatar} name={row.manager} />
                      </div>
                      <span className="text-[13px] font-medium text-gray-900">{row.manager}</span>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-[13px] text-gray-600 font-medium">{row.date}</td>
                  <td className="py-4 px-2 text-[13px] font-semibold text-gray-900">{row.amount}</td>
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${row.dotColor}`}></div>
                      <span className={`text-[13px] font-medium ${row.statusColor}`}>{row.status}</span>
                    </div>
                  </td>
                </tr>
              ))}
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
