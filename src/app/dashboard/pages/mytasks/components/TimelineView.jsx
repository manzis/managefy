'use client';

import { useMemo } from 'react';
import { format, differenceInDays, addDays, startOfDay, isSameDay } from 'date-fns';
import { useRouter } from 'next/navigation';

const sanitize = (str) => encodeURIComponent((str || '').trim().toLowerCase().replace(/\s+/g, '-'));
const priorityWeight = { 'High': 3, 'Normal': 2, 'Low': 1 };

export default function TimelineView({ tasks }) {
  const router = useRouter();

  const { minDate, maxDate, totalDays, days } = useMemo(() => {
    if (!tasks || tasks.length === 0) return { minDate: new Date(), maxDate: new Date(), totalDays: 0, days: [] };

    let min = new Date();
    let max = new Date();
    let initialized = false;

    tasks.forEach(t => {
      if (t.start_date) {
        const d = new Date(t.start_date);
        if (!initialized || d < min) min = d;
        if (!initialized || d > max) max = d;
        initialized = true;
      }
      if (t.end_date) {
        const d = new Date(t.end_date);
        if (!initialized || d < min) min = d;
        if (!initialized || d > max) max = d;
        initialized = true;
      }
    });

    // Add some padding (e.g. 3 days before, 5 days after)
    min = startOfDay(addDays(min, -3));
    max = startOfDay(addDays(max, 5));
    
    // Safety check if dates are same or weird
    if (min > max) max = addDays(min, 14);

    const totalDaysCount = differenceInDays(max, min) + 1;
    const daysArr = Array.from({ length: totalDaysCount }).map((_, i) => addDays(min, i));

    return { minDate: min, maxDate: max, totalDays: totalDaysCount, days: daysArr };
  }, [tasks]);

  if (!tasks || tasks.length === 0) {
    return <div className="flex h-full w-full items-center justify-center text-gray-500">No tasks assigned to you yet.</div>;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      {/* Timeline Header (Days) */}
      <div className="flex border-b border-gray-100 overflow-hidden sticky top-0 bg-white z-10 pl-[250px]">
        {days.map((day, idx) => (
          <div key={idx} className="flex flex-col items-center justify-center min-w-[60px] max-w-[60px] h-14 border-r border-gray-50 text-xs">
            <span className="text-gray-400 font-medium">{format(day, 'EEE')}</span>
            <span className={`font-semibold ${isSameDay(day, new Date()) ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center mt-0.5' : 'text-gray-700'}`}>
              {format(day, 'd')}
            </span>
          </div>
        ))}
      </div>

      {/* Timeline Body (Tasks) */}
      <div className="flex-1 overflow-auto relative">
        <div className="min-w-max">
          {[...tasks].sort((a, b) => {
            const pA = priorityWeight[a.priority] || 0;
            const pB = priorityWeight[b.priority] || 0;
            return pB - pA;
          }).map(task => {
            let leftOffset = 0;
            let width = 0;
            let hasValidDates = false;

            if (task.start_date && task.end_date) {
              const start = startOfDay(new Date(task.start_date));
              const end = startOfDay(new Date(task.end_date));
              const offsetDays = differenceInDays(start, minDate);
              const duration = differenceInDays(end, start) + 1;
              
              leftOffset = Math.max(0, offsetDays * 60);
              width = Math.max(60, duration * 60);
              hasValidDates = true;
            }

            return (
              <div 
                key={task.id} 
                className="flex relative border-b border-gray-50 group hover:bg-gray-50/50 transition-colors cursor-pointer"
                onClick={() => {
                  if (task.space_name && task.project_id) {
                    router.push(`/dashboard/spaces/${sanitize(task.space_name)}/${task.project_id}/tasks/${task.id}`);
                  } else {
                    alert("This task doesn't have an associated Space or Project, so it cannot be opened.");
                  }
                }}
              >
                {/* Task Label (Fixed Left) */}
                <div className={`sticky left-0 group-hover:bg-gray-50 z-10 w-[250px] shrink-0 flex flex-col justify-center px-4 py-3 border-r border-gray-100 ${task.priority === 'High' ? 'bg-red-50/30' : 'bg-white'}`}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 truncate">{task.task_name}</span>
                    {task.priority === 'High' && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" title="High Priority" />}
                  </div>
                  <span className="text-xs text-gray-500 truncate">{task.project_name || 'No Project'}</span>
                </div>

                {/* Task Bar Area */}
                <div className="flex-1 relative min-h-[60px] flex items-center" style={{ width: `${totalDays * 60}px` }}>
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex pointer-events-none">
                    {days.map((_, idx) => (
                      <div key={idx} className="min-w-[60px] max-w-[60px] h-full border-r border-gray-50/50"></div>
                    ))}
                  </div>

                  {/* The Bar */}
                  {hasValidDates ? (
                    <div 
                      className={`absolute h-8 rounded-md flex items-center px-3 shadow-sm truncate text-xs font-medium ${
                        task.status === 'Complete' ? 'bg-green-100 text-green-800 border border-green-200' :
                        task.status === 'In Progress' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                        'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}
                      style={{ left: `${leftOffset}px`, width: `${width}px` }}
                      title={`${format(new Date(task.start_date), 'MMM d')} - ${format(new Date(task.end_date), 'MMM d')}`}
                    >
                      {task.task_name}
                    </div>
                  ) : (
                    <div className="px-4 text-xs text-gray-400 italic">No dates set</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
