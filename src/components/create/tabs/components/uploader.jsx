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
      <div className={styles['uploaders']} style={{ position: 'relative' }}>
        {/* Trigger Buttons */}
        <div className={styles['paperclip']} onClick={() => setActiveInput(activeInput === 'normal' ? null : 'normal')}>
          <div className={styles['link-simple-horizontal']}></div>
        </div>
  
        <div className={styles['paperclip-35']} onClick={() => setActiveInput(activeInput === 'drive' ? null : 'drive')}>
          <div className={styles['google-drive-logo']}></div>
        </div>
  
        <label className={styles['paperclip-36']}>
          <div className={styles['paperclip-37']}></div>
          <input type="file" hidden multiple onChange={handleFileUpload} />
        </label>
  
        {/* Normal Link Input */}
        {activeInput === 'normal' && (
          <div className={styles['link-input-box']} ref={inputBoxRef}>
            <div className={styles['input-icon-wrapper']}>
              <img src="/icons/link.svg" alt="Link Icon" className={styles['input-icon']} />
            </div>
            <input
              type="text"
              placeholder="Paste link..."
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
              className={styles['link-input']}
            />
            <div className={styles['frame-icon']}>
              <div className={styles['icon']}>
                <img src="/icons/add.svg" alt="Add" className={styles['icon-button']} onClick={handleAddNormalLink} />
              </div>
              <div className={styles['icon']}>
                <img src="/icons/remove.svg" alt="Cancel" className={styles['icon-button']} onClick={() => { setNewLink(''); setActiveInput(null); }} />
              </div>
            </div>
          </div>
        )}
  
        {/* Drive Link Input */}
        {activeInput === 'drive' && (
          <div className={styles['link-input-box']} ref={inputBoxRef}>
            <div className={styles['input-icon-wrapper']}>
              <img src="/icons/drive.svg" alt="Drive Icon" className={styles['input-icon']} />
            </div>
            <input
              type="text"
              placeholder="Paste Google Drive link..."
              value={newDriveLink}
              onChange={(e) => setNewDriveLink(e.target.value)}
              className={styles['link-input']}
            />
            <div className={styles['frame-icon']}>
              <div className={styles['icon']}>
                <img src="/icons/add.svg" alt="Add" className={styles['icon-button']} onClick={handleAddDriveLink} />
              </div>
              <div className={styles['icon']}>
                <img src="/icons/remove.svg" alt="Cancel" className={styles['icon-button']} onClick={() => { setNewDriveLink(''); setActiveInput(null); }} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  
