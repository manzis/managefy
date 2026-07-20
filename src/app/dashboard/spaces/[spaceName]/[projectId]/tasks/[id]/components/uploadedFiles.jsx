import { useEffect, useState } from 'react';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import { useRef } from 'react';
import { useToast } from '../../../../../../../../components/toast/ToastContext';

export default function TaskFiles() {

  const { showToast } = useToast();
  const { task } = useTaskStore();
  const taskId = task?.id;

  const [files, setFiles] = useState([]);

  useEffect(() => {
    const fetchFiles = async () => {
      if (!taskId) return;

      try {
        const res = await fetch(`/api/tasks/files/${taskId}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setFiles(data);
        } else {
          console.error('API returned non-array:', data);
          setFiles([]);
        }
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
        showToast?.('Success', 'File deleted successfully', 'success');
      } else {
        console.error('Failed to delete file');
        showToast?.('Failed', 'Error in Deleting', 'success');
      }
    } catch (err) {
      console.error('Error deleting file:', err);
    }
  };



  return (
    <div className={`${styles['frame-10b']} !w-full !max-w-full !box-border overflow-hidden`}>
      <div className={`${styles['frame-10c']} !w-full !max-w-full !box-border`}>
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
                <div
                  className={styles['button-dlt']}
                  onClick={() => handleDelete(file.id)}
                  title="Delete file"
                  style={{ cursor: 'pointer' }}
                >
                  <img src="/icons/delete.svg" className={styles['download-simple-120']} />
                </div>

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

              <div className={`${styles['frame-118']} w-full overflow-hidden shrink`}>
                <span 
                  className={`${styles['movie-sccrercor-119']} truncate block w-full`} 
                  title={file.file_name}
                >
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
