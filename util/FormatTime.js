// utils/formatTime.js
export function formatTimeAgo(dateString) {
    if (!dateString) return '';
    const str = typeof dateString === 'string' && dateString.endsWith('Z') 
      ? dateString.slice(0, -1) 
      : dateString;
    const then = new Date(str);
    if (isNaN(then)) return '';
  
    const now = new Date();
    const seconds = Math.floor((now - then) / 1000);
  
    if (seconds < 60) return 'just now';
  
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
  
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours < 24) {
      return mins > 0 ? `${hours}h ${mins}m ago` : `${hours}h ago`;
    }
  
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }
  