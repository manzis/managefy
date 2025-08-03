'use client';

import { useEffect, useState, useCallback } from 'react';
import driveStyles from './drive.module.css';
import DeleteLink from './deleteLink';
import useTaskStore from '../../../../../../../../../store/useTaskStore';

export default function Links() {
  const { task } = useTaskStore();
  const taskId = task?.id;
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // handle fetch error

  // Memoize the fetchLinks function
  const fetchLinks = useCallback(async () => {
    if (!taskId) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/links/${taskId}`);

      if (!res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const errData = await res.json();
          throw new Error(errData.message || 'Failed to fetch links');
        } else {
          throw new Error(`Unexpected response (status ${res.status})`);
        }
      }

      const data = await res.json();
      setLinks(Array.isArray(data) ? data : []);
      setError(null); // clear previous errors
    } catch (err) {
      console.error('Failed to fetch task links:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    if (taskId) {
      fetchLinks();
    } else {
      setLoading(false); // prevent infinite loading
    }
  }, [taskId, fetchLinks]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className={driveStyles['no-links']}>Error: {error}</div>;

  return (
    <div className={driveStyles['main-container']}>
      {links.length === 0 ? (
        <div className={driveStyles['no-links']}>No links have been uploaded</div>
      ) : (
        links.map((link) => (
          <div key={link.id} className={driveStyles['frame-1']}>
            <div className={driveStyles['frame-2']}>
              <div className={driveStyles['frame-3']}>
                <div className={driveStyles['frame-4']}>
                  <div className={driveStyles['link']}></div>
                  <span className={driveStyles['images-assets']}>Link</span>
                  {/* ✅ Pass function as callback */}
                  <DeleteLink linkId={link.id} onDelete={fetchLinks} />
                </div>
                <span className={driveStyles['htttps-ddhgkjasdkhgdksfghkskjksdhfjkdhfkhj']}>
                  {link.link}
                </span>
              </div>
            </div>
            <div className={driveStyles['line']}></div>
            <div className={driveStyles['content']}>
              <div className={driveStyles['icon-text']}>
                <div className={driveStyles['frame-5']}>
                  <div className={driveStyles['icon-set']}>
                    <div className={driveStyles['female']}></div>
                  </div>
                </div>
                <span className={driveStyles['time-stamp']}>
                  {link.added_at
                    ? new Date(link.added_at).toLocaleString()
                    : 'Unknown time'}
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
