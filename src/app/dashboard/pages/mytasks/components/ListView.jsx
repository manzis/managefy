'use client';

import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

const sanitize = (str) => encodeURIComponent((str || '').trim().toLowerCase().replace(/\s+/g, '-'));

const priorityWeight = { 'High': 3, 'Normal': 2, 'Low': 1 };

export default function ListView({ tasks }) {
  const router = useRouter();

  if (!tasks || tasks.length === 0) {
    return <div className="flex h-full w-full items-center justify-center text-gray-500">No tasks assigned to you yet.</div>;
  }

  return (
    <div className="flex-1 overflow-auto">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-gray-50 border-b border-gray-100 text-gray-500">
          <tr>
            <th className="px-6 py-4 font-medium">Task Name</th>
            <th className="px-6 py-4 font-medium">Project</th>
            <th className="px-6 py-4 font-medium">Space</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium">Priority</th>
            <th className="px-6 py-4 font-medium">Due Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {[...tasks].sort((a, b) => {
            const pA = priorityWeight[a.priority] || 0;
            const pB = priorityWeight[b.priority] || 0;
            return pB - pA;
          }).map((task) => (
            <tr 
              key={task.id} 
              onClick={() => {
                if (task.space_name && task.project_id) {
                  router.push(`/dashboard/spaces/${sanitize(task.space_name)}/${task.project_id}/tasks/${task.id}`);
                } else {
                  alert("This task doesn't have an associated Space or Project, so it cannot be opened.");
                }
              }}
              className={`hover:bg-gray-50 transition-colors cursor-pointer ${task.priority === 'High' ? 'bg-red-50/30' : ''}`}
            >
              <td className="px-6 py-4 font-medium text-gray-900">{task.task_name}</td>
              <td className="px-6 py-4 text-gray-600">
                <div className="flex items-center gap-2">
                  {task.project_image && (
                    <img src={task.project_image} className="w-5 h-5 rounded-md object-cover" alt="" />
                  )}
                  {task.project_name || 'No Project'}
                </div>
              </td>
              <td className="px-6 py-4 text-gray-600">
                <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-700">
                  {task.space_name || 'N/A'}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  task.status === 'Complete' ? 'bg-green-100 text-green-800' :
                  task.status === 'In Progress' ? 'bg-purple-100 text-purple-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {task.status || 'To Do'}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                  task.priority === 'High' ? 'bg-red-50 text-red-600' :
                  task.priority === 'Normal' ? 'bg-orange-50 text-orange-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {task.priority || 'Low'}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-600">
                {task.end_date ? format(new Date(task.end_date), 'MMM d, yyyy') : 'No Date'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
