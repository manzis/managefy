import { useState } from 'react';
import useSWR from 'swr';
import { Plus, Filter, ArrowDownUp, Search, Calendar, MoreHorizontal, Bug, UserPlus, Key, FileText, CheckCircle2, Loader2, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Avatar from '../../../../../../components/ui/Avatar';
import { parseLocalTime } from '../../../../../../util/parseLocalTime';

const fetcher = (url) => fetch(url).then((res) => res.json());

const renderIcon = (icon) => {
  switch (icon) {
    case 'bug': return <Bug className="w-4 h-4 text-gray-500" />;
    case 'fix': return <CheckCircle2 className="w-4 h-4 text-gray-500" />;
    case 'user': return <UserPlus className="w-4 h-4 text-gray-500" />;
    case 'key': return <Key className="w-4 h-4 text-gray-500" />;
    case 'doc': return <FileText className="w-4 h-4 text-gray-500" />;
    case 'comment': return <MessageSquare className="w-4 h-4 text-gray-500" />;
    default: return <FileText className="w-4 h-4 text-gray-500" />;
  }
};

export default function ActivityPage({ projectDetails }) {
  const [searchQuery, setSearchQuery] = useState('');
  const { data, error } = useSWR(
    projectDetails?.id ? `/api/projects/${projectDetails.id}/activities` : null,
    fetcher
  );

  const groupedActivities = Array.isArray(data) ? data.filter(act => 
    !searchQuery || 
    act.message?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    act.user?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    act.taskName?.toLowerCase().includes(searchQuery.toLowerCase())
  ).reduce((acc, curr) => {
    if (!acc[curr.taskId]) {
      acc[curr.taskId] = { taskName: curr.taskName, activities: [] };
    }
    acc[curr.taskId].activities.push(curr);
    return acc;
  }, {}) : {};

  return (
    <div className="w-full pb-10">
      
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 text-gray-500">
          <button className="hover:text-gray-900 transition-colors"><Plus className="w-5 h-5" /></button>
          <button className="hover:text-gray-900 transition-colors"><Filter className="w-4 h-4" /></button>
          <button className="hover:text-gray-900 transition-colors"><ArrowDownUp className="w-4 h-4" /></button>
        </div>
        
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-full text-sm outline-none focus:border-gray-300"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">/</span>
        </div>
      </div>

      {/* Activities List */}
      <div className="flex flex-col gap-8">
        {!data && !error && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        )}
        
        {Array.isArray(data) && data.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
            No activities recorded for this project yet.
          </div>
        )}

        {Object.values(groupedActivities).map((group, index) => (
          <div key={index} className="flex flex-col border border-gray-100 rounded-[24px] bg-white overflow-hidden">
            <div className="px-6 py-4 bg-[#FAFAFA] border-b border-gray-100">
              <h3 className="text-[14px] font-bold text-gray-900">Task: {group.taskName}</h3>
            </div>
            
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-3 pt-4 text-[12px] font-semibold text-gray-400 pl-6">Activity</th>
                    <th className="pb-3 pt-4 text-[12px] font-semibold text-gray-400">User</th>
                    <th className="pb-3 pt-4 text-[12px] font-semibold text-gray-400">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {group.activities.map((row) => (
                    <tr key={row.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 pl-6">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-full bg-[#FAFAFA] flex items-center justify-center border border-gray-100 flex-shrink-0">
                             {renderIcon(row.type)}
                          </div>
                          <span className="text-[13px] font-medium text-gray-900 max-w-[300px] truncate" title={row.message}>{row.message}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                            <Avatar src={row.avatar?.startsWith('http') ? row.avatar : row.avatar ? `/${row.avatar}` : null} name={row.user} />
                          </div>
                          <span className="text-[13px] font-medium text-gray-900">{row.user}</span>
                        </div>
                      </td>
                      <td className="py-4 pr-6">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-[13px] font-medium">{row.time ? formatDistanceToNow(parseLocalTime(row.time), { addSuffix: true }) : 'Unknown'}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-2 mt-8 w-full">
        <button className="flex-1 py-1.5 rounded-full border border-gray-200 bg-[#FAFAFA] text-[13px] font-semibold text-gray-900 hover:bg-gray-100 transition-colors">1</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">2</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">3</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">4</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">5</button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors flex justify-center items-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button className="flex-1 py-1.5 rounded-full bg-white text-[13px] font-medium text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors flex justify-center items-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>

    </div>
  );
}
