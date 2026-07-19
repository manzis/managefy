'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
    Edit, 
    Inbox, 
    Send, 
    FileText, 
    AlertOctagon, 
    Trash2, 
    Archive,
    Filter,
    MoreHorizontal,
    Reply,
    Forward,
    CornerUpLeft,
    CornerUpRight,
    X,
    Smile,
    RefreshCw,
    Download,
    Paperclip,
    Image as ImageIcon
} from 'lucide-react';
import { useRef } from 'react';

const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};
import Image from 'next/image';

const FOLDERS = [
    { id: 'inbox', label: 'Inbox', icon: Inbox },
    { id: 'sent', label: 'Sent', icon: Send },
    { id: 'draft', label: 'Draft', icon: FileText },
    { id: 'spam', label: 'Spam', icon: AlertOctagon },
    { id: 'trash', label: 'Trash', icon: Trash2 },
    { id: 'archive', label: 'Archive', icon: Archive },
];

export default function ChatInboxPage() {
    const [activeFolder, setActiveFolder] = useState('inbox');
    const [messages, setMessages] = useState([]);
    const [activeMessage, setActiveMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Contacts state
    const [contacts, setContacts] = useState([]);
    const [isContactsLoading, setIsContactsLoading] = useState(true);
    
    // Compose State
    const [isComposing, setIsComposing] = useState(false);
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeBody, setComposeBody] = useState('');
    const [composeAttachments, setComposeAttachments] = useState([]);
    const [showContacts, setShowContacts] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const fileInputRef = useRef(null);

    // Fetch messages
    const fetchMessages = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/messages?folder=${activeFolder}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
                // If the current active message is no longer in this folder, deselect it
                if (activeMessage && !data.messages.find(m => m.id === activeMessage)) {
                    setActiveMessage(null);
                }
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setIsLoading(false);
        }
    }, [activeFolder, activeMessage]);

    // Fetch contacts
    useEffect(() => {
        async function fetchContacts() {
            try {
                const res = await fetch('/api/users/list');
                if (res.ok) {
                    const data = await res.json();
                    setContacts(data.contacts || []);
                }
            } catch (error) {
                console.error('Error fetching contacts:', error);
            } finally {
                setIsContactsLoading(false);
            }
        }
        fetchContacts();
    }, []);

    // Re-fetch messages when folder changes
    useEffect(() => {
        fetchMessages();
        setIsComposing(false); // Close compose when switching folders
    }, [fetchMessages]);

    const filteredContacts = contacts.filter(c => 
        c.name.toLowerCase().includes(composeTo.toLowerCase()) || 
        c.email.toLowerCase().includes(composeTo.toLowerCase())
    );

    const handleSendMessage = async () => {
        if (!composeTo.trim() || !composeBody.trim()) return;
        setIsSending(true);
        try {
            const formData = new FormData();
            formData.append('toEmail', composeTo);
            formData.append('subject', composeSubject);
            formData.append('body', composeBody);
            composeAttachments.forEach(file => {
                formData.append('files', file);
            });

            const res = await fetch('/api/messages', {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                setIsComposing(false);
                setComposeTo('');
                setComposeSubject('');
                setComposeBody('');
                setComposeAttachments([]);
                // If we are in the 'sent' folder, refresh to show the new message
                if (activeFolder === 'sent') {
                    fetchMessages();
                } else {
                    // Otherwise, switch to sent folder
                    setActiveFolder('sent');
                }
            } else {
                const err = await res.json();
                alert(err.error || 'Failed to send message');
            }
        } catch (error) {
            console.error('Send error:', error);
        } finally {
            setIsSending(false);
        }
    };

    const handleReply = () => {
        if (!selectedMessageData) return;
        setIsComposing(true);
        setComposeTo(selectedMessageData.senderEmail);
        setComposeSubject(
            selectedMessageData.subject?.startsWith('Re:') 
                ? selectedMessageData.subject 
                : `Re: ${selectedMessageData.subject || ''}`
        );
        setComposeBody('');
        setComposeAttachments([]);
    };

    const handleTrashMessage = async (id, e) => {
        if (e) e.stopPropagation();
        
        try {
            // If already in trash, delete permanently
            if (activeFolder === 'trash') {
                const res = await fetch(`/api/messages/${id}`, {
                    method: 'DELETE'
                });
                if (res.ok) {
                    setMessages(prev => prev.filter(m => m.id !== id));
                    if (activeMessage === id) setActiveMessage(null);
                }
                return;
            }

            // Otherwise, move to trash
            const res = await fetch(`/api/messages/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'trash' })
            });
            if (res.ok) {
                // Remove from local state
                setMessages(prev => prev.filter(m => m.id !== id));
                if (activeMessage === id) setActiveMessage(null);
            }
        } catch (error) {
            console.error('Error trashing message:', error);
        }
    };

    const selectedMessageData = messages.find(m => m.id === activeMessage);

    // Auto-mark as read when selecting
    useEffect(() => {
        if (selectedMessageData && !selectedMessageData.is_read && activeFolder === 'inbox') {
            fetch(`/api/messages/${selectedMessageData.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'read' })
            }).then(res => {
                if (res.ok) {
                    setMessages(prev => prev.map(m => m.id === selectedMessageData.id ? { ...m, is_read: true } : m));
                }
            });
        }
    }, [selectedMessageData, activeFolder]);

    return (
        <div className="flex w-full h-[calc(100vh-80px)] bg-white overflow-hidden">
            
            {/* Sidebar Navigation */}
            <div className="w-[200px] flex-shrink-0 border-r border-gray-100 flex flex-col p-4">
                <button 
                    onClick={() => {
                        setIsComposing(true);
                        setActiveMessage(null);
                        setComposeTo('');
                        setComposeSubject('');
                        setComposeBody('');
                        setComposeAttachments([]);
                    }}
                    className="flex items-center justify-center gap-2 w-full bg-black hover:bg-gray-800 text-white rounded-[14px] py-3 mb-6 font-medium transition-colors"
                >
                    <Edit className="w-4 h-4" />
                    Compose
                </button>

                <div className="flex flex-col gap-1">
                    {FOLDERS.map((folder) => {
                        const Icon = folder.icon;
                        const isActive = activeFolder === folder.id;
                        return (
                            <button
                                key={folder.id}
                                onClick={() => setActiveFolder(folder.id)}
                                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                    isActive 
                                    ? 'bg-transparent text-gray-900 font-semibold' 
                                    : 'text-gray-500 hover:bg-gray-50'
                                }`}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-gray-900' : 'text-gray-400'}`} strokeWidth={isActive ? 2.5 : 2} />
                                {folder.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Message List */}
            <div className="w-[320px] flex-shrink-0 border-r border-gray-100 flex flex-col bg-[#F9FAFB]/50">
                
                {/* List Header */}
                <div className="h-14 flex items-center justify-between px-4 border-b border-gray-100 bg-white shadow-sm z-10">
                    <div className="flex items-center gap-2">
                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                        <span className="text-sm font-medium text-gray-700 capitalize">{activeFolder}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button 
                            onClick={fetchMessages}
                            className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
                            title="Refresh"
                        >
                            <RefreshCw className={`w-4 h-4 text-gray-400 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <Filter className="w-4 h-4 text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* List Items */}
                <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-20">
                            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-400">
                            No messages in {activeFolder}
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isActive = activeMessage === msg.id && !isComposing;
                            return (
                                <div 
                                    key={msg.id}
                                    onClick={() => {
                                        setActiveMessage(msg.id);
                                        setIsComposing(false);
                                    }}
                                    className={`group flex items-start gap-3 p-4 border-b border-gray-50 cursor-pointer transition-colors relative ${
                                        isActive ? 'bg-white shadow-[0_0_15px_rgba(0,0,0,0.03)] relative z-10' : 'hover:bg-gray-50'
                                    } ${!msg.is_read && activeFolder === 'inbox' ? 'bg-blue-50/20' : ''}`}
                                >
                                    <img 
                                        src={msg.avatar} 
                                        alt={msg.sender} 
                                        className="w-10 h-10 rounded-full object-cover flex-shrink-0 bg-white border border-gray-100 p-0.5"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                            <h4 className={`text-sm truncate ${isActive || (!msg.is_read && activeFolder === 'inbox') ? 'font-semibold text-gray-900' : 'font-medium text-gray-900'}`}>
                                                {msg.sender}
                                            </h4>
                                            <span className={`text-[11px] whitespace-nowrap ml-2 ${isActive ? 'font-medium text-gray-500' : 'text-gray-400'}`}>
                                                {msg.time}
                                            </span>
                                        </div>
                                        <p className={`text-[13px] truncate ${isActive || (!msg.is_read && activeFolder === 'inbox') ? 'text-gray-700 font-medium' : 'text-gray-500'}`}>
                                            {msg.subject}
                                        </p>
                                        {msg.sender !== msg.snippet && (
                                            <p className="text-[12px] truncate text-gray-400 mt-0.5">
                                                {msg.snippet}
                                            </p>
                                        )}
                                    </div>
                                    {!msg.is_read && activeFolder === 'inbox' && (
                                        <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-2"></div>
                                    )}

                                    {/* Hover Actions */}
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-lg p-1 shadow-sm border border-gray-100 flex items-center gap-1 z-20">
                                        <button 
                                            onClick={(e) => handleTrashMessage(msg.id, e)}
                                            className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                                            title={activeFolder === 'trash' ? 'Delete Permanently' : 'Move to Trash'}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Message Detail / Compose View */}
            <div className="flex-1 flex flex-col bg-[#F9FAFB]/30 overflow-hidden relative">
                {isComposing ? (
                    <div className="flex-1 flex flex-col p-6 max-w-4xl mx-auto w-full overflow-y-auto custom-scrollbar">
                        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm flex flex-col flex-1 overflow-hidden">
                            {/* Compose Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                                <h2 className="text-lg font-bold text-gray-900">New Message</h2>
                                <button 
                                    onClick={() => setIsComposing(false)}
                                    className="p-2 hover:bg-gray-200 rounded-lg text-gray-400 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Compose Fields */}
                            <div className="flex flex-col flex-1">
                                <div className="flex items-center px-6 py-3 border-b border-gray-50 relative">
                                    <span className="text-sm font-medium text-gray-400 w-16">To:</span>
                                    <input 
                                        type="text" 
                                        value={composeTo}
                                        onChange={(e) => {
                                            setComposeTo(e.target.value);
                                            setShowContacts(true);
                                        }}
                                        onFocus={() => setShowContacts(true)}
                                        onBlur={() => setTimeout(() => setShowContacts(false), 200)}
                                        placeholder="Email address or name"
                                        className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-300"
                                        autoFocus
                                        disabled={isContactsLoading}
                                    />
                                    {/* Contacts Dropdown */}
                                    {showContacts && filteredContacts.length > 0 && (
                                        <div className="absolute top-[100%] left-24 w-80 bg-white border border-gray-100 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto custom-scrollbar p-2">
                                            <div className="text-xs font-semibold text-gray-400 px-3 py-2 uppercase tracking-wider">Suggested Contacts</div>
                                            {filteredContacts.map((contact, idx) => (
                                                <button 
                                                    key={idx}
                                                    onClick={() => {
                                                        setComposeTo(contact.email);
                                                        setShowContacts(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg text-left transition-colors"
                                                >
                                                    <img src={contact.avatar} alt={contact.name} className="w-8 h-8 rounded-full" />
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-sm font-medium text-gray-900 truncate">{contact.name}</span>
                                                        <span className="text-xs text-gray-500 truncate">{contact.email}</span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center px-6 py-3 border-b border-gray-50">
                                    <span className="text-sm font-medium text-gray-400 w-16">Subject:</span>
                                    <input 
                                        type="text" 
                                        value={composeSubject}
                                        onChange={(e) => setComposeSubject(e.target.value)}
                                        placeholder="Message subject"
                                        className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-300"
                                    />
                                </div>

                                {/* Editor Area */}
                                <div className="flex-1 p-6 flex flex-col">
                                    <textarea 
                                        value={composeBody}
                                        onChange={(e) => setComposeBody(e.target.value)}
                                        placeholder="Write your message here..."
                                        className="w-full flex-1 resize-none bg-transparent text-gray-700 text-[15px] leading-relaxed outline-none placeholder:text-gray-300"
                                    ></textarea>
                                    
                                    {/* Attachment Chips */}
                                    {composeAttachments.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-50">
                                            {composeAttachments.map((file, idx) => (
                                                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-700">
                                                    <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="max-w-[150px] truncate">{file.name}</span>
                                                    <button 
                                                        onClick={() => setComposeAttachments(prev => prev.filter((_, i) => i !== idx))}
                                                        className="p-0.5 hover:bg-gray-200 rounded-md text-gray-500 transition-colors"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                                {/* Compose Footer */}
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="file" 
                                        multiple 
                                        className="hidden" 
                                        ref={fileInputRef}
                                        onChange={(e) => {
                                            if (e.target.files) {
                                                setComposeAttachments(prev => [...prev, ...Array.from(e.target.files)]);
                                            }
                                        }}
                                    />
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 hover:bg-gray-200 rounded-lg text-gray-400 transition-colors" 
                                        title="Attach File"
                                    >
                                        <Paperclip className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 hover:bg-gray-200 rounded-lg text-gray-400 transition-colors" 
                                        title="Insert Image"
                                    >
                                        <ImageIcon className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => setIsComposing(false)}
                                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                                    >
                                        Discard
                                    </button>
                                    <button 
                                        onClick={handleSendMessage}
                                        disabled={!composeTo.trim() || !composeBody.trim() || isSending}
                                        className={`flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium rounded-full shadow-sm transition-colors ${isSending ? 'opacity-70' : ''}`}
                                    >
                                        {isSending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                        {isSending ? 'Sending...' : 'Send Message'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : selectedMessageData ? (
                    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4 lg:p-8 overflow-y-auto custom-scrollbar">
                        
                        {/* Header Details */}
                        <div className="flex items-start justify-between mb-8">
                            <div className="flex-1 pr-4">
                                <h1 className="text-xl font-bold text-gray-900 mb-6">{selectedMessageData.subject}</h1>
                                <div className="flex items-center gap-3">
                                    <img 
                                        src={selectedMessageData.avatar} 
                                        alt={selectedMessageData.sender} 
                                        className="w-10 h-10 rounded-xl object-cover bg-white"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-gray-900">{selectedMessageData.sender}</span>
                                            <span className="text-xs text-gray-500">{selectedMessageData.senderEmail}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-0.5">{selectedMessageData.date} at {selectedMessageData.time}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button 
                                    onClick={handleReply}
                                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors" 
                                    title="Reply"
                                >
                                    <CornerUpLeft className="w-4 h-4" />
                                </button>
                                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors" title="Forward">
                                    <CornerUpRight className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => handleTrashMessage(selectedMessageData.id)}
                                    className="p-2 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-400 transition-colors" 
                                    title="Move to Trash"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
                                    <MoreHorizontal className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Message Body Box */}
                        <div className="bg-white rounded-[24px] border border-gray-100 p-8 lg:p-12 shadow-sm flex flex-col mb-8 min-h-[300px]">
                            <div className="text-gray-700 text-[15px] leading-relaxed whitespace-pre-wrap flex-1">
                                {selectedMessageData.content}
                            </div>
                            
                            {/* Received Attachments */}
                            {selectedMessageData.attachments && selectedMessageData.attachments.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Attachments ({selectedMessageData.attachments.length})</h4>
                                    <div className="flex flex-wrap gap-4">
                                        {selectedMessageData.attachments.map((att, idx) => {
                                            const isImage = att.type?.startsWith('image/');
                                            return (
                                                <a 
                                                    key={idx} 
                                                    href={att.url} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="group relative flex flex-col w-48 border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-gray-50"
                                                >
                                                    {isImage ? (
                                                        <div className="w-full h-32 relative bg-gray-100">
                                                            <img src={att.url} alt={att.name} className="absolute inset-0 w-full h-full object-cover" />
                                                        </div>
                                                    ) : (
                                                        <div className="w-full h-32 flex flex-col items-center justify-center bg-gray-100 text-gray-400 gap-2">
                                                            <FileText className="w-8 h-8" />
                                                            <span className="text-xs font-medium uppercase">{att.type?.split('/')[1] || 'FILE'}</span>
                                                        </div>
                                                    )}
                                                    <div className="p-3 bg-white flex items-center justify-between">
                                                        <div className="flex flex-col min-w-0">
                                                            <span className="text-sm font-medium text-gray-900 truncate">{att.name}</span>
                                                            <span className="text-xs text-gray-500">{formatBytes(att.size)}</span>
                                                        </div>
                                                        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Download className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-400 flex-col gap-4">
                        <Inbox className="w-12 h-12 opacity-20" />
                        <p>Select a message to read</p>
                    </div>
                )}

                {/* Sticky Action Footer */}
                {!isComposing && selectedMessageData && (
                    <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-white rounded-full p-1.5 shadow-md border border-gray-100">
                        <button 
                            onClick={handleReply}
                            className="flex items-center gap-2 px-4 py-1.5 hover:bg-gray-50 rounded-full text-sm font-medium text-gray-600 transition-colors"
                        >
                            <CornerUpLeft className="w-4 h-4" />
                            Reply
                        </button>
                        <button className="flex items-center gap-2 px-4 py-1.5 hover:bg-gray-50 rounded-full text-sm font-medium text-gray-600 transition-colors">
                            Forward
                            <CornerUpRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            
        </div>
    );
}
