'use client';

import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

const sanitize = (str) => encodeURIComponent((str || '').trim().toLowerCase().replace(/\s+/g, '-'));

const priorityWeight = { 'High': 3, 'Normal': 2, 'Low': 1 };

export default function CardView({ tasks }) {
  const router = useRouter();

  if (!tasks || tasks.length === 0) {
    return <div className="flex h-full w-full items-center justify-center text-gray-500">No tasks assigned to you yet.</div>;
  }

  return (
    <div className="flex-1 overflow-auto p-6 bg-gray-50/50">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...tasks].sort((a, b) => {
          const pA = priorityWeight[a.priority] || 0;
          const pB = priorityWeight[b.priority] || 0;
          return pB - pA;
        }).map((task) => (
          <div 
            key={task.id} 
            onClick={() => {
              if (task.space_name && task.project_id) {
                router.push(`/dashboard/spaces/${sanitize(task.space_name)}/${task.project_id}/tasks/${task.id}`);
              } else {
                alert("This task doesn't have an associated Space or Project, so it cannot be opened.");
              }
            }}
            className={`bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full cursor-pointer ${
              task.priority === 'High' ? 'border-red-200 ring-1 ring-red-500/10' : 'border-gray-100'
            }`}
          >
            
            {/* Header: Project & Space */}
            <div className="flex justify-between items-start mb-3">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{task.space_name || 'N/A'}</span>
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  {task.project_image && <img src={task.project_image} className="w-4 h-4 rounded-sm object-cover" alt="" />}
                  {task.project_name || 'No Project'}
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                  task.priority === 'High' ? 'bg-red-50 text-red-600' :
                  task.priority === 'Normal' ? 'bg-orange-50 text-orange-600' :
                  'bg-blue-50 text-blue-600'
              }`}>
                {task.priority || 'Low'}
              </span>
            </div>

            {/* Task Name */}
            <h3 className="text-sm font-semibold text-gray-900 mb-4 line-clamp-2 flex-1">
              {task.task_name}
            </h3>

            {/* Footer: Date & Assignees */}
            <div className="flex justify-between items-end mt-auto pt-4 border-t border-gray-50">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-400 font-medium uppercase">Due Date</span>
                <span className="text-xs font-medium text-gray-700 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {task.end_date ? format(new Date(task.end_date), 'MMM d, yyyy') : 'No Date'}
                </span>
              </div>
              
              {/* Assignees */}
              <div className="flex -space-x-1.5">
                {task.assignees?.slice(0, 3).map(assignee => (
                  <div key={assignee.id} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 overflow-hidden flex items-center justify-center">
                    {assignee.avatar ? (
                      <img src={assignee.avatar} className="w-full h-full object-cover" alt={assignee.name} />
                    ) : (
                      <span className="text-[9px] font-bold text-gray-600">{assignee.name?.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                ))}
                {task.assignees?.length > 3 && (
                  <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-50 text-gray-500 text-[9px] font-bold flex items-center justify-center">
                    +{task.assignees.length - 3}
                  </div>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
