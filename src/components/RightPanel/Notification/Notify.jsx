'use client';

import React, { forwardRef, useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Avatar from '../../ui/Avatar';

const Notification = forwardRef(({ onClose }, ref) => {
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // all, notice, task_update, activity
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const router = useRouter();

  const handleNotificationClick = (notification, e) => {
    if (e) e.stopPropagation();
    if (!notification.is_read) markAsRead(notification.id);
    
    if (notification.task_id) {
      if (notification.project_id && notification.space_name) {
        // Spaces URLs typically have the space name lowercased or exact
        router.push(`/dashboard/spaces/${encodeURIComponent(notification.space_name)}/${notification.project_id}/tasks/${notification.task_id}`);
      } else {
        router.push(`/dashboard/tasks/${notification.task_id}`);
      }
      if (onClose) onClose();
    } else {
      setSelectedNotification(notification);
    }
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: 'PATCH' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (error) {
      console.error(error);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'all') return true;
    if (activeTab === 'notice') return n.type === 'notice';
    if (activeTab === 'updates') return n.type === 'task_update';
    if (activeTab === 'activities') return ['activity', 'reminder'].includes(n.type);
    if (activeTab === 'mentions') return n.type === 'mention';
    return true;
  }).sort((a, b) => {
    // Sort unread first, then by date
    if (a.is_read === b.is_read) return new Date(b.created_at) - new Date(a.created_at);
    return a.is_read ? 1 : -1;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'notice':
        return <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg></div>;
      case 'task_update':
        return <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0 text-orange-600"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg></div>;
      case 'mention':
        return <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 text-indigo-600"><span className="text-sm font-bold">@</span></div>;
      default:
        return <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 text-gray-600"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg></div>;
    }
  };

  const getUnreadCount = (tabId) => {
    return notifications.filter(n => {
      if (n.is_read) return false;
      if (tabId === 'all') return true;
      if (tabId === 'notice') return n.type === 'notice';
      if (tabId === 'updates') return n.type === 'task_update';
      if (tabId === 'activities') return ['activity', 'reminder'].includes(n.type);
      if (tabId === 'mentions') return n.type === 'mention';
      return false;
    }).length;
  };

  const tabs = [
    { id: 'all', label: 'All', unread: getUnreadCount('all') },
    { id: 'notice', label: 'Notices', unread: getUnreadCount('notice') },
    { id: 'updates', label: 'Updates', unread: getUnreadCount('updates') },
    { id: 'activities', label: 'Activities', unread: getUnreadCount('activities') },
    { id: 'mentions', label: 'Mentions', unread: getUnreadCount('mentions') },
  ];

  // Helper for safe time formatting to fix timezone mismatch
  const formatTimeSafe = (dateInput) => {
    let date = new Date(dateInput);
    if (date > new Date()) {
      if (date.getTime() - Date.now() > 60000) {
        date = new Date(date.getTime() - (5 * 60 + 45) * 60 * 1000);
      }
      if (date > new Date()) date = new Date();
    }
    return formatDistanceToNow(date, { addSuffix: true });
  };

  return createPortal(
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 z-[9998] bg-black/20 backdrop-blur-[2px] transition-opacity" 
        onClick={onClose}
      />
      {/* Drawer */}
      <div 
        ref={ref}
        className="fixed top-0 right-0 z-[9999] h-full w-[400px] bg-white shadow-[-10px_0_30px_rgba(0,0,0,0.1)] flex flex-col transform transition-transform duration-300 ease-in-out overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <h2 className="text-[16px] font-semibold text-gray-900">Notifications</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchNotifications}
              disabled={loading}
              className={`w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors ${loading ? 'text-gray-300' : 'text-gray-500'}`}
              title="Refresh notifications"
            >
              <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 px-6 pt-2 border-b border-gray-100 shrink-0 overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[13px] font-medium transition-colors ${
                activeTab === tab.id ? 'text-black' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {tab.label}
                {tab.unread > 0 && (
                  <span className="inline-flex items-center justify-center px-1.5 min-w-[16px] h-4 rounded-full bg-blue-500 text-white text-[10px] font-bold">
                    {tab.unread}
                  </span>
                )}
              </div>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-black rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center h-full text-[13px] text-gray-400">Loading...</div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-gray-400">
              <svg className="w-12 h-12 mb-3 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <span className="text-[13px]">No notifications in this category.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {filteredNotifications.map(notification => (
                <div 
                  key={notification.id}
                  onClick={(e) => handleNotificationClick(notification, e)}
                  className={`flex gap-3 p-4 rounded-xl transition-colors hover:bg-gray-50 cursor-pointer ${!notification.is_read ? 'bg-[#f0f7ff] border border-blue-100' : 'border border-transparent'}`}
                >
                  {/* Icon or Avatar */}
                  <div className="w-8 h-8 shrink-0">
                    {notification.actor?.name ? (
                      <Avatar 
                        src={notification.actor.avatar?.startsWith('http') ? notification.actor.avatar : notification.actor.avatar ? `/${notification.actor.avatar}` : null} 
                        name={notification.actor.name} 
                      />
                    ) : (
                      getIcon(notification.type)
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-[13px] leading-tight text-gray-800 break-words w-full">
                        {notification.title && <div className="font-semibold mb-1 text-black">{notification.title}</div>}
                        {notification.actor?.name && <span className="font-semibold text-black">{notification.actor.name} </span>}
                        {notification.content}
                        
                        {notification.image_url && (
                          <div className="mt-2 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                            <img src={notification.image_url} alt="Notification Attachment" className="w-full h-auto max-h-[160px] object-cover" />
                          </div>
                        )}
                      </div>
                      {!notification.is_read && (
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1" />
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[11px] text-gray-400 font-medium">
                        {formatTimeSafe(notification.created_at)}
                      </span>
                      <button 
                        onClick={(e) => handleNotificationClick(notification, e)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline px-2 py-1 rounded-md bg-blue-50/50 hover:bg-blue-100 transition-colors"
                      >
                        {notification.task_id ? 'View Task' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 ignore-click-outside" onClick={() => setSelectedNotification(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Notification Details</h3>
              <button onClick={() => setSelectedNotification(null)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 shrink-0">
                  {selectedNotification.actor?.name ? (
                    <Avatar 
                      src={selectedNotification.actor.avatar?.startsWith('http') ? selectedNotification.actor.avatar : selectedNotification.actor.avatar ? `/${selectedNotification.actor.avatar}` : null} 
                      name={selectedNotification.actor.name} 
                    />
                  ) : (
                    getIcon(selectedNotification.type)
                  )}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">
                    {selectedNotification.actor?.name || 'System Notice'}
                  </div>
                  <div className="text-xs text-gray-400 font-medium mt-0.5">
                    {formatTimeSafe(selectedNotification.created_at)}
                  </div>
                </div>
              </div>
              
              {selectedNotification.title && (
                <h4 className="text-lg font-bold text-gray-900 mb-2">{selectedNotification.title}</h4>
              )}
              <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {selectedNotification.content}
              </div>

              {selectedNotification.image_url && (
                <div className="mt-6 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shadow-sm">
                  <img src={selectedNotification.image_url} alt="Notification Attachment" className="w-full h-auto object-contain max-h-[400px]" />
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-50 bg-gray-50/50 flex justify-end">
              <button 
                onClick={() => setSelectedNotification(null)}
                className="px-5 py-2 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
});

Notification.displayName = 'Notification';
export default Notification;
