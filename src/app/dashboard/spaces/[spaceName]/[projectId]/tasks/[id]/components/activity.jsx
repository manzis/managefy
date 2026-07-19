import { useState, useCallback, useRef, useEffect } from 'react';
import useSWR from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import CommentInput from './commentInput';
import LinkPreview from './LinkPreview';
import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import DeleteComment from './deleteComment';
import { useSession } from 'next-auth/react';
import { formatTimeAgo } from '../../../../../../../../../util/FormatTime';

const listVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const commentVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 60, damping: 15 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

const extractFirstUrl = (text) => {
  if (!text) return null;
  // Match URLs like http://..., https://..., www...., or domain.com
  const match = text.match(/\b(?:https?:\/\/|www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b(?:\/[^\s]*)?/i);
  if (match) {
    let url = match[0];
    if (!url.toLowerCase().startsWith('http://') && !url.toLowerCase().startsWith('https://')) {
      url = 'https://' + url;
    }
    return url;
  }
  return null;
};

// Helper to format messages with mentions and links
const formatMessage = (text, isCurrentUser = false, searchTerm = '') => {
  if (!text) return text;
  
  const linkColor = isCurrentUser ? 'text-blue-300 hover:text-blue-200' : 'text-blue-600 hover:text-blue-800';
  const mentionBg = isCurrentUser ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-600';

  let formatted = text.replace(/(\/dashboard\/storage\/[^\s]+)/g, (match) => {
    return `<a href="${match}" target="_blank" class="${linkColor} hover:underline font-medium inline-flex items-center gap-1">
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path></svg>
      Storage File
    </a>`;
  });

  formatted = formatted.replace(/(@[a-zA-Z0-9_]+)/g, (match) => {
    return `<span class="font-semibold ${mentionBg} px-1.5 py-0.5 rounded-md text-xs mx-0.5">${match}</span>`;
  });

  formatted = formatted.replace(/(?<!href="|href=')(\b(?:https?:\/\/|www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b(?:\/[^\s]*)?)/gi, (match) => {
    let href = match;
    if (!href.toLowerCase().startsWith('http://') && !href.toLowerCase().startsWith('https://')) {
      href = 'https://' + href;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${linkColor} hover:underline break-all">${match}</a>`;
  });

  if (searchTerm.trim()) {
    const safeTerm = searchTerm.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeTerm})(?![^<]*>)`, 'gi');
    // Using inline styles for highlight to guarantee visibility inside both white and black bubbles
    formatted = formatted.replace(regex, '<mark style="background-color: #fef08a; color: #000; padding: 0 2px; border-radius: 2px;">$1</mark>');
  }

  return formatted;
};

// Helper to get icons for system updates
const getUpdateIcon = (message) => {
  const msgLower = message?.toLowerCase() || '';
  if (msgLower.includes('date') || msgLower.includes('deadline')) {
    return <svg className="w-3.5 h-3.5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  } else if (msgLower.includes('progress') || msgLower.includes('status') || msgLower.includes('stage')) {
    return <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
  } else if (msgLower.includes('priority')) {
    return <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>;
  } else if (msgLower.includes('file') || msgLower.includes('upload') || msgLower.includes('deleted')) {
    return <svg className="w-3.5 h-3.5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>;
  } else if (msgLower.includes('assign')) {
    return <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>;
  } else {
    return <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
  }
};

const EMPTY_ARRAY = [];

const ExpandableUpdate = ({ entry, index, searchTerm }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const textRef = useRef(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    if (textRef.current) {
      setIsTruncated(textRef.current.scrollHeight > textRef.current.clientHeight);
    }
  }, [entry.message]);

  return (
    <motion.div
      key={`update-${entry.id || index}`}
      id={`msg-${entry.id || index}`}
      className="flex flex-col w-full my-1 items-center justify-center"
      initial="hidden"
      animate="visible"
      exit="exit"
      layout
    >
      <div className="flex flex-col bg-gray-50/80 px-3 py-2 rounded-[14px] border border-gray-100/60 max-w-[90%]">
        <div className="flex items-start gap-2">
          <div className="flex items-center justify-center bg-white p-1 rounded-full border border-gray-100 shrink-0 mt-0.5">
            {getUpdateIcon(entry.message)}
          </div>
          
          <div className="flex flex-col flex-1 min-w-0 pt-0.5">
            <span
              ref={textRef}
              className={`text-[11px] text-gray-600 font-medium leading-tight break-words ${!isExpanded ? 'line-clamp-2' : ''}`}
              dangerouslySetInnerHTML={{ __html: formatMessage(entry.message, false, searchTerm) }}
            ></span>
            
            {isTruncated && !isExpanded && (
              <button 
                onClick={() => setIsExpanded(true)}
                className="text-[10px] text-blue-500 hover:text-blue-600 font-semibold mt-1 self-start"
              >
                Read more
              </button>
            )}
            {isExpanded && (
              <button 
                onClick={() => setIsExpanded(false)}
                className="text-[10px] text-blue-500 hover:text-blue-600 font-semibold mt-1 self-start"
              >
                Show less
              </button>
            )}
          </div>
          
          <span className="text-[9px] text-gray-400 whitespace-nowrap ml-1 shrink-0 pt-1">
            {formatTimeAgo(entry.time)}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default function Activity({ onMentionCountChange }) {
  const { data: session } = useSession();
  const sessionUserId = session?.user?.id;

  const { task } = useTaskStore();
  const taskId = task?.id;

  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = (commentId) => {
    setImageErrors((prev) => ({
      ...prev,
      [commentId]: true,
    }));
  };

  const fetcher = (url) => fetch(url).then((res) => res.json());
  
  const { data: activityData = EMPTY_ARRAY, error, mutate: refreshData } = useSWR(
    taskId ? `/api/tasks/activityAndComments/${taskId}` : null,
    fetcher,
    { refreshInterval: 5000 } // Poll every 5 seconds for "super real time" updates
  );

  const scrollRef = useRef(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    
    // Show "Move to Top" if scrolled down at least 100px
    setShowScrollTop(scrollTop > 100);
    
    // Show "Move to Bottom" if scrolled up more than 100px from the bottom
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 100);
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const [prevDataLength, setPrevDataLength] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);

  // Search logic
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      return;
    }
    const term = searchTerm.toLowerCase();
    const results = [];
    activityData.forEach((entry, index) => {
      if (entry.activity_message?.toLowerCase().includes(term) || entry.message?.toLowerCase().includes(term)) {
        results.push(entry.id || index);
      }
    });
    setSearchResults(results);
    setCurrentSearchIndex(results.length > 0 ? results.length - 1 : -1); 
  }, [searchTerm, activityData]);

  // Mention logic
  const [mentionIds, setMentionIds] = useState([]);
  const [currentMentionIndex, setCurrentMentionIndex] = useState(-1);

  useEffect(() => {
    if (!session?.user) return;
    
    const mentionTags = [];
    
    if (session.user.role === 'admin' && session.user.company_name) {
      // For admins, ONLY check the company name since that's their global display name
      mentionTags.push(`@${session.user.company_name.replace(/\s+/g, '').toLowerCase()}`);
      mentionTags.push(`@${session.user.company_name.split(' ')[0].toLowerCase()}`);
    } else if (session.user.name) {
      // For standard employees, check their personal name
      mentionTags.push(`@${session.user.name.replace(/\s+/g, '').toLowerCase()}`);
      mentionTags.push(`@${session.user.name.split(' ')[0].toLowerCase()}`);
    }
    
    const mIds = [];
    activityData.forEach((entry, index) => {
      const msg = (entry.message || '').toLowerCase();
      const isMentioned = mentionTags.some(tag => msg.includes(tag));
      if (isMentioned) {
        mIds.push(entry.id || index);
      }
    });
    setMentionIds(mIds);
    if (mIds.length > 0) {
      setCurrentMentionIndex(mIds.length - 1);
    }
    if (onMentionCountChange) {
      onMentionCountChange(mIds.length);
    }
  }, [activityData, session?.user, onMentionCountChange]);

  useEffect(() => {
    const handler = () => {
      if (mentionIds.length > 0) {
        // Cycle to next mention
        setCurrentMentionIndex(prev => {
          const next = prev < mentionIds.length - 1 ? prev + 1 : 0;
          const el = document.getElementById(`msg-${mentionIds[next]}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Briefly highlight the message block
            el.classList.add('bg-blue-50', 'transition-colors', 'duration-500');
            setTimeout(() => el.classList.remove('bg-blue-50'), 1500);
          }
          return next;
        });
      }
    };
    document.addEventListener('scroll-to-mentions', handler);
    return () => document.removeEventListener('scroll-to-mentions', handler);
  }, [mentionIds]);

  // Scroll logic when search index changes
  useEffect(() => {
    if (currentSearchIndex >= 0 && currentSearchIndex < searchResults.length) {
      const el = document.getElementById(`msg-${searchResults[currentSearchIndex]}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentSearchIndex, searchResults]);

  const handleNextMatch = () => {
    if (searchResults.length > 0) {
      setCurrentSearchIndex(prev => prev < searchResults.length - 1 ? prev + 1 : 0);
    }
  };

  const handlePrevMatch = () => {
    if (searchResults.length > 0) {
      setCurrentSearchIndex(prev => prev > 0 ? prev - 1 : searchResults.length - 1);
    }
  };

  useEffect(() => {
    // Only auto-scroll if new items were added (avoids forcing user to bottom if they scroll up)
    if (activityData && activityData.length > prevDataLength) {
      scrollToBottom();
      setPrevDataLength(activityData.length);
    }
  }, [activityData, prevDataLength]);

  return (
    <div className={`flex flex-col flex-1 h-full min-h-0 !w-full !max-w-full overflow-x-hidden bg-white relative ${styles['frame-125'] || ''}`}>
      
      {/* Search Bar */}
      <div className="shrink-0 w-full px-4 py-2 bg-white border-b border-gray-100 flex items-center gap-2 relative z-10 shadow-sm">
        <div className="relative flex-1">
          <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search in conversation..."
            className="w-full pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-gray-50 rounded-full p-0.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>
        {searchResults.length > 0 && (
          <div className="flex items-center gap-2 shrink-0 bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
            <span className="text-[11px] text-gray-500 font-medium whitespace-nowrap min-w-[36px] text-center">
              {currentSearchIndex + 1} / {searchResults.length}
            </span>
            <div className="flex items-center gap-0.5 border-l border-gray-200 pl-1.5">
              <button onClick={handlePrevMatch} className="p-1 text-gray-500 hover:bg-gray-200 rounded transition-colors" title="Previous match (Up)">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>
              <button onClick={handleNextMatch} className="p-1 text-gray-500 hover:bg-gray-200 rounded transition-colors" title="Next match (Down)">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Move to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-20"
          >
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm border border-gray-200 shadow-sm rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              Move to Top
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showScrollBottom && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20"
          >
            <button
              onClick={scrollToBottom}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm border border-gray-200 shadow-sm rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
              Move to Bottom
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex flex-col w-full px-2 py-4 gap-4 flex-1 overflow-y-auto scrollbar-hide pb-20"
        variants={listVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence initial={false}>
          {activityData.map((entry, index) => {
            if (entry.type === 'comment') {
              const isCurrentUser = entry.userId === sessionUserId;
              const displayName = (entry.role === 'admin' && !entry.position && entry.company_name) 
                ? entry.company_name 
                : (entry.user || 'Unknown User');
              
              return (
                <motion.div
                  key={entry.id}
                  id={`msg-${entry.id || index}`}
                  variants={commentVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className={`flex flex-col w-full ${isCurrentUser ? 'items-end' : 'items-start'}`}
                >
                  <div className={`flex flex-col max-w-[85%] ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                    
                    {/* Header */}
                    <div className={`flex items-center gap-2 mb-1.5 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      {entry.image_path && !imageErrors[entry.id] ? (
                        <img
                          src={entry.image_path}
                          alt="avatar"
                          className="w-7 h-7 rounded-full object-cover border border-gray-100 shrink-0"
                          onError={() => handleImageError(entry.id)}
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-500 font-medium text-xs shrink-0 uppercase">
                          {displayName?.charAt(0)}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-xs ${entry.role === 'admin' ? 'font-bold text-purple-700' : 'font-semibold text-gray-700'}`}>
                          {displayName}
                        </span>
                        
                        {entry.role === 'admin' && !entry.position && (
                          <span className="bg-purple-100 text-purple-700 text-[9px] px-1.5 py-0.5 rounded-sm font-bold tracking-wider uppercase">
                            Company
                          </span>
                        )}
                        
                        {entry.position && (
                          <>
                            <span className="text-[10px] text-gray-300">|</span>
                            <span className={`text-xs ${entry.role === 'admin' ? 'text-purple-600 font-medium' : 'text-gray-500 font-medium'}`}>
                              {entry.position}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium ml-1">{formatTimeAgo(entry.created_at)}</span>
                    </div>
                    {/* Bubble and Actions container */}
                    <div className="group flex items-center gap-2 relative">
                      {/* Delete button (Left side for current user) */}
                      {isCurrentUser && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <DeleteComment commentId={entry.id} onDelete={refreshData} />
                        </div>
                      )}

                      {/* Bubble */}
                    <div className={`flex flex-col px-4 py-3 rounded-2xl border ${
                      isCurrentUser 
                        ? 'bg-black border-black text-white rounded-tr-sm' 
                        : 'bg-white border-gray-100 text-gray-800 rounded-tl-sm'
                    }`}>
                      <span 
                        className={`text-[13px] leading-relaxed break-words whitespace-pre-wrap ${isCurrentUser ? 'text-gray-100' : 'text-gray-700'}`}
                        dangerouslySetInnerHTML={{ __html: formatMessage(entry.message, isCurrentUser, searchTerm) }}
                      ></span>

                      {/* Link Preview */}
                      {(() => {
                        const previewUrl = extractFirstUrl(entry.message);
                        return previewUrl ? <LinkPreview url={previewUrl} /> : null;
                      })()}

                      {/* Attachments */}
                      {entry.attachment_url && (
                        <div className="mt-3">
                          {entry.attachment_type?.startsWith('image/') ? (
                            <a href={entry.attachment_url} target="_blank" rel="noreferrer">
                              <img 
                                src={entry.attachment_url} 
                                alt={entry.attachment_name} 
                                className="max-w-[240px] max-h-[180px] object-cover rounded-lg border border-black/10 hover:opacity-90 transition-opacity" 
                              />
                            </a>
                          ) : (
                            <a 
                              href={entry.attachment_url} 
                              download
                              target="_blank" 
                              rel="noreferrer"
                              className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors w-fit max-w-[240px] border ${
                                isCurrentUser ? 'bg-white/10 hover:bg-white/20 border-white/10' : 'bg-gray-50 hover:bg-gray-100 border-gray-100'
                              }`}
                            >
                              <div className={`p-2 rounded-lg shrink-0 ${isCurrentUser ? 'bg-white/20 text-white' : 'bg-white text-blue-500'}`}>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                              </div>
                              <div className="flex flex-col min-w-0 pr-2">
                                <span className={`text-[13px] font-medium truncate ${isCurrentUser ? 'text-white' : 'text-gray-800'}`}>
                                  {entry.attachment_name}
                                </span>
                                <span className={`text-[10px] mt-0.5 ${isCurrentUser ? 'text-gray-300' : 'text-gray-500'}`}>
                                  {(entry.attachment_size / 1024 / 1024).toFixed(2)} MB
                                </span>
                              </div>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
              );
            } else if (entry.type === 'update') {
              return (
                <ExpandableUpdate key={`update-${entry.id || index}`} entry={entry} index={index} searchTerm={searchTerm} />
              );
            }
          })}
        </AnimatePresence>
      </motion.div>

      <div className="shrink-0 w-full p-4 bg-white sticky bottom-0 z-10 border-t border-gray-100">
        <CommentInput onCommentPosted={refreshData} />
      </div>
    </div>
  );
}
