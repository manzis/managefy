

'use client';
import { useState } from 'react';
import styles from './create.module.css';
import { useToast } from '../../../../../components/toast/ToastContext';

export default function EditUserModal({ onClose, user, onDeleteUser }) {

  const { showToast } = useToast();
  const [newImage, setNewImage] = useState(null);
  const [preview, setPreview] = useState(user.profile_path || '');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setNewImage(file);
    setPreview(URL.createObjectURL(file)); // Show preview immediately
    setImageError(false); // Reset error state if user uploads manually
  };


  const handleCopyUserInfo = () => {
    const info = `
User ID: #${user.identity_card_no}
Name: ${formData.name}
Job Title: ${formData.job_title}
Email: ${formData.email}
Department: ${formData.department}
Phone: ${formData.phone_number}
Address: ${formData.address}
Registered Date: ${new Date(user.created_at).toLocaleDateString()}
  `.trim();

    navigator.clipboard.writeText(info)
      .then(() => {
        showToast?.('Copied', 'User information copied to clipboard', 'success');
      })
      .catch((err) => {
        console.error('Failed to copy:', err);
        showToast?.('Error', 'Failed to copy user info', 'error');
      });
  };


  const [formData, setFormData] = useState({
    name: user.name,
    job_title: user.job_title,
    email: user.email,
    department: user.department,
    address: user.address,
    phone_number: user.phone_number
  });

  const [imageError, setImageError] = useState(false);

  const getInitial = (fullName) => {
    if (!fullName) return '';
    return fullName.trim().split(' ')[0][0].toUpperCase();
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('job_title', formData.job_title);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('department', formData.department);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('phone_number', formData.phone_number);

      if (newImage) {
        formDataToSend.append('avatar', newImage);
      }

      const res = await fetch(`/api/users/updateUsers/${user.id}`, {
        method: 'PUT',
        body: formDataToSend,
      });

      if (res.ok) {
        showToast?.('Success', 'User updated successfully', 'success');
        onClose();
      } else {
        showToast?.('Error', 'Error Updating User', 'error');
      }
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Error updating user');
    }
  };


  return (
    <div className={styles['frame-f5']}>
      <div className={styles['frame-f6']}>
        <div className={styles['x-f7']} onClick={onClose}><div className={styles['x-f8']}></div></div>
        <div className={styles['frame-f9']}>
          <div className={styles['x-fa']}><div className={styles['caret-down-fb']}></div></div>
          <div className={styles['x-fc']}><div className={styles['caret-up']}></div></div>
          <div className={styles['x-fd']}><div className={styles['sidebar-simple']}></div></div>
        </div>
      </div>

      <div className={styles['frame-fe']}>
        <div className={styles['frame-ff']}>
          <div className={styles['frame-100']}>
            <div className={styles['button-101']}>
              <div className={styles['text-102']}>
                <span className={styles['text-id']}>ID : #{user.identity_card_no}</span>
              </div>
              <div className={styles['copy']}></div>
            </div>
            <div className={styles['frame-103']}>
              <span className={styles['manjish-upadhaya']}>{user.name}</span>
              <span className={styles['ui-ux-designer']}>{user.job_title}</span>
            </div>
          </div>
          {/* Avatar or Fallback Initial */}
          <div className={styles['frame-104']}>
            {preview && !imageError ? (
              <img
                src={preview}
                alt="User Avatar"
                onError={() => setImageError(true)}
                className={styles['avatar-img']}
              />
            ) : (
              <div className={styles['avatar-fallback']}>
                {getInitial(user.name)}
              </div>
            )}

            {/* Edit icon overlay */}
            <label className={styles['edit-icon-overlay']}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
              <img src='/icons/edit.svg' className={styles['edit-icon']} />
            </label>
          </div>


        </div>

        <div className={styles['frame-105']}>
          {/* Name */}
          <div className={styles['input-106']}>
            <div className={styles['text-107']}>
              <label className={styles['text-employee-name-108']}>Employee Name</label>
            </div>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={styles['text-109']}
            />
          </div>

          {/* Job Title */}
          <div className={styles['input-106']}>
            <div className={styles['text-107']}>
              <label className={styles['text-employee-name-108']}>Position/Job title</label>
            </div>
            <input
              name="job_title"
              value={formData.job_title}
              onChange={handleChange}
              className={styles['text-109']}
            />
          </div>

          {/* Email */}
          <div className={styles['input-10b']}>
            <div className={styles['text-10c']}>
              <label className={styles['text-email-10d']}>Email</label>
            </div>
            <input
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={styles['text-10e']}
            />
          </div>

          {/* Department */}
          <div className={styles['input-110']}>
            <div className={styles['text-111']}>
              <label className={styles['text-department-112']}>Department</label>
            </div>
            <div className={styles['frame-113']}>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={styles['text-114']} // Reuse existing style or create a specific one for select
              >
                <option value="">Select Department</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Engineering">Engineering</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Support">Support</option>
                {/* Add more as needed */}
              </select>
              <div className={styles['caret-down-116']}></div> {/* Optional: Custom dropdown arrow */}
            </div>
          </div>


          {/* Address */}
          <div className={styles['input-10b']}>
            <div className={styles['text-10c']}>
              <label className={styles['text-email-10d']}>Address</label>
            </div>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={styles['text-10e']}
            />
          </div>

          {/* Phone Number */}
          <div className={styles['input-11c']}>
            <div className={styles['text-11d']}>
              <label className={styles['text-email-11e']}>Phone Number</label>
            </div>
            <input
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className={styles['text-11f']}
            />
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className={styles['frame-121']}>
        <div className={styles['frame-122']}>
          <div className={styles['x-123']} onClick={() => onDeleteUser(user)}>
            <div className={styles['trash']}></div>
          </div>
          <div className={styles['x-124']} onClick={handleCopyUserInfo}>
            <div className={styles['copy-125']}></div>
          </div>

        </div>

        <div className={styles['frame-126']}>
          <div className={styles['button-127']} onClick={handleSave}>
            <div className={styles['text-128']}><span className={styles['text-save']}>Save</span></div>
          </div>
          <div className={styles['button-129']} onClick={onClose}>
            <div className={styles['text-12a']}><span className={styles['text-cancel-12b']}>Cancel</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
