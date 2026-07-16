'use client';

import { useState, useRef } from 'react';
import { useToast } from '../../toast/ToastContext';
import useDialogStore from '../../../store/useDialogStore';

export default function NoticeTab() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fileInputRef = useRef(null);
  const { showToast } = useToast();
  const { closeDialog } = useDialogStore();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast('Error', 'Please select a valid image file.', 'error');
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePostNotice = async () => {
    if (!title.trim() || !content.trim()) {
      showToast('Error', 'Please fill in both title and content.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('content', content.trim());
      formData.append('type', 'notice');
      if (image) {
        formData.append('image', image);
      }

      const res = await fetch('/api/notifications', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) throw new Error('Failed to post notice');
      
      showToast('Success', 'Notice posted successfully', 'success');
      closeDialog();
    } catch (error) {
      console.error(error);
      showToast('Error', 'Failed to post notice', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 pt-2 overflow-y-auto">
        <div className="active-input flex h-9 w-full items-center px-3 border-b border-gray-100">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent text-[14px] font-medium text-black outline-none placeholder:font-normal placeholder:text-gray-400"
            placeholder="Notice Title or Subject"
            disabled={isSubmitting}
          />
        </div>
        <div className="flex min-h-[120px] w-full items-start rounded-[8px] bg-[#fbfbfb] p-3 border border-gray-100">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-full min-h-[100px] w-full resize-none bg-transparent text-[13px] text-[#1c1c1c] outline-none placeholder:text-[#1c1c1c]/50"
            placeholder="Write your announcement here..."
            disabled={isSubmitting}
          />
        </div>

        {/* Image Upload Area */}
        <div className="flex flex-col gap-2">
          {!imagePreview ? (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 py-6 text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-[13px] font-medium">Add a picture</span>
            </button>
          ) : (
            <div className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center max-h-[200px]">
              <img src={imagePreview} alt="Preview" className="max-h-[200px] object-contain" />
              <button
                onClick={removeImage}
                disabled={isSubmitting}
                className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-gray-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600 hover:bg-white"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
        </div>
      </div>

      <div className="mt-auto flex w-full flex-col pt-4 shrink-0">
        <div className="mb-4 h-[1px] w-full bg-[#1c1c1c]/10" />
        <div className="flex w-full items-center justify-end">
          <button 
            onClick={handlePostNotice}
            disabled={isSubmitting}
            className="flex h-8 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-5 text-[13px] font-medium text-white transition-colors hover:bg-black/80 shadow-[0_2px_4px_rgba(0,0,0,0.1)] disabled:opacity-50"
          >
            {isSubmitting ? 'Posting...' : 'Post Notice'}
          </button>
        </div>
      </div>
    </>
  );
}