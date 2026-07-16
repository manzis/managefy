'use client';

import { useEffect, useState, useCallback } from 'react';
import driveStyles from './drive.module.css';
import DeleteLink from './deleteLink';
import LinkPreview from './LinkPreview';
import useTaskStore from '../../../../../../../../store/useTaskStore';

export default function Links() {
  const { task } = useTaskStore();
  const taskId = task?.id;
  
  const [taskLinks, setTaskLinks] = useState([]);
  const [commentLinks, setCommentLinks] = useState([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showAllTaskLinks, setShowAllTaskLinks] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllLinks = useCallback(async () => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch both endpoints concurrently
      const [linksRes, commentsRes] = await Promise.all([
        fetch(`/api/tasks/links/${taskId}`),
        fetch(`/api/tasks/activityAndComments/${taskId}`)
      ]);

      if (!linksRes.ok) throw new Error('Failed to fetch task links');
      if (!commentsRes.ok) throw new Error('Failed to fetch comments');

      const linksData = await linksRes.json();
      const commentsData = await commentsRes.json();

      setTaskLinks(Array.isArray(linksData) ? linksData : []);

      // Extract URLs from comments
      const extractedLinks = [];
      const urlRegex = /(\b(?:https?:\/\/|www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b(?:\/[^\s]*)?)/gi;

      if (Array.isArray(commentsData)) {
        commentsData.forEach(entry => {
          if (entry.type === 'comment' && entry.message) {
            const matches = entry.message.match(urlRegex);
            if (matches) {
              matches.forEach((matchedUrl, i) => {
                
                let finalUrl = matchedUrl;
                if (!finalUrl.toLowerCase().startsWith('http://') && !finalUrl.toLowerCase().startsWith('https://')) {
                  finalUrl = 'https://' + finalUrl;
                }

                // Determine user display name
                const displayName = (entry.role === 'admin' && !entry.position && entry.company_name) 
                  ? entry.company_name 
                  : (entry.user || 'Unknown User');

                extractedLinks.push({
                  id: `comment-link-${entry.id}-${i}`,
                  url: finalUrl,
                  uploaderName: displayName,
                  uploaderAvatar: entry.image_path,
                  timestamp: entry.created_at,
                });
              });
            }
          }
        });
      }
      setCommentLinks(extractedLinks);
    } catch (err) {
      console.error('Error fetching links:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    if (taskId) {
      fetchAllLinks();
    } else {
      setLoading(false);
    }
  }, [taskId, fetchAllLinks]);

  // Filtering
  const filteredTaskLinks = taskLinks.filter(link => 
    link.link.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredCommentLinks = commentLinks.filter(link => 
    link.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    link.uploaderName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayedTaskLinks = showAllTaskLinks ? filteredTaskLinks : filteredTaskLinks.slice(0, 3);

  if (loading) return <div className="p-4 text-sm text-gray-500">Loading links...</div>;
  if (error) return <div className="p-4 text-sm text-red-500">Error: {error}</div>;

  return (
    <div className="flex flex-col w-full h-full pb-10">
      
      {/* Search Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-sm z-20 px-4 py-3 border-b border-gray-100/50">
        <div className="relative">
          <input
            type="text"
            placeholder="Search links or uploaders..."
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="flex flex-col px-4 gap-6 mt-4">
        
        {/* TASK LINKS SECTION */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Task Links</h3>
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
              {filteredTaskLinks.length}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredTaskLinks.length === 0 ? (
              <div className="text-xs text-gray-400 italic py-2">No task links found</div>
            ) : (
              displayedTaskLinks.map((link) => (
                <div key={link.id} className={driveStyles['frame-1']}>
                  <div className={driveStyles['frame-2']}>
                    <div className={driveStyles['frame-3']}>
                      <div className={driveStyles['frame-4']}>
                        <div className={driveStyles['link']}></div>
                        <span className={driveStyles['images-assets']}>Link</span>
                        <DeleteLink linkId={link.id} onDelete={fetchAllLinks} />
                      </div>
                      <a href={link.link} target="_blank" rel="noreferrer" className={driveStyles['htttps-ddhgkjasdkhgdksfghkskjksdhfjkdhfkhj'] + " hover:text-blue-600 transition-colors line-clamp-1"}>
                        {link.link}
                      </a>
                    </div>
                  </div>
                  <div className={driveStyles['line']}></div>
                  <div className={driveStyles['content']}>
                    <div className={driveStyles['icon-text']}>
                      <span className={driveStyles['time-stamp']} style={{width: 'auto', textAlign: 'left'}}>
                        {link.added_at ? new Date(link.added_at).toLocaleString() : 'Unknown time'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {filteredTaskLinks.length > 3 && (
              <button 
                onClick={() => setShowAllTaskLinks(!showAllTaskLinks)}
                className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 px-3 rounded-md transition-colors self-start"
              >
                {showAllTaskLinks ? 'Show less' : `Show ${filteredTaskLinks.length - 3} more`}
              </button>
            )}
          </div>
        </div>

        {/* COMMENT LINKS SECTION */}
        <div className="flex flex-col gap-3 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Links in Comments</h3>
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
              {filteredCommentLinks.length}
            </span>
          </div>

          <div className="flex flex-col gap-4 mt-1">
            {filteredCommentLinks.length === 0 ? (
              <div className="text-xs text-gray-400 italic py-2">No links found in comments</div>
            ) : (
              filteredCommentLinks.map((link) => (
                <div key={link.id} className="flex flex-col bg-white rounded-xl border border-gray-200 p-3">
                  {/* Uploader Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {link.uploaderAvatar ? (
                        <img src={link.uploaderAvatar} alt={link.uploaderName} className="w-5 h-5 rounded-full object-cover border border-gray-100" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold">
                          {link.uploaderName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="text-[11px] font-semibold text-gray-700">{link.uploaderName}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium">
                      {new Date(link.timestamp).toLocaleDateString()} {new Date(link.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Rich Link Preview */}
                  <div className="w-full overflow-hidden">
                     <LinkPreview url={link.url} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
