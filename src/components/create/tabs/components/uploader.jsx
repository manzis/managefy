import { useState, useRef, useEffect } from 'react';
import styles from '../../create.module.css';
import { useToast } from '../../../toast/ToastContext'; // Adjust path based on your setup
export default function Uploader({
    maxLinks = 3,
    maxDriveLinks = 3,
    allowedFileTypes = [],
    normalLinks,
    setNormalLinks,
    driveLinks,
    setDriveLinks,
    uploadedFiles,
    setUploadedFiles
  }) {
    const [activeInput, setActiveInput] = useState(null); 
    const [newLink, setNewLink] = useState('');
    const [newDriveLink, setNewDriveLink] = useState('');
    const inputBoxRef = useRef(null);
    const { showToast } = useToast();
  
    useEffect(() => {
      const handleClickOutside = (e) => {
        if (inputBoxRef.current && !inputBoxRef.current.contains(e.target)) {
          setActiveInput(null);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
  
    const handleAddNormalLink = () => {
      if (normalLinks.length >= maxLinks) return;
      if (/^https?:\/\/.+/.test(newLink)) {
        setNormalLinks([...normalLinks, newLink]);
        setNewLink('');
        setActiveInput(null);
      } else {
        showToast?.('Upload Error : Invalid URL', 'please upload a correct link', 'error');
      }
    };
  
    const handleAddDriveLink = () => {
      if (driveLinks.length >= maxDriveLinks) return;
      if (newDriveLink.includes("drive.google.com")) {
        setDriveLinks([...driveLinks, newDriveLink]);
        setNewDriveLink('');
        setActiveInput(null);
      } else {
        showToast?.('Invalid Googel Drive URL', 'please upload a correct link', 'error');
      }
    };
  
    const handleFileUpload = (e) => {
      const files = Array.from(e.target.files);
      const filtered = files.filter(file =>
        allowedFileTypes.length === 0 || allowedFileTypes.includes(file.type)
      );
      setUploadedFiles(prev => [...prev, ...filtered]);
    };
  
    return (
      <div className="relative flex items-center gap-4">
        
        {/* Trigger Buttons */}
        <button 
          className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#1c1c1c]/60 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
          onClick={() => setActiveInput(activeInput === 'normal' ? null : 'normal')}
          title="Add Link"
        >
          <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        </button>
  
        <button 
          className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#1c1c1c]/60 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]"
          onClick={() => setActiveInput(activeInput === 'drive' ? null : 'drive')}
          title="Add Google Drive Link"
        >
          <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
        </button>
  
        <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#1c1c1c]/60 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]" title="Upload File">
          <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
          <input type="file" hidden multiple onChange={handleFileUpload} />
        </label>
  
        {/* Link Input Popups */}
        {activeInput && (
          <div 
            ref={inputBoxRef}
            className="absolute bottom-[calc(100%+12px)] left-0 z-[200] flex h-11 w-[400px] items-center gap-2 rounded-[8px] border border-[#1c1c1c]/10 bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
          >
            <div className="flex items-center justify-center pl-2">
              <svg className="h-[16px] w-[16px] text-[#1c1c1c]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {activeInput === 'normal' 
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                }
              </svg>
            </div>
            
            <input
              type="text"
              placeholder={activeInput === 'normal' ? "Paste link..." : "Paste Google Drive link..."}
              value={activeInput === 'normal' ? newLink : newDriveLink}
              onChange={(e) => activeInput === 'normal' ? setNewLink(e.target.value) : setNewDriveLink(e.target.value)}
              className="flex-1 bg-transparent px-2 text-[13px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/40"
              autoFocus
            />
            
            <div className="flex items-center gap-1 pr-1">
              <button 
                onClick={activeInput === 'normal' ? handleAddNormalLink : handleAddDriveLink}
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#1c1c1c]/60 hover:bg-[#f4f4f4] hover:text-[#1c1c1c] transition-colors"
              >
                <svg className="h-[16px] w-[16px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button 
                onClick={() => {
                  activeInput === 'normal' ? setNewLink('') : setNewDriveLink('');
                  setActiveInput(null);
                }}
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#1c1c1c]/60 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <svg className="h-[16px] w-[16px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
  
