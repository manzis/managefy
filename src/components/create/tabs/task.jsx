
'use client';

import { useState, useEffect, useRef } from 'react';
import useLoadingStore from '../../../store/loadingStore';
import styles from '../create.module.css';
import RichTextEditor from '../../RichTextEditor/RichTextEditor';
import ProjectSelector from './components/projectSelector'; 
import StatusSelector from './components/statusSelector';
import PrioritySelector from './components/prioritySelector';
import DueDateSelector from './components/dueDateSelector';
import AssigneeSelector from './components/assigneeSelector';
import TagsSelector from './components/tagsSelector';
import { addDays } from 'date-fns';
import Uploader from './components/uploader';  // Adjust the import path if necessary
import { useToast } from '../../toast/ToastContext'; 




export default function TaskTab() {
  const { setLoading } = useLoadingStore();

  const [showDescription, setShowDescription] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const { showToast } = useToast(); // Optional, if using toast notifications
  


const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Basic validation
    if (!taskName.trim()) {

    showToast?.('Name required', ' Task name cannot be empty', 'error');
      return;
    }
  
    if (!selectedProject) {
        showToast?.('Select a Project', ' Project must be selected', 'error');
      return;
    }
  
    if (selectedAssignees.length === 0) {
        showToast?.('Assignee required', ' Please assign the task to at least one user.', 'error');
        return;
      }
      
  
    const formData = new FormData();
  
    formData.append('name', taskName);
    formData.append('description', description);
    formData.append('status', selectedStatus);
    formData.append('priority', priority);
    formData.append('project_id', selectedProject.id); // Use the ID directly
    formData.append('startDate', range.startDate.toISOString());
    formData.append('endDate', range.endDate.toISOString());
    formData.append('tags', tags.join(','));
    formData.append('assignees', JSON.stringify(selectedAssignees.map(user => user.id)));
    formData.append('normalLinks', JSON.stringify(normalLinks));
    formData.append('driveLinks', JSON.stringify(driveLinks));
  
    for (const file of uploadedFiles) {
      formData.append('file', file);
    }
  
    try {
      const response = await fetch('/api/tasks/create', {
        method: 'POST',
        body: formData,
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        showToast?.('Error', 'Task createion failed' , 'error');
        console.error('❌ Error:', result.error);
        alert('Task creation failed.');

      } else {
        setLoading(true);

        setTaskName('');
        setDescription('');
        setSelectedAssignees([]);
        setSelectedStatus('To Do');
        setPriority('Low');
        setSelectedProject(null);
        setTags([]);
        setRange({
          startDate: new Date(),
          endDate: addDays(new Date(), 7),
        });
        setNormalLinks([]);
        setDriveLinks([]);
        setUploadedFiles([]);
        setShowDescription(false);
        setTimeout(() => {
            setLoading(false); // Hide loader
          }, 1000);

        showToast?.('Success', 'Task created successfully' , 'success');
        console.log('Created Task ID:', result.taskId);

      }
    } catch (error) {
      console.error('🚨 Request failed:', error);
      alert('An unexpected error occurred.');
    }
  };
  

  const handleDescriptionClick = () => {
    setShowDescription(true);
  };
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('To Do');
  const [priority, setPriority] = useState('Low');
const [tags, setTags] = useState([]);
const [range, setRange] = useState({
    startDate: new Date(),
    endDate: addDays(new Date(), 7),
  });
  const [normalLinks, setNormalLinks] = useState([]);
const [driveLinks, setDriveLinks] = useState([]);
const [uploadedFiles, setUploadedFiles] = useState([]);

  
  return (
    <>
      <div className={styles['frame-16']}>
        <div className={styles['frame-17']}>
          {/* Project Dropdown Wrapper */}
         
          <ProjectSelector
  selectedProject={selectedProject}
  onSelect={(project) => setSelectedProject(project)}
/>

          {/* Task Type Button not necessary */}
          <div className={styles['button-19']}>
            <div className={styles['check-circle']}></div>
            <div className={styles['text-1a']}>
              <span className={styles['text-1b']}>Task</span>
            </div>
            <div className={styles['icon-set-1c']}>
              <div className={styles['arrow-line-down-1d']}></div>
            </div>
          </div>
        </div>

        {/* Task Name */}
        <div className={styles['button-1e']}>
          <input
            type="text"
            className={`${styles['text-1f']} outline-none focus:outline-none focus:ring-0 w-full bg-transparent`}
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="Task Name"
          />
        </div>

        {/* Description Area */}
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
              <RichTextEditor onChange={setDescription} />
            </div>
          )}
        </div>

        {/* Other Buttons */}
        <div className={styles['frame-25']}>

            {/* Status Button */}

            <StatusSelector
  selectedStatus={selectedStatus}
  onSelect={setSelectedStatus}
