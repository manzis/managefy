import { useState, useRef } from 'react';
import useSWR, { mutate } from 'swr';
import { Plus, Filter, ArrowDownUp, Search, Calendar, MoreHorizontal, Loader2, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import ConfirmationModal from '../../../../../../components/ConfirmationModal';
import Avatar from '../../../../../../components/ui/Avatar';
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

export default function FilesPage({ projectDetails }) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const filesApiUrl = `/api/projects/${projectDetails?.id}/files`;

  const { data: filesData, error: filesError } = useSWR(
    projectDetails?.id ? filesApiUrl : null,
    fetcher
  );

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
    <div className="w-full pb-10">

      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 text-gray-500">
          <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
          <button
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="hover:text-gray-900 transition-colors disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
          <button className="hover:text-gray-900 transition-colors"><Filter className="w-4 h-4" /></button>
          <button className="hover:text-gray-900 transition-colors"><ArrowDownUp className="w-4 h-4" /></button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-full text-sm outline-none focus:border-gray-300"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">/</span>
        </div>
      </div>

      {/* Files Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="pb-4 w-12 px-4"><input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black" /></th>
              <th className="pb-4 text-[12px] font-semibold text-gray-400">Activity</th>
              <th className="pb-4 text-[12px] font-semibold text-gray-400">Uploader</th>
              <th className="pb-4 text-[12px] font-semibold text-gray-400">File Size</th>
              <th className="pb-4 text-[12px] font-semibold text-gray-400">Upload Time</th>
              <th className="pb-4 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {!filesData && !filesError && (
              <tr>
                <td colSpan="6" className="py-8 text-center text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                  Loading files...
                </td>
              </tr>
            )}
            {Array.isArray(filesData) && filesData.length === 0 && (
              <tr>
                <td colSpan="6" className="py-8 text-center text-gray-400 text-sm">
                  No files found for this project.
                </td>
              </tr>
            )}
            {Array.isArray(filesData) && filesData
              .filter(row => row.name?.toLowerCase().includes(searchQuery.toLowerCase()) || row.uploaderName?.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((row) => (
                <tr key={row.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group">
                  <td className="py-4 px-4">
                    <input type="checkbox" checked={row.checked || false} readOnly className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black accent-black" />
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100/50 flex items-center justify-center text-gray-400 border border-gray-100 flex-shrink-0">
                        {row.icon === 'pdf' ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                        ) : row.icon === 'jpg' || row.icon === 'png' ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path></svg>
                        )}
                      </div>
                      <a href={row.url} target="_blank" rel="noopener noreferrer" className="text-[13px] font-medium text-gray-900 hover:underline truncate max-w-[200px]" title={row.name}>{row.name}</a>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                        <Avatar src={row.avatar?.startsWith('http') ? row.avatar : row.avatar ? `/${row.avatar}` : null} name={row.uploader} />
                      </div>
                      <span className="text-[13px] font-medium text-gray-900">{row.uploader}</span>
                    </div>
                  </td>
                  <td className="py-4 text-[13px] text-gray-600 font-medium">{formatBytes(row.sizeBytes)}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-[13px] font-medium">{row.time ? formatDistanceToNow(parseLocalTime(row.time), { addSuffix: true }) : 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => setFileToDelete(row)}
                      className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-2 mt-8 w-full">
        <button className="flex-1 py-1.5 rounded-full border border-gray-200 bg-[#FAFAFA] text-[13px] font-semibold text-gray-900 hover:bg-gray-100 transition-colors">1</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">2</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">3</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">4</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">5</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors flex justify-center items-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors flex justify-center items-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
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