'use client';

import { useState, useRef, useEffect } from 'react';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';

export default function TaskComment({ onCommentPosted }) {
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [users, setUsers] = useState([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);
  const { task } = useTaskStore();
  const taskId = task?.id;

  // Fetch users for mentions on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users/list');
        if (res.ok) {
          const data = await res.json();
          setUsers(data.contacts || []);
        }
      } catch (err) {
        console.error('Failed to fetch users for mentions', err);
      }
    };
    fetchUsers();
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null); // non-image
      }
    }
  };

  const clearFile = () => {
    setFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    if ((!message.trim() && !file) || !taskId || isUploading) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('message', message);
      formData.append('taskId', taskId);
      if (file) {
        formData.append('file', file);
      }

      const res = await fetch('/api/tasks/postComment', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        setMessage('');
        clearFile();
        onCommentPosted?.();
      } else {
        console.error('Failed to post comment');
      }
    } catch (err) {
      console.error('Error posting comment:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setMessage(val);

    // Mention detection
    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = val.slice(0, cursorPosition);
    const mentionMatch = textBeforeCursor.match(/@([a-zA-Z0-9_]*)$/);

    if (mentionMatch) {
      setShowMentions(true);
      setMentionFilter(mentionMatch[1].toLowerCase());
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (user) => {
    const nameToUse = user.name || user.email.split('@')[0];
    const noSpaceName = nameToUse.replace(/\s+/g, '');
    const cursorPosition = inputRef.current.selectionStart;
    const textBeforeCursor = message.slice(0, cursorPosition);
    const textAfterCursor = message.slice(cursorPosition);
    
    const newTextBeforeCursor = textBeforeCursor.replace(/@([a-zA-Z0-9_]*)$/, `@${noSpaceName} `);
    setMessage(newTextBeforeCursor + textAfterCursor);
    setShowMentions(false);
    
    // Focus back to input
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const filteredUsers = users.filter(u => {
    const nameStr = u.name || '';
    const emailStr = u.email || '';
    return nameStr.toLowerCase().includes(mentionFilter) || 
           emailStr.toLowerCase().includes(mentionFilter);
  });

  return (
    <div className="relative flex flex-col w-full gap-2 shrink-0">
      
      {/* File Preview Area */}
      {file && (
        <div className="flex items-center gap-3 p-2 bg-gray-50 border border-gray-200 rounded-2xl max-w-fit pr-4 relative ml-2">
          <button 
            onClick={clearFile}
            className="absolute -top-2 -right-2 bg-gray-400 text-white rounded-full p-1 hover:bg-gray-600 z-10"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          {filePreview ? (
            <img src={filePreview} alt="Preview" className="h-12 w-12 object-cover rounded-xl border border-gray-200" />
          ) : (
            <div className="h-12 w-12 flex items-center justify-center bg-gray-200 rounded-xl">
              <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            </div>
          )}
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-medium truncate max-w-[150px]">{file.name}</span>
            <span className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        </div>
      )}

      {/* Mentions Dropdown */}
      {showMentions && filteredUsers.length > 0 && (
        <div className="absolute bottom-full mb-2 left-2 bg-white border border-gray-100 shadow-lg rounded-2xl w-64 max-h-48 overflow-y-auto z-50">
          {filteredUsers.map(user => (
            <button
              key={user.id}
              onClick={() => insertMention(user)}
              className="flex items-center gap-3 w-full p-2 hover:bg-gray-50 text-left transition-colors border-b border-gray-50 last:border-0"
            >
              <img src={user.avatar} className="w-6 h-6 rounded-full object-cover bg-gray-100" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{user.name}</span>
                <span className="text-xs text-gray-500 truncate w-[180px]">{user.email}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pill-Shaped Input Area */}
      <div className="flex items-center gap-2 relative bg-white border border-gray-200 rounded-full p-1.5 pl-2">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors shrink-0"
          title="Attach File"
        >
          <svg className="w-5 h-5 transform rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <input
          ref={inputRef}
          type="text"
          placeholder="Type a message or use @ to mention someone..."
          className="flex-1 bg-transparent border-none outline-none text-[14px] text-gray-800 placeholder-gray-400 focus:ring-0 px-1"
          value={message}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          autoComplete="off"
        />

        <button 
          onClick={handleSend}
          disabled={isUploading || (!message.trim() && !file)}
          className={`flex items-center justify-center w-9 h-9 rounded-full transition-all shrink-0 ${
            isUploading || (!message.trim() && !file) 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-black text-white hover:bg-gray-800'
          }`}
          title="Send message"
        >
          {isUploading ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