/>

 {/* Assignee Button */}
 <AssigneeSelector
  selectedAssignees={selectedAssignees}
  onSelect={(assignees) => setSelectedAssignees(assignees)}
  
/>



 {/* Due Date Button */}
 <DueDateSelector selectedRange={range} onSelect={setRange} />

 {/* Priority Button */}
 <PrioritySelector
  selectedPriority={priority}
  onSelect={setPriority}
/>


<TagsSelector selectedTags={tags} onSelect={setTags} />


        </div>

{/* Uploaded files preview will be shown here */}
{/* Preview Section */}
{(normalLinks.length > 0 || driveLinks.length > 0 || uploadedFiles.length > 0) && (
  <div className={styles['upload-preview']}>

    {/* Normal Links */}
    {normalLinks.length > 0 && (
      <div className={styles['preview-section']}>
        <div className={styles['preview-title']}>Attached Links</div>
        {normalLinks.map((link, index) => (
          <div key={`norm-${index}`} className={styles['preview-item']}>
            <a href={link} target="_blank" rel="noopener noreferrer" className={styles['preview-link']}>
              {link}
            </a>
            <button
              className={styles['delete-button']}
              onClick={() => {
                const updated = [...normalLinks];
                updated.splice(index, 1);
                setNormalLinks(updated);
              }}
            >
              <img src="/icons/remove.svg" alt="Delete" className={styles['delete-icon']} />
            </button>
          </div>
        ))}
      </div>
    )}

    {/* Google Drive Links */}
    {driveLinks.length > 0 && (
      <div className={styles['preview-section']}>
        <div className={styles['preview-title']}>Google Drive Links</div>
        {driveLinks.map((link, index) => (
          <div key={`drive-${index}`} className={styles['preview-item']}>
            <a href={link} target="_blank" rel="noopener noreferrer" className={styles['preview-link']}>
              {link}
            </a>
            <button
              className={styles['delete-button']}
              onClick={() => {
                const updated = [...driveLinks];
                updated.splice(index, 1);
                setDriveLinks(updated);
              }}
            >
              <img src="/icons/remove.svg" alt="Delete" className={styles['delete-icon']} />
            </button>
          </div>
        ))}
      </div>
    )}

    {/* Uploaded Files */}
    {uploadedFiles.length > 0 && (
  <div className={styles['preview-section']}>
    <div className={styles['preview-title']}>Uploaded Files</div>

    {/* Image files container */}
    <div className={styles['image-container']}>
      {uploadedFiles.map((file, index) =>
        file.type.startsWith('image/') ? (
          <div key={`img-${index}`} className={styles['image-wrapper']}>
            <img
              src={URL.createObjectURL(file)}
              alt={file.name}
              className={styles['file-preview-image']}
            />
            <button
              className={styles['image-delete-button']}
              onClick={() => {
                const updated = [...uploadedFiles];
                updated.splice(index, 1);
                setUploadedFiles(updated);
              }}
            >
              <img
                src="/icons/remove.svg"
                alt="Delete"
                className={styles['delete-icon']}
              />
            </button>
          </div>
        ) : null
      )}
    </div>

    {/* Non-image files below */}
    <div className={styles['file-list']}>
      {uploadedFiles.map((file, index) =>
        !file.type.startsWith('image/') ? (
          <div key={`file-${index}`} className={styles['preview-item']}>
            <span className={styles['preview-link']}>{file.name}</span>
            <button
              className={styles['delete-button']}
              onClick={() => {
                const updated = [...uploadedFiles];
                updated.splice(index, 1);
                setUploadedFiles(updated);
              }}
            >
              <img
                src="/icons/remove.svg"
                alt="Delete"
                className={styles['delete-icon']}
              />
            </button>
          </div>
        ) : null
      )}
    </div>
  </div>
)}

  </div>
)}

      </div>

      {/* Bottom Section */}
      <div className="mt-auto flex w-full flex-col pt-6">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-between">
          
          {/* Left Side: Uploader */}
          <Uploader
            maxLinks={3}
            maxDriveLinks={3}
            allowedFileTypes={['image/png', 'image/jpeg', 'application/pdf', 'video/mp4']}
            normalLinks={normalLinks}
            setNormalLinks={setNormalLinks}
            driveLinks={driveLinks}
            setDriveLinks={setDriveLinks}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
          />

          {/* Right Side: Action Button */}
          <button 
            onClick={handleSubmit} 
            className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)]"
          >
            Create Task
          </button>

        </div>
      </div>
    </>
  );
}
