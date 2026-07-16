'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Search, Plus, Filter, ArrowUpDown, LayoutGrid, List,
  X, Trash2, Copy, Calendar, Loader2, Upload, ChevronDown
} from 'lucide-react';
import { format } from 'date-fns';
import { useSession } from 'next-auth/react';
import { useToast } from '../../../../components/toast/ToastContext';
import Avatar from '../../../../components/ui/Avatar';
import EmployeeProfileModal from './components/EmployeeProfileModal';

export default function MyTeamsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', department: '', role: '' });
  const fileInputRef = useRef(null);
  
  // Drawer form state
  const [formData, setFormData] = useState({
    name: '', idNo: '', email: '', phone: '', address: '', 
    department: '', department_id: '', job_title: '', position_id: '', role: 'Employee', password: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [dbPositions, setDbPositions] = useState([]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const [resUsers, resPos] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/organization/positions')
      ]);
      const dataUsers = await resUsers.json();
      const dataPos = await resPos.ok ? await resPos.json() : [];
      
      if (!resUsers.ok) throw new Error(dataUsers.error || 'Failed to fetch users');
      setUsers(dataUsers);
      setDbPositions(Array.isArray(dataPos) ? dataPos : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openDrawer = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        name: user.name || '',
        idNo: user.identity_card_no || '',
        email: user.email || '',
        phone: user.phone_number || user.phone || '',
        address: user.address || '',
        department: user.department || '',
        department_id: user.department_id || '',
        job_title: user.job_title || '',
        position_id: user.position_id || '',
        role: user.role || 'Employee',
        password: '' // Don't populate password on edit
      });
      setAvatarPreview(user.profile_path && user.profile_path !== 'default.png' ? user.profile_path : null);
      setAvatarFile(null);
      setIsEditing(true);
    } else {
      setSelectedUser(null);
      setFormData({
        name: '', idNo: '', email: '', phone: '', address: '', 
        department: '', department_id: '', job_title: '', position_id: '', role: 'Employee', password: ''
      });
      setAvatarPreview(null);
      setAvatarFile(null);
      setIsEditing(false);
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedUser(null);
  };

  const handleChange = (e) => {
    if (e.target.name === 'position_id') {
      const posId = parseInt(e.target.value);
      const pos = dbPositions.find(p => p.id === posId);
      if (pos) {
        setFormData({ 
          ...formData, 
          position_id: pos.id,
          job_title: pos.name,
          department_id: pos.department_id || '',
          department: pos.departments?.name || ''
        });
      } else {
        setFormData({
          ...formData,
          position_id: '',
          job_title: '',
          department_id: '',
          department: ''
        });
      }
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('department', formData.department);
      if (formData.department_id) data.append('department_id', formData.department_id);
      if (formData.position_id) data.append('position_id', formData.position_id);
      data.append('address', formData.address);
      
      if (isEditing) {
        data.append('job_title', formData.job_title);
        data.append('phone_number', formData.phone);
      } else {
        data.append('idNo', formData.idNo);
        data.append('position', formData.job_title);
        data.append('role', formData.role);
        data.append('phone', formData.phone);
        if (formData.password) {
          data.append('password', formData.password);
        }
      }
      
      if (avatarFile) {
        data.append('avatar', avatarFile);
      }

      const url = isEditing ? `/api/users/updateUsers/${selectedUser.id}` : '/api/users/create_users';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: data
      });

      if (res.ok) {
        showToast?.('Success', `User ${isEditing ? 'updated' : 'created'} successfully`, 'success');
        fetchUsers();
        closeDrawer();
      } else {
        const errorData = await res.json();
        showToast?.('Error', errorData.message || errorData.error || 'Failed to save user', 'error');
      }
    } catch (error) {
      console.error('Save error:', error);
      showToast?.('Error', 'An unexpected error occurred', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInvite = (e) => {
    e.preventDefault();
    // Simulate sending invite
    showToast?.('Success', `Invite sent to ${inviteData.email}`, 'success');
    setIsInviteModalOpen(false);
    setInviteData({ email: '', department: '', role: '' });
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedUser.name}?`)) return;
    
    try {
      const res = await fetch(`/api/users/delete/${selectedUser.id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast?.('Success', 'User deleted successfully', 'success');
        fetchUsers();
        closeDrawer();
      } else {
        showToast?.('Error', 'Failed to delete user', 'error');
      }
    } catch (error) {
      console.error('Delete error:', error);
      showToast?.('Error', 'An unexpected error occurred', 'error');
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name && u.name.toLowerCase().includes(search.toLowerCase())) || 
    (u.email && u.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex w-full h-full bg-white overflow-hidden text-sm">
      {/* Left Pane - Content */}
      <div className={`flex flex-col h-full transition-all duration-500 ease-in-out ${isDrawerOpen ? 'w-[calc(100%-420px)] opacity-60' : 'w-full'}`}>
        
        {/* Top Header */}
        <div className="flex-none flex items-center justify-between px-8 py-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">User List</h1>
          <div className="flex items-center gap-4">
            {isAdmin && (
              <>
                <button onClick={() => openDrawer()} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-xs font-medium hover:bg-gray-800 transition-colors shadow-sm">
                  <Plus className="w-4 h-4" />
                  Add User
                </button>
                <button onClick={() => setIsInviteModalOpen(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 bg-white text-gray-700 text-xs font-medium hover:bg-gray-50 transition-colors shadow-sm">
                  Invite to Team
                </button>
              </>
            )}
            <div className="flex items-center gap-2 bg-gray-50/80 p-1 rounded-lg border border-gray-100">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-900'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-900'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex-none flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button onClick={() => openDrawer()} className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            )}
            <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Filter className="w-4 h-4" />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50/80 border border-gray-100 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto px-8 pb-8">
          {loading ? (
            <div className="py-8 text-center text-gray-400 text-sm flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading users...
            </div>
          ) : viewMode === 'list' ? (
            // LIST VIEW
            <>
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="text-gray-400 text-xs font-medium border-b border-gray-100">
                    <th className="py-3 px-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-gray-900 focus:ring-gray-900" /></th>
                    <th className="py-3 px-4">Serial</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Position</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Registration date</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {filteredUsers.length === 0 ? (
                    <tr><td colSpan="7" className="py-8 text-center text-gray-400 text-sm">No users found.</td></tr>
                  ) : filteredUsers.map((user) => (
                    <tr 
                      key={user.id} 
                      onClick={() => openDrawer(user)}
                      className={`border-b border-gray-50 cursor-pointer transition-colors ${selectedUser?.id === user.id ? 'bg-gray-50' : 'hover:bg-gray-50/50'}`}
                    >
                      <td className="py-4 px-4">
                        <input 
                          type="checkbox" 
                          checked={selectedUser?.id === user.id} 
                          onChange={() => {}}
                          className={`rounded ${selectedUser?.id === user.id ? 'bg-black border-black text-white' : 'border-gray-300'}`} 
                        />
                      </td>
                      <td className="py-4 px-4 text-gray-600 font-medium">#{user.identity_card_no || String(user.id).padStart(4, '0')}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 shrink-0">
                            <Avatar src={user.profile_path?.startsWith('http') ? user.profile_path : user.profile_path !== 'default.png' && user.profile_path ? `/${user.profile_path.replace(/^\//, '')}` : null} name={user.name} />
                          </div>
                          <span className="font-medium text-gray-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{user.email || '-'}</td>
                      <td className="py-4 px-4 text-gray-600">{user.job_title || '-'}</td>
                      <td className="py-4 px-4 text-gray-600">
                        <span className="px-2 py-1 bg-gray-50 rounded text-xs font-medium text-gray-600 border border-gray-100">
                          {user.department || '-'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {format(new Date(user.created_at || new Date()), 'MMM d, yyyy')}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            // GRID VIEW
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
              {filteredUsers.length === 0 ? (
                <div className="col-span-full py-8 text-center text-gray-400 text-sm">No users found.</div>
              ) : filteredUsers.map((user) => (
                <div 
                  key={user.id}
                  onClick={() => openDrawer(user)}
                  className={`bg-white border rounded-2xl p-5 cursor-pointer transition-all hover:shadow-md hover:border-gray-200 flex flex-col gap-4 ${selectedUser?.id === user.id ? 'border-gray-900 shadow-sm ring-1 ring-gray-900' : 'border-gray-100'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                      <Avatar src={user.profile_path?.startsWith('http') ? user.profile_path : user.profile_path !== 'default.png' && user.profile_path ? `/${user.profile_path.replace(/^\//, '')}` : null} name={user.name} />
                    </div>
                    <span className="text-[11px] font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">#{user.identity_card_no || user.id}</span>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 truncate">{user.name}</h3>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                  </div>

                  <div className="flex flex-col gap-1.5 mt-1 pt-4 border-t border-gray-50">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Position</span>
                      <span className="font-medium text-gray-700">{user.job_title || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">Department</span>
                      <span className="font-medium text-gray-700">{user.department || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-2">
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{format(new Date(user.created_at || new Date()), 'MMM yyyy')}</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">{user.role || 'USER'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Pagination Controls */}
          {!loading && filteredUsers.length > 0 && viewMode === 'list' && (
             <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100/50 text-xs">
               <div className="flex items-center gap-1">
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors bg-gray-100/50 text-gray-900">1</button>
               </div>
               <div className="flex items-center gap-1 border border-gray-100 rounded-md overflow-hidden">
                 <button className="px-4 py-1.5 hover:bg-gray-50 transition-colors text-gray-500 border-r border-gray-100">{'<'}</button>
                 <button className="px-4 py-1.5 hover:bg-gray-50 transition-colors text-gray-500">{'>'}</button>
               </div>
             </div>
          )}
        </div>
      </div>

      {/* Right Pane - Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-[420px] bg-white shadow-2xl transition-transform duration-500 ease-in-out transform ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'} z-50 flex flex-col`}
      >
        {/* Drawer Header */}
        <div className="flex-none p-6 flex justify-between items-start">
          <div className="flex gap-2">
            <button className="p-1.5 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors"><LayoutGrid className="w-4 h-4" /></button>
          </div>
          <button onClick={closeDrawer} className="p-1.5 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6 scrollbar-hide">
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-900">{formData.name || 'New User'}</h2>
              {selectedUser && (
                <button 
                  onClick={() => setIsProfileModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f4f1fe] text-[#a394f9] hover:bg-[#eae4fd] text-xs font-semibold rounded-full transition-colors border border-[#e2dafc]"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View Profile
                </button>
              )}
            </div>
            <p className="text-sm text-gray-400 mt-1">{selectedUser ? `#${selectedUser.identity_card_no || String(selectedUser.id).padStart(4, '0')}` : 'Creating new record'}</p>
            
            <div className="mt-6 flex items-center gap-4">
              <div 
                className="relative w-16 h-16 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-50 p-1 flex items-center justify-center border border-gray-100 cursor-pointer overflow-hidden group"
                onClick={() => fileInputRef.current?.click()}
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full rounded-lg object-cover" />
                ) : (
                  <span className="text-gray-400 font-semibold">{formData.name?.[0]?.toUpperCase() || '?'}</span>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Upload className="w-4 h-4 text-white" />
                </div>
              </div>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
              <div className="text-xs text-gray-400">
                <p className="font-medium text-gray-600">Profile Picture</p>
                <p>Click to upload image</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1 bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange}
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                  placeholder="Enter name"
                />
              </div>
              <div className="w-[120px] bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">ID No</label>
                <input 
                  type="text" 
                  name="idNo" 
                  value={formData.idNo} 
                  onChange={handleChange}
                  disabled={isEditing}
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none disabled:opacity-50" 
                  placeholder="ID No"
                />
              </div>
            </div>

            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Email</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder="Enter email (used for login)"
              />
            </div>

            <div className="flex gap-3">
              <div className="flex-1 bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] relative">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Role</label>
                <select 
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none appearance-none pr-8 cursor-pointer"
                >
                  <option value="Employee">Employee</option>
                  <option value="Admin">Admin</option>
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 pointer-events-none" />
              </div>
              <div className="flex-1 bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] opacity-70">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Department</label>
                <input 
                  type="text" 
                  name="department"
                  value={formData.department}
                  readOnly
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-not-allowed"
                  placeholder="Auto-selected by position"
                />
              </div>
            </div>

            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] relative">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Position / Job Title</label>
              <select 
                name="position_id" 
                value={formData.position_id} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none appearance-none pr-8 cursor-pointer" 
              >
                <option value="">Select Position</option>
                {dbPositions.map(pos => (
                  <option key={pos.id} value={pos.id}>{pos.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 mt-1 pointer-events-none" />
            </div>
            
            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Password {isEditing && '(Leave blank to keep unchanged)'}</label>
              <input 
                type="password" 
                name="password" 
                value={formData.password} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder={isEditing ? "Leave blank to keep unchanged" : "Create secure password"}
              />
            </div>

            <div className="flex gap-3">
              <div className="flex-[2] bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Phone</label>
                <input 
                  type="tel" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleChange}
                  className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                  placeholder="Enter phone"
                />
              </div>
              {selectedUser && (
                <div className="flex-1 bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
                  <label className="block text-[11px] font-medium text-gray-400 mb-1">Registered</label>
                  <span className="text-gray-900 text-sm font-medium truncate block">{format(new Date(selectedUser.created_at || new Date()), 'MMM d, yyyy')}</span>
                </div>
              )}
            </div>

            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Address</label>
              <input 
                type="text" 
                name="address" 
                value={formData.address} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder="Enter address"
              />
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex-none p-6 pb-8 flex items-center justify-between bg-white">
          <div className="flex gap-2">
            {isEditing && isAdmin && (
              <button onClick={handleDelete} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {formData.email && (
              <button 
                onClick={() => navigator.clipboard.writeText(formData.email)} 
                className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
                title="Copy Email"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={closeDrawer}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors px-2"
            >
              Cancel
            </button>
            {isAdmin && (
              <button 
                onClick={handleSave}
                disabled={isSubmitting || !formData.name || (!isEditing && !formData.password)}
                className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold rounded-full transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3 h-3 animate-spin" />}
                Save
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/5 z-40" onClick={closeDrawer} />
      )}

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-[400px] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-900">Invite to Team</h2>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleInvite} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={inviteData.email}
                  onChange={(e) => setInviteData({...inviteData, email: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="colleague@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Department</label>
                <input 
                  type="text" 
                  value={inviteData.department}
                  onChange={(e) => setInviteData({...inviteData, department: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="e.g. Engineering, Design"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Role / Job Title</label>
                <input 
                  type="text" 
                  value={inviteData.role}
                  onChange={(e) => setInviteData({...inviteData, role: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  placeholder="e.g. Senior Developer"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsInviteModalOpen(false)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-black rounded-xl hover:bg-gray-800 transition-colors">Send Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Profile Modal */}
      {selectedUser && (
        <EmployeeProfileModal 
          isOpen={isProfileModalOpen} 
          onClose={() => setIsProfileModalOpen(false)} 
          userId={selectedUser.id} 
        />
      )}
    </div>
  );
}
