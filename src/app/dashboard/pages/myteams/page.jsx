'use client';

import { useState } from 'react';
import TopNav from './components/topNav';
import ViewToggle from './components/viewToggle';
import ListView from './components/listview';
import GridView from './components/gridview';
import Pagination from './components/pagination';
import CreateUserForm from './components/createUser';
import EditUserModal from './components/editUser';
import { SearchProvider } from '../../../../context/teamSearchContext';
import { SelectionProvider } from '../../../../context/selectionContext';
import { useToast } from '../../../../components/toast/ToastContext'; // Adjust path based on your setup

import styles from './team.module.css';

export default function Page() {


  const { showToast } = useToast();
  const [viewType, setViewType] = useState('list');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [viewUser, setViewUser] = useState(null); // For view user modal, optional
  const [users, setUsers] = useState([]); // Optional: if you're storing and managing user data here

  // You can show a modal, route to a profile, or log to console for View
  const handleViewUser = (user) => {
    console.log("View user:", user);
    setViewUser(user); // or trigger a view modal
  };

  const handleEditUser = (user) => {
    setEditUser(user);
  };
  const handleDeleteUser = async (user) => {
    console.log("ID", user.id);
  
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        const res = await fetch(`/api/users/delete/${user.id}`, { method: 'DELETE' });
  
        if (res.ok) {
          const data = await res.json();
          console.log('Delete success:', data.message);
          showToast?.('Success', 'User deleted successfully', 'success');
          setUsers(prev => prev.filter(u => u.id !== user.id));
          setEditUser(null);

          
        } else {
          const errorData = await res.json();
          console.error('Delete failed:', errorData.message);
          showToast?.('Failed', 'User deletion failed', 'error');
          alert(`Failed to delete user: ${errorData.message}`);
        }
  
      } catch (err) {
        console.error('Request error while deleting user:', err);
        alert('An unexpected error occurred while deleting the user.');
      }
    }
  };
  

  return (
    <SearchProvider>
      <SelectionProvider>
        <div className={styles['main-container']}>
          <TopNav onAddUserClick={() => setShowCreateForm(true)} />

          <div className={styles['frame-16']}>
            <ViewToggle viewType={viewType} setViewType={setViewType} />

            <div className={styles['transition-wrapper']}>
              <div key={viewType} className={styles['fade-in']}>
                {viewType === 'list' ? (
                  <ListView
                    onViewUser={handleViewUser}
                    onEditUser={handleEditUser}
                    onDeleteUser={handleDeleteUser}
                  />
                ) : (
                  <GridView />
                )}
              </div>
            </div>
          </div>

          {showCreateForm && (
            <div className={styles['create-user-overlay']}>
              
                <CreateUserForm onClose={() => setShowCreateForm(false)} />
              
            </div>
          )}

          {editUser && (
            <div className={styles['edit-user-overlay']}>
              
                <EditUserModal user={editUser} onClose={() => setEditUser(null)} onDeleteUser={handleDeleteUser} />
              
            </div>
          )}

          {/* Optional: View Profile Modal */}
          {/* {viewUser && (
            <ViewUserModal user={viewUser} onClose={() => setViewUser(null)} />
          )} */}
        </div>
      </SelectionProvider>
    </SearchProvider>
  );
}
