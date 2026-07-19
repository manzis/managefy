'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Folder, FileText, Search, Plus, Upload, 
  MoreVertical, Download, Link as LinkIcon, 
  Trash2, ShieldAlert, Shield, FolderOpen, ArrowLeft, Edit2, Info, Copy, Scissors, ClipboardPaste
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../../../../components/toast/ToastContext';
import { useSession } from 'next-auth/react';

export default function StoragePage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('drive'); // 'drive' or 'system'
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [systemFiles, setSystemFiles] = useState([]);
  
  const [currentFolder, setCurrentFolder] = useState(null); // null means root
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const fileInputRef = useRef(null);
  const [uploadAsSecure, setUploadAsSecure] = useState(false);

  // Modal states
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [folderData, setFolderData] = useState({ name: '', is_secure: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Rename & Action states
  const [activeDropdown, setActiveDropdown] = useState(null); // 'file-123' or 'folder-456'
  const [fileToRename, setFileToRename] = useState(null);
  const [folderToRename, setFolderToRename] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [folderInfo, setFolderInfo] = useState(null);
  const [newFileName, setNewFileName] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [clipboard, setClipboard] = useState({ action: null, file: null, type: null }); // type: 'file' | 'folder'

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (activeTab === 'drive') {
      fetchDriveContents(currentFolder);
    } else {
      fetchSystemFiles();
    }
  }, [activeTab, currentFolder]);

  const fetchDriveContents = async (folderId) => {
    setLoading(true);
    try {
      const folderRes = await fetch(`/api/storage/folders${folderId ? `?parent_id=${folderId}` : ''}`);
      const fileRes = await fetch(`/api/storage/files${folderId ? `?folder_id=${folderId}` : ''}`);
      
      const [folderData, fileData] = await Promise.all([folderRes.json(), fileRes.json()]);
      
      if (!folderRes.ok) throw new Error(folderData.error);
      if (!fileRes.ok) throw new Error(fileData.error);
      
      setFolders(folderData || []);
      setFiles(fileData || []);
    } catch (err) {
      console.error(err);
      showToast?.('Error', 'Failed to fetch storage contents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/storage/system-files`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSystemFiles(data || []);
    } catch (err) {
      console.error(err);
      showToast?.('Error', 'Failed to fetch system files', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/storage/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: folderData.name,
          is_secure: folderData.is_secure,
          parent_id: currentFolder || null
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'Folder created', 'success');
      setIsNewFolderModalOpen(false);
      setFolderData({ name: '', is_secure: false });
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to create folder', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;
    
    // Check if we are inside a secure folder, to mark files as secure
    // (Assuming we might want to carry over folder security, for now we just upload)
    
    const formData = new FormData();
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('files', selectedFiles[i]);
    }
    if (currentFolder) formData.append('folder_id', currentFolder);
    if (uploadAsSecure) formData.append('is_secure', 'true');
    
    try {
      showToast?.('Info', 'Uploading files...', 'info');
      const res = await fetch('/api/storage/files', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'Files uploaded', 'success');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to upload files', 'error');
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRenameFile = async (e) => {
    e.preventDefault();
    if (!fileToRename || !newFileName) return;
    setIsRenaming(true);
    try {
      const res = await fetch(`/api/storage/files/${fileToRename.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newName: newFileName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'File renamed successfully', 'success');
      setFileToRename(null);
      setNewFileName('');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to rename file', 'error');
    } finally {
      setIsRenaming(false);
    }
  };

  const handleRenameFolder = async (e) => {
    e.preventDefault();
    if (!folderToRename || !newFolderName) return;
    setIsRenaming(true);
    try {
      const res = await fetch(`/api/storage/folders/${folderToRename.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newName: newFolderName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'Folder renamed successfully', 'success');
      setFolderToRename(null);
      setNewFolderName('');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to rename folder', 'error');
    } finally {
      setIsRenaming(false);
    }
  };

  const handleDeleteFile = async (id) => {
    if (!confirm('Are you sure you want to delete this file? This cannot be undone.')) return;
    
    try {
      const res = await fetch(`/api/storage/files/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'File deleted successfully', 'success');
      if (clipboard.file?.id === id) setClipboard({ action: null, file: null });
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to delete file', 'error');
    }
  };

  const handleDeleteFolder = async (id) => {
    if (!confirm('Are you sure you want to delete this folder and ALL its contents? This cannot be undone.')) return;
    
    try {
      const res = await fetch(`/api/storage/folders/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', 'Folder deleted successfully', 'success');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to delete folder', 'error');
    }
  };

  const handleToggleFilePrivacy = async (file) => {
    try {
      const res = await fetch(`/api/storage/files/${file.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_secure: !file.is_secure })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', `File is now ${!file.is_secure ? 'Private' : 'Public'}`, 'success');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to update privacy', 'error');
    }
  };

  const handleToggleFolderPrivacy = async (folder) => {
    try {
      const res = await fetch(`/api/storage/folders/${folder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_secure: !folder.is_secure })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', `Folder is now ${!folder.is_secure ? 'Private' : 'Public'}`, 'success');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to update privacy', 'error');
    }
  };

  const handlePaste = async () => {
    if (!clipboard.file || !clipboard.action || !clipboard.type) return;
    
    // Check if moving folder into itself
    if (clipboard.type === 'folder' && clipboard.file.id === currentFolder) {
      showToast?.('Error', 'Cannot move a folder into itself', 'error');
      return;
    }

    try {
      showToast?.('Info', `${clipboard.action === 'cut' ? 'Moving' : 'Copying'} ${clipboard.type}...`, 'info');
      const endpoint = clipboard.type === 'folder' ? '/api/storage/folders/action' : '/api/storage/files/action';
      const body = {
        action: clipboard.action,
        destinationFolderId: currentFolder || null
      };
      if (clipboard.type === 'folder') body.folderId = clipboard.file.id;
      else body.fileId = clipboard.file.id;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast?.('Success', `${clipboard.type === 'folder' ? 'Folder' : 'File'} ${clipboard.action === 'cut' ? 'moved' : 'copied'} successfully`, 'success');
      if (clipboard.action === 'cut') {
        setClipboard({ action: null, file: null, type: null }); // clear if moved
      }
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to perform action', 'error');
    }
  };

  const handleDragStart = (e, file) => {
    e.dataTransfer.setData('application/json', JSON.stringify(file));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-black', 'bg-gray-50');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-black', 'bg-gray-50');
  };

  const handleDrop = async (e, destFolderId) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-black', 'bg-gray-50');
    
    try {
      const data = e.dataTransfer.getData('application/json');
      if (!data) return;
      
      const file = JSON.parse(data);
      if (!file || !file.id) return;

      showToast?.('Info', 'Moving file...', 'info');
      const res = await fetch('/api/storage/files/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cut',
          fileId: file.id,
          destinationFolderId: destFolderId
        })
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      
      showToast?.('Success', 'File moved successfully', 'success');
      fetchDriveContents(currentFolder);
    } catch (err) {
      showToast?.('Error', err.message || 'Failed to move file', 'error');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast?.('Success', 'Link copied to clipboard', 'success');
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  return (
    <div className="flex flex-col w-full h-full bg-white overflow-hidden text-sm">
      {/* Top Header */}
      <div className="flex-none flex items-center justify-between px-8 py-6 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Storage Management</h1>
        <div className="flex gap-2 p-1 bg-gray-50/80 rounded-xl border border-gray-100">
          <button 
            onClick={() => { setActiveTab('drive'); setCurrentFolder(null); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'drive' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
          >
            My Drive
          </button>
          <button 
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'system' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
          >
            System Files
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex-none flex items-center justify-between px-8 py-4 bg-white border-b border-gray-50">
        <div className="flex items-center gap-3">
          {activeTab === 'drive' && currentFolder && (
            <button 
              onClick={() => setCurrentFolder(null)} // In a real app we'd track path hierarchy, this just goes to root
              className="flex items-center gap-1.5 px-3 py-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors mr-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50/80 border border-gray-100 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-black transition-all placeholder:text-gray-400"
            />
          </div>
        </div>
        
        {activeTab === 'drive' && isAdmin && (
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              multiple 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={() => setIsNewFolderModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-gray-700 bg-white border border-gray-100 rounded-full hover:bg-gray-50 transition-colors font-medium text-xs"
            >
              <FolderPlus className="w-4 h-4" /> New Folder
            </button>
            {clipboard.file && (
              <button 
                onClick={handlePaste}
                className="flex items-center gap-1.5 px-4 py-2 text-gray-700 bg-emerald-50 border border-emerald-100 rounded-full hover:bg-emerald-100 transition-colors font-medium text-xs text-emerald-700"
              >
                <ClipboardPaste className="w-4 h-4" /> Paste {clipboard.action === 'cut' ? '(Move)' : '(Copy)'}
              </button>
            )}
            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-gray-100">
              <input 
                type="checkbox" 
                checked={uploadAsSecure}
                onChange={(e) => setUploadAsSecure(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-black focus:ring-black accent-black"
              />
              <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                Private <ShieldAlert className="w-3 h-3 text-amber-500" />
              </span>
            </label>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-4 py-2 text-white bg-black rounded-full hover:bg-gray-800 transition-colors font-medium text-xs"
            >
              <Upload className="w-4 h-4" /> Upload
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area - Split if fileInfo is active */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side (Files/Folders Grid) */}
        <div className={`flex-1 overflow-auto px-8 py-6 bg-gray-50/30 ${fileInfo ? 'hidden md:block' : ''}`}>
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading...</div>
        ) : activeTab === 'drive' ? (
          <div className="space-y-8">
            {/* Folders Section */}
            {folders.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Folders</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {folders.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map(f => (
                    <div 
                      key={f.id} 
                      onClick={() => setCurrentFolder(f.id)}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, f.id)}
                      className="group relative flex items-center p-3 bg-white border border-gray-100 rounded-2xl hover:border-gray-300 cursor-pointer transition-colors"
                    >
                      <div className={`p-2 rounded-xl mr-3 ${f.is_secure ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-blue-500'}`}>
                        {f.is_secure ? <ShieldAlert className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h4 className="font-semibold text-gray-900 truncate text-[13px]">{f.name}</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">{f._count?.files || 0} files</p>
                      </div>
                      {isAdmin && (
                        <div className="relative ml-2">
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setActiveDropdown(activeDropdown === `folder-${f.id}` ? null : `folder-${f.id}`); 
                            }}
                            className="text-gray-400 hover:text-gray-900 p-1 opacity-0 group-hover:opacity-100 transition-opacity rounded-md"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          
                          {activeDropdown === `folder-${f.id}` && (
                          <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10 py-1" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => { setActiveDropdown(null); setFolderToRename(f); setNewFolderName(f.name); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                            >
                              <Edit2 className="w-3.5 h-3.5" /> Rename
                            </button>
                            <button 
                              onClick={() => { setActiveDropdown(null); setClipboard({ action: 'cut', type: 'folder', file: f }); showToast?.('Info', 'Folder cut to clipboard', 'info'); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                            >
                              <Scissors className="w-3.5 h-3.5" /> Move (Cut)
                            </button>
                            <button 
                              onClick={() => { setActiveDropdown(null); setClipboard({ action: 'copy', type: 'folder', file: f }); showToast?.('Info', 'Folder copied to clipboard', 'info'); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                            >
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </button>
                            <button 
                              onClick={() => { setActiveDropdown(null); setFolderInfo(f); setFileInfo(null); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                            >
                              <Info className="w-3.5 h-3.5" /> Info
                            </button>
                            <button 
                              onClick={() => { setActiveDropdown(null); handleToggleFolderPrivacy(f); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                            >
                              {f.is_secure ? <Shield className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />} {f.is_secure ? 'Make Public' : 'Make Private'}
                            </button>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <button 
                              onClick={() => { setActiveDropdown(null); handleDeleteFolder(f.id); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-600 hover:bg-red-50 text-left"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Files Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Files</h3>
              {files.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl bg-white text-gray-400">
                  <FolderOpen className="w-8 h-8 mx-auto mb-3 opacity-50" />
                  <p>No files uploaded yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {files.filter(f => f.file_name.toLowerCase().includes(search.toLowerCase())).map(f => (
                    <div 
                      key={f.id} 
                      onClick={() => { setFileInfo(f); setFolderInfo(null); }}
                      draggable
                      onDragStart={(e) => handleDragStart(e, f)}
                      className={`group relative bg-white border ${fileInfo?.id === f.id ? 'border-gray-400 ring-1 ring-gray-400' : 'border-gray-100 hover:border-gray-300'} rounded-2xl p-3 transition-colors flex flex-col cursor-pointer active:cursor-grabbing`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-gray-50 rounded-lg text-gray-500">
                          <FileText className="w-4 h-4" />
                        </div>
                        {isAdmin && (
                          <div className="relative">
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setActiveDropdown(activeDropdown === `file-${f.id}` ? null : `file-${f.id}`); 
                              }}
                              className="text-gray-400 hover:text-gray-900 p-1 opacity-0 group-hover:opacity-100 transition-opacity rounded-md"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                            
                            {activeDropdown === `file-${f.id}` && (
                            <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10 py-1" onClick={(e) => e.stopPropagation()}>
                              <button 
                                onClick={() => { setActiveDropdown(null); setFileToRename(f); setNewFileName(f.file_name); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                              >
                                <Edit2 className="w-3.5 h-3.5" /> Rename
                              </button>
                              <button 
                                onClick={() => { setActiveDropdown(null); setClipboard({ action: 'cut', type: 'file', file: f }); showToast?.('Info', 'File cut to clipboard', 'info'); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                              >
                                <Scissors className="w-3.5 h-3.5" /> Move (Cut)
                              </button>
                              <button 
                                onClick={() => { setActiveDropdown(null); setClipboard({ action: 'copy', type: 'file', file: f }); showToast?.('Info', 'File copied to clipboard', 'info'); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                              >
                                <Copy className="w-3.5 h-3.5" /> Copy
                              </button>
                              <button 
                                onClick={() => { setActiveDropdown(null); setFileInfo(f); setFolderInfo(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                              >
                                <Info className="w-3.5 h-3.5" /> Info
                              </button>
                              <button 
                                onClick={() => { setActiveDropdown(null); handleToggleFilePrivacy(f); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-50 text-left"
                              >
                                {f.is_secure ? <Shield className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />} {f.is_secure ? 'Make Public' : 'Make Private'}
                              </button>
                              <div className="h-px bg-gray-100 my-1"></div>
                              <button 
                                onClick={() => { setActiveDropdown(null); handleDeleteFile(f.id); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-600 hover:bg-red-50 text-left"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          )}
                          </div>
                        )}
                      </div>
                      <h4 className="font-semibold text-gray-900 truncate text-[12.5px]" title={f.file_name}>{f.file_name}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">{formatBytes(f.file_size_bytes)}</p>
                      <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between text-gray-400">
                        <button onClick={() => window.open(f.file_path, '_blank')} className="hover:text-gray-900 p-1" title="Download">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => copyToClipboard(window.location.origin + f.file_path)} className="hover:text-gray-900 p-1" title="Copy Link">
                          <LinkIcon className="w-3.5 h-3.5" />
                        </button>
                        {f.is_secure && <ShieldAlert className="w-3.5 h-3.5 text-amber-500" title="Secure File" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* System Files List */
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="text-gray-400 text-[11px] uppercase tracking-wider font-semibold border-b border-gray-100 bg-gray-50/50">
                  <th className="py-4 px-6">File Name</th>
                  <th className="py-4 px-6">Source</th>
                  <th className="py-4 px-6">Size</th>
                  <th className="py-4 px-6">Uploader</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {systemFiles.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map(f => (
                  <tr key={f.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 text-gray-500 rounded-md">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-gray-900">{f.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-700">{f.type}</span>
                        <span className="text-[11px] text-gray-400">{f.projectName || f.taskName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-500">{formatBytes(f.sizeBytes)}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <img src={f.avatar} alt="" className="w-6 h-6 rounded-full bg-gray-100 object-cover" />
                        <span className="text-gray-600">{f.uploader}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                       <button onClick={() => window.open(f.url, '_blank')} className="text-gray-400 hover:text-gray-900 p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                         <Download className="w-3.5 h-3.5" />
                       </button>
                    </td>
                  </tr>
                ))}
                {systemFiles.length === 0 && (
                  <tr><td colSpan="5" className="py-12 text-center text-gray-400">No system files found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        </div>

        {/* Right Side Panel (File/Folder Info & Preview) */}
        {(fileInfo || folderInfo) && (
          <div className="w-full md:w-80 lg:w-96 flex-none bg-white border-l border-gray-200 overflow-y-auto shadow-xl md:shadow-none animate-in slide-in-from-right-4 duration-300 relative">
            <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900">{fileInfo ? 'File Details' : 'Folder Details'}</h2>
              <button onClick={() => { setFileInfo(null); setFolderInfo(null); }} className="text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full p-1.5 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6">
              {/* Preview Area */}
              <div className="w-full aspect-square bg-gray-50 border border-gray-100 rounded-2xl mb-6 flex items-center justify-center overflow-hidden">
                {fileInfo?.file_type?.startsWith('image/') ? (
                  <img src={fileInfo.file_path} alt={fileInfo.file_name} className="w-full h-full object-cover" />
                ) : folderInfo ? (
                  <Folder className="w-16 h-16 text-gray-300" />
                ) : (
                  <FileText className="w-16 h-16 text-gray-300" />
                )}
              </div>

              {/* Action Buttons */}
              {fileInfo && (
                <div className="flex gap-2 mb-8">
                  <button 
                    onClick={() => window.open(fileInfo.file_path, '_blank')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white rounded-xl text-xs font-semibold hover:bg-gray-800 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                  <button 
                    onClick={() => copyToClipboard(window.location.origin + fileInfo.file_path)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
                  >
                    <LinkIcon className="w-3.5 h-3.5" /> Copy Link
                  </button>
                </div>
              )}

              {/* Metadata */}
              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Name</label>
                  <div className="text-[13px] text-gray-900 font-medium break-all">{fileInfo ? fileInfo.file_name : folderInfo.name}</div>
                </div>
                {fileInfo && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Type</label>
                      <div className="text-[13px] text-gray-900">{fileInfo.file_type || 'Unknown'}</div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Size</label>
                      <div className="text-[13px] text-gray-900">{formatBytes(fileInfo.file_size_bytes)}</div>
                    </div>
                  </>
                )}
                {folderInfo && (
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Total Files</label>
                    <div className="text-[13px] text-gray-900">{folderInfo._count?.files || 0}</div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Created On</label>
                  <div className="text-[13px] text-gray-900">{(fileInfo?.uploaded_at || folderInfo?.created_at) ? format(new Date(fileInfo?.uploaded_at || folderInfo?.created_at), 'PPP p') : 'Unknown'}</div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Security</label>
                  <div className="text-[13px] text-gray-900 flex items-center gap-1.5">
                    {(fileInfo?.is_secure || folderInfo?.is_secure) ? (
                      <span className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md font-medium"><ShieldAlert className="w-3.5 h-3.5" /> Secure {fileInfo ? 'File' : 'Folder'}</span>
                    ) : (
                      <span className="text-gray-500">Standard</span>
                    )}
                  </div>
                </div>
              </div>
              
              {isAdmin && (
                <div className="mt-8 pt-6 border-t border-gray-100">
                   <button 
                    onClick={() => {
                      if (fileInfo) { handleDeleteFile(fileInfo.id); setFileInfo(null); }
                      else if (folderInfo) { handleDeleteFolder(folderInfo.id); setFolderInfo(null); }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete {fileInfo ? 'File' : 'Folder'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* New Folder Modal */}
      {isNewFolderModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-[400px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">New Folder</h2>
              <button onClick={() => setIsNewFolderModalOpen(false)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateFolder} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Folder Name</label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  value={folderData.name}
                  onChange={(e) => setFolderData({...folderData, name: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="e.g. Invoices 2026"
                />
              </div>
              {isAdmin && (
                <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={folderData.is_secure}
                    onChange={(e) => setFolderData({...folderData, is_secure: e.target.checked})}
                    className="w-4 h-4 rounded text-black focus:ring-black accent-black"
                  />
                  <div>
                    <div className="font-semibold text-sm text-gray-900 flex items-center gap-1.5">
                      Private Folder <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <div className="text-[11px] text-gray-500">Restricts access to specific business credentials and contracts. Employees cannot see this folder.</div>
                  </div>
                </label>
              )}
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsNewFolderModalOpen(false)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-black rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename File Modal */}
      {fileToRename && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-[400px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Rename File</h2>
              <button onClick={() => setFileToRename(null)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRenameFile} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">File Name</label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="e.g. document_v2.pdf"
                />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setFileToRename(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={isRenaming} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-black rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Folder Modal */}
      {folderToRename && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-[400px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Rename Folder</h2>
              <button onClick={() => setFolderToRename(null)} className="text-gray-400 hover:text-gray-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRenameFolder} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Folder Name</label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="e.g. New Project Assets"
                />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setFolderToRename(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" disabled={isRenaming} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-black rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* File Info Modal Removed - Now a side panel */}
    </div>
  );
}

// Missing icons mock
const FolderPlus = ({className}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const X = ({className}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
