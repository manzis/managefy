'use client';

import { useEffect, useState, useCallback } from 'react';
import driveStyles from './drive.module.css';
import DeleteDrive from './deleteDrive';
import useTaskStore from '../../../../../../../../../store/useTaskStore';


export default function Drive({ addDriveMode, setAddDriveMode }) {
  const { task } = useTaskStore();
  const taskId = task?.id;
  const [links, setLinks] = useState([]);
  const [newLink, setNewLink] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLinks = useCallback(async () => {
    if (!taskId) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/drive/${taskId}`);
      if (!res.ok) throw new Error('Failed to fetch links');
      const data = await res.json();
      setLinks(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
      setAddDriveMode(false); // reset "add" mode after refresh
      setNewLink('');
    }
  }, [taskId, setAddDriveMode]);

  useEffect(() => {
    if (taskId) fetchLinks();
    else setLoading(false);
  }, [taskId, fetchLinks]);

  const handleNewLinkSubmit = async () => {
    const isValid = newLink.startsWith('http');
    if (!isValid) return alert('Please enter a valid URL');

    try {
      const res = await fetch('/api/tasks/driveUpdate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, link: newLink }),
      });

      if (!res.ok) throw new Error('Upload failed');
      fetchLinks(); // Refresh
    } catch (err) {
      alert(err.message || 'Error adding drive link');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className={driveStyles['no-links']}>Error: {error}</div>;

  return (
    <div className={driveStyles['main-container']}>
      {/* Render new link input if in "add" mode */}
      {addDriveMode && (
        <div className={driveStyles['frame-1']}>
          <div className={driveStyles['frame-2']}>
            <div className={driveStyles['frame-3']}>
              <div className={driveStyles['frame-4']}>
                <img src="/icons/drive.svg" className={driveStyles['drive']} />
                <span className={driveStyles['images-assets']}>Drive</span>
              </div>
              <input
                autoFocus
                type="text"
                placeholder="Paste Google Drive link here"
                className={driveStyles['htttps-ddhgkjasdkhgdksfghkskjksdhfjkdhfkhj']}
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onBlur={(e) => {  
                  const trimmed = e.target.value.trim();
                  if (trimmed === '') {
                    setAddDriveMode(false); // cancel if empty
                    setNewLink('');
                  } else {
                    handleNewLinkSubmit();
                  }
                }}
              />

            </div>
          </div>
          <div className={driveStyles['line']}></div>
          <div className={driveStyles['content']}>
            <div className={driveStyles['icon-text']}>
              <div className={driveStyles['frame-5']}>
                <div className={driveStyles['icon-set']}>
                  <div className={driveStyles['female']}></div>
                </div>
              </div>
              <span className={driveStyles['time-stamp']}>Just now</span>
            </div>
          </div>
        </div>
      )}

      {/* Render existing drive links */}
      {links.length === 0 && !addDriveMode ? (
        <div className={driveStyles['no-links']}>No links have been uploaded</div>
      ) : (
        links.map((link) => (
          <div key={link.id} className={driveStyles['frame-1']}>
            <div className={driveStyles['frame-2']}>
              <div className={driveStyles['frame-3']}>
                <div className={driveStyles['frame-4']}>
                  <img src="/icons/drive.svg" className={driveStyles['drive']} />
                  <span className={driveStyles['images-assets']}>Drive</span>
                  <DeleteDrive linkId={link.id} onDelete={fetchLinks} />
                </div>
                <span className={driveStyles['htttps-ddhgkjasdkhgdksfghkskjksdhfjkdhfkhj']}>
                  {link.link}
                </span>
              </div>
            </div>
            <div className={driveStyles['line']}></div>
            <div className={driveStyles['content']}>
              <div className={driveStyles['icon-text']}>
                <div className={driveStyles['frame-5']}>
                  <div className={driveStyles['icon-set']}>
                    <div className={driveStyles['female']}></div>
                  </div>
                </div>
                <span className={driveStyles['time-stamp']}>
                  {link.added_at ? new Date(link.added_at).toLocaleString() : 'Unknown time'}
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

