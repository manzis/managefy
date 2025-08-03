import { useEffect, useState } from 'react';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';
import { getSession } from 'next-auth/react';

import { useRef } from 'react';

export default function TaskFiles() {



  const { task } = useTaskStore();
  const taskId = task?.id;

  const [files, setFiles] = useState([]);
  const [userData, setUserData] = useState({ name: '', avatar: '', id : '' });


  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/users/fetchUsers");
        if (response.ok) {
          const data = await response.json();
          setUserData(data);
        } else {
          console.error("Failed to fetch user data");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
  
    fetchUserData();
  }, []);

  const userId = userData.id;

  useEffect(() => {
    const fetchFiles = async () => {
      if (!taskId) return;

      try {
        const res = await fetch(`/api/tasks/files/${taskId}`);
        const data = await res.json();
        setFiles(data);
      } catch (err) {
        console.error('Failed to fetch files:', err);
      }
    };

    fetchFiles();
  }, [taskId]);

  
  const fileInputRef = useRef();

  const handleFileClick = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async (event) => {
    const files = event.target.files;
    if (!files.length || !taskId) return;

    const formData = new FormData();
    for (let file of files) {
      formData.append('files', file);
    }

    formData.append('taskId', taskId);

    try {
      const res = await fetch('/api/tasks/uploadFiles', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const newFiles = await res.json();
        setFiles((prev) => [...prev, ...newFiles]);
      } else {
        console.error('Upload failed');
      }
    } catch (err) {
      console.error('Error uploading files:', err);
    }
  };

  const handleDelete = async (fileId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this file?');

    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/tasks/deleteFile/${fileId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setFiles((prevFiles) => prevFiles.filter((file) => file.id !== fileId));
      } else {
        console.error('Failed to delete file');
      }
    } catch (err) {
      console.error('Error deleting file:', err);
    }
  };



  return (
    <div className={styles['frame-10b']}>
      <div className={styles['frame-10c']}>
        <div className={styles['frame-10d']}>
          <span className={styles['attached-files']}>Attached Files</span>
          <div className={styles['frame-10e']}>
            <div className={styles['button-10f']}>
              <div className={styles['download-simple']}></div>
            </div>

            <div className={styles['button-110']} onClick={handleFileClick}>
              <div className={styles['plus']}></div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              multiple
              onChange={handleUpload}
            />


          </div>
        </div>

        <div className={styles['frame-111']}>
          {files.map((file) => (
            <div key={file.id} className={styles['frame-114']}>
              <div className={styles['video-115']}>
                <div className={styles['file-text']}></div>

                <div className={styles['button-116']}>
                  <a
                    href={file.file_path}
                    download
                    className={styles['download-simple-117']}
                    title="Download file"
                  ></a>
                </div>
                {(userId && file.uploader_id === userId) && (
                <div
                  className={styles['button-dlt']}
                  onClick={() => handleDelete(file.id)}
                  title="Delete file"
                  style={{ cursor: 'pointer' }}
                >
                  <img src="/icons/delete.svg" className={styles['download-simple-120']} />
                </div>

                )}

                <div
                  className={styles['uploader-avatar']}
                  title={file.uploader_name || 'Unknown'}
                >
                  {file.avatar ? (
                    <>
                      <img
                        src={file.avatar}
                        alt={file.uploader_name}
                        className={styles['uploader_image']}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex'; // Show fallback
                        }}
                      />
                      <div className={styles.fallback} style={{ display: 'none' }}>
                        {file.uploader_name?.[0]?.toUpperCase() || '?'}
                      </div>
                    </>
                  ) : (
                    <div className={styles.fallback}>
                      {file.uploader_name?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>



              </div>

              <div className={styles['frame-118']}>
                <span className={styles['movie-sccrercor-119']}>
                  {file.file_name}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className={styles['button-11a']}>
          <div className={styles['text-11b']}>
            <span className={styles['show-more-11c']}>Show more</span>
          </div>
          <div className={styles['icon-11d']}>
            <div className={styles['arrow-line-down-s-11e']}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
