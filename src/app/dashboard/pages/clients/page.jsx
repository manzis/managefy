'use client';

import { useState, useEffect } from 'react';
import { 
  Search, Plus, Filter, ArrowUpDown, LayoutGrid, List,
  X, Trash2, Copy, Calendar, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import Avatar from '../../../../components/ui/Avatar';

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Drawer form state
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '', address: '', note: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/clients');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setClients(data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const openDrawer = (client = null) => {
    if (client) {
      setSelectedClient(client);
      setFormData({
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        company: client.company || '',
        address: client.address || '',
        note: client.note || ''
      });
      setIsEditing(true);
    } else {
      setSelectedClient(null);
      setFormData({
        name: '', email: '', phone: '', company: '', address: '', note: ''
      });
      setIsEditing(false);
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedClient(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const url = isEditing ? `/api/clients/${selectedClient.id}` : '/api/clients';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        fetchClients();
        closeDrawer();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to save client');
      }
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedClient) return;
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    
    try {
      const res = await fetch(`/api/clients/${selectedClient.id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchClients();
        closeDrawer();
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex w-full h-full bg-white overflow-hidden text-sm">
      {/* Left Pane - Table */}
      <div className={`flex flex-col h-full transition-all duration-500 ease-in-out ${isDrawerOpen ? 'w-[calc(100%-380px)] opacity-60' : 'w-full'}`}>
        
        {/* Top Header */}
        <div className="flex-none flex items-center justify-between px-8 py-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">User List</h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => openDrawer()} 
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-xs font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Client
            </button>
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
              <button className="p-2 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-50 transition-colors"><List className="w-4 h-4" /></button>
              <button className="p-2 text-gray-400 hover:text-gray-900 rounded-md hover:bg-gray-50 transition-colors"><LayoutGrid className="w-4 h-4" /></button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex-none flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-2">
            <button onClick={() => openDrawer()} className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
            </button>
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

        {/* Table Content */}
        <div className="flex-1 overflow-auto px-8 pb-8">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="text-gray-400 text-xs font-medium border-b border-gray-100">
                <th className="py-3 px-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-gray-900 focus:ring-gray-900" /></th>
                <th className="py-3 px-4">Serial</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4">Registration date</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {loading ? (
                <tr><td colSpan="6" className="py-8 text-center text-gray-400 text-sm">Loading...</td></tr>
              ) : filteredClients.map((client) => (
                <tr 
                  key={client.id} 
                  onClick={() => openDrawer(client)}
                  className={`border-b border-gray-50 cursor-pointer transition-colors ${selectedClient?.id === client.id ? 'bg-gray-50' : 'hover:bg-gray-50/50'}`}
                >
                  <td className="py-4 px-4">
                    <input 
                      type="checkbox" 
                      checked={selectedClient?.id === client.id} 
                      onChange={() => {}}
                      className={`rounded ${selectedClient?.id === client.id ? 'bg-black border-black text-white' : 'border-gray-300'}`} 
                    />
                  </td>
                  <td className="py-4 px-4 text-gray-600 font-medium">#CM{String(client.id).padStart(4, '0')}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 shrink-0">
                        <Avatar src={client.avatar?.startsWith('http') ? client.avatar : client.avatar ? `/${client.avatar}` : null} name={client.name} />
                      </div>
                      <span className="font-medium text-gray-900">{client.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-600">{client.email || '-'}</td>
                  <td className="py-4 px-4 text-gray-600 truncate max-w-[150px]">{client.address || '-'}</td>
                  <td className="py-4 px-4 text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {format(new Date(client.created_at), 'MMM d, yyyy')}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {!loading && filteredClients.length > 0 && (
             <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100/50 text-xs">
               <div className="flex items-center gap-1">
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors bg-gray-100/50 text-gray-900">1</button>
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors text-gray-500">2</button>
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors text-gray-500">3</button>
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors text-gray-500">4</button>
                 <button className="px-4 py-1.5 rounded-md hover:bg-gray-50 transition-colors text-gray-500">5</button>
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
        className={`fixed top-0 right-0 h-full w-[380px] bg-white shadow-2xl transition-transform duration-500 ease-in-out transform ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'} z-50 flex flex-col`}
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

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6 scrollbar-hide">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">{formData.name || 'New Client'}</h2>
            <p className="text-sm text-gray-400 mt-1">{selectedClient ? `#CM${String(selectedClient.id).padStart(4, '0')}` : 'Creating new record'}</p>
            
            <div className="mt-6">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-tr from-blue-100 to-indigo-50 p-1 flex items-center justify-center border border-indigo-100">
                <div className="w-full h-full rounded-lg overflow-hidden mix-blend-multiply">
                  <Avatar src={selectedClient?.avatar?.startsWith('http') ? selectedClient.avatar : selectedClient?.avatar ? `/${selectedClient.avatar}` : null} name={selectedClient?.name || 'Client'} />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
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

            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Email</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder="Enter email"
              />
            </div>
            
            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Phone</label>
              <input 
                type="tel" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange}
                className="w-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none" 
                placeholder="Enter phone number"
              />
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
            
            {selectedClient && (
              <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] flex justify-between items-center">
                <div>
                  <label className="block text-[11px] font-medium text-gray-400 mb-1">Registration date</label>
                  <span className="text-gray-900 text-sm font-medium">{format(new Date(selectedClient.created_at), 'MMM d, yyyy, h:mm a')}</span>
                </div>
                <Calendar className="w-4 h-4 text-gray-300" />
              </div>
            )}

            <div className="bg-[#fafafa] p-4 rounded-3xl border border-[#f0f0f0] min-h-[140px]">
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Note</label>
              <textarea 
                name="note" 
                value={formData.note} 
                onChange={handleChange}
                className="w-full h-full bg-transparent text-gray-900 text-sm font-medium focus:outline-none resize-none" 
                placeholder="Type your notes here..."
                rows="4"
              />
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex-none p-6 pb-8 flex items-center justify-between bg-white">
          <div className="flex gap-2">
            {isEditing && (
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
            <button 
              onClick={handleSave}
              disabled={isSubmitting || !formData.name}
              className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold rounded-full transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3 h-3 animate-spin" />}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/5 z-40" onClick={closeDrawer} />
      )}
    </div>
  );
}
