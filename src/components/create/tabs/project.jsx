'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import styles from '../create.module.css';
import RichTextEditor from '../../RichTextEditor/RichTextEditor';
import SpaceSelector from './components/spaceSelector';
import ClientSelector from './components/clientSelector';
import { useToast } from '../../toast/ToastContext'; // optional toast

export default function ProjectTab() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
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
    if (selectedClient) {
      formData.append('client_id', selectedClient.id);
    }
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
        setSelectedClient(null);
        
        // Refresh the page so the Navbar and KPIs fetch the latest projects
        window.location.reload();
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
        <div className="flex flex-col gap-4">
          <div className={styles['frame-17']}>
            <SpaceSelector
              selectedSpace={selectedSpace}
              onSelect={(space) => setSelectedSpace(space)}
              onAddSpaceClick={() => alert("Please use the 'Space' tab above to create a new space.")}
            />
          </div>

          {isAdmin && (
            <div className={styles['frame-17']}>
              <ClientSelector
                selectedClient={selectedClient}
                onSelect={(client) => setSelectedClient(client)}
                onAddClientClick={() => {
                  window.location.href = '/dashboard/clients'; // Fallback redirect if requested
                }}
              />
            </div>
          )}
        </div>

        <div className={styles['button-1e']}>
          <input
            type="text"
            className={`${styles['text-1f']} outline-none focus:outline-none focus:ring-0 w-full bg-transparent`}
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

      <div className="mt-auto flex w-full flex-col pt-6">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-end">
          <button 
            onClick={handleCreateProject} 
            className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)]"
          >
            Create Project
          </button>
        </div>
      </div>
    </>
  );
}
