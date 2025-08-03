'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import styles from '../create.module.css';
import RichTextEditor from '../../RichTextEditor/RichTextEditor';
import SpaceSelector from './components/spaceSelector';
import { useToast } from '../../toast/ToastContext'; // optional toast

export default function ProjectTab() {
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const fileInputRef = useRef(null);
  const { showToast } = useToast(); 

  const handleDescriptionClick = () => setShowDescription(true);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedImage({ file, preview: imageUrl });
    }
  };

  const removeImage = () => setUploadedImage(null);

  const handleCreateProject = async () => {
    // Validate that both project name and space are selected
    if (!projectName) {
        showToast?.('Name required', ' Project name cannot be empty', 'error');
      
      return;
    }
    if (!selectedSpace) {
        showToast?.('Space Required', ' Select at least one space', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('name', projectName);
    formData.append('space_id', selectedSpace.id); // assuming space has `id`
    formData.append('description', description);

    // Append image if available
    if (uploadedImage?.file) {
      formData.append('image', uploadedImage.file);
    }

    try {
      const res = await fetch('/api/projects/create', {
        method: 'POST',
        body: formData,
      });

      const result = await res.json();

      if (res.ok) {

        showToast?.('Success', ' Project created successfully', 'success');
        // Optionally: reset form
        setProjectName('');
        setDescription('');
        setUploadedImage(null);
        setSelectedSpace(null);
      } else {
        showToast?.('UhOh, Something went wrong', 'unable to create project', '');
        alert(result.error || 'Something went wrong');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Server error');
    }
  };

  return (
    <>
      <div className={styles['frame-16']}>
        <div className={styles['frame-17']}>
          <SpaceSelector
            selectedSpace={selectedSpace}
            onSelect={(space) => setSelectedSpace(space)}
          />
        </div>

        <div className={styles['button-1e']}>
          <input
            type="text"
            className={styles['text-1f']}
            placeholder="Project Name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>

        <div className={styles['frame-21']}>
          {!showDescription ? (
            <div className={styles['button-22']} onClick={handleDescriptionClick}>
              <div className={styles['file']}></div>
              <div className={styles['text-23']}>
                <span className={styles['text-24']}>Add a description</span>
              </div>
            </div>
          ) : (
            <div className={styles['rich-description']}>
              <RichTextEditor value={description} onChange={setDescription} />
            </div>
          )}
        </div>

        {!uploadedImage ? (
          <label className={styles['external-wrap']}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
              style={{ display: 'none' }}
            />
            <Image
              src="/icons/upload.svg"
              alt="upload"
              width={32}
              height={32}
              className={styles['upload-icon']}
            />
            <div className={styles['upload-text']}>Upload an image</div>
          </label>
        ) : (
          <div className={styles['image-container']}>
            <Image
              src={uploadedImage.preview}
              alt="Preview"
              width={120}
              height={120}
              className={styles['image-preview']}
            />
            <button
              type="button"
              className={styles['delete-button']}
              onClick={removeImage}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      <div className={styles['frame-31']}>
        <div className={styles['line-32']}></div>
        <div className={styles['frame-33']}>
          <div className={styles['frame-34']}>
            <div className={styles['button-38']} onClick={handleCreateProject}>
              <div className={styles['text-39']}>
                <span className={styles['text-3a']}>Create Project</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
