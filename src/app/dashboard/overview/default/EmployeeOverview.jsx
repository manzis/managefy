import { prisma } from '../../../../lib/prisma';
import { 
  Folder, ListTodo, BatteryCharging, 
  Calendar, Activity, Bell, CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { formatDistanceToNow, format, isBefore, addDays, startOfMonth, endOfMonth } from 'date-fns';
import Avatar from '../../../../components/ui/Avatar';
import Link from 'next/link';
import { Star } from 'lucide-react';

export default async function EmployeeOverview({ session }) {
  const userId = session.user.id;

  // Fetch real data from Prisma for this specific employee
  const [
    totalProjects,
    totalTasks,
    tasksStatusCount,
    recentActivities,
    upcomingDeadlines,
    thisMonthTasks
  ] = await Promise.all([
    // Projects where employee has assigned tasks
    prisma.projects.count({
      where: {
        tasks: { some: { task_assignees: { some: { user_id: userId } } } }
      }
    }),
    // Total tasks assigned to employee
    prisma.tasks.count({
      where: { task_assignees: { some: { user_id: userId } } }
    }),
    // Group by status for this employee
    prisma.tasks.groupBy({
      by: ['approval'],
      where: { task_assignees: { some: { user_id: userId } } },
      _count: { approval: true },
    }),
    // Activities on tasks assigned to employee
    prisma.task_activity.findMany({
      take: 10,
      orderBy: { created_at: 'desc' },
      where: { tasks: { task_assignees: { some: { user_id: userId } } } },
      include: {
        users: { select: { name: true, avatar: true } },
        tasks: { select: { name: true } }
      }
    }),
    // Upcoming deadlines for employee
    prisma.tasks.findMany({
      where: { task_assignees: { some: { user_id: userId } } },
      orderBy: { end_date: 'asc' },
      take: 5,
      include: { 
        projects: { select: { name: true } }
      }
    }),
    // Tasks for the current month to calculate performance score
    prisma.tasks.findMany({
      where: { 
        task_assignees: { some: { user_id: userId } },
        end_date: { 
          gte: startOfMonth(new Date()),
          lte: endOfMonth(new Date())
        }
      },
      select: { approval: true }
    })
  ]);

  const approvedTasks = tasksStatusCount.find(s => s.approval === 'Approved')?._count.approval || 0;
  const pendingTasks = tasksStatusCount.find(s => s.approval === 'Pending')?._count.approval || 0;
  const rejectedTasks = tasksStatusCount.find(s => s.approval === 'Rejected')?._count.approval || 0;
  
  const completionRate = totalTasks > 0 ? ((approvedTasks / totalTasks) * 100).toFixed(1) : "0.0";

  const thisMonthTotal = thisMonthTasks.length;
  const thisMonthApproved = thisMonthTasks.filter(t => t.approval === 'Approved').length;
  const performanceScore = thisMonthTotal > 0 ? Math.round((thisMonthApproved / thisMonthTotal) * 100) : 0;

  const today = new Date();
  const twoDaysFromNow = addDays(today, 2);

  // Split activities for timelines
  const notifications = recentActivities.slice(0, 4);
  const activities = recentActivities.slice(4, 9);

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#FAFBFF] overflow-hidden text-[#1e293b]">
      
      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        <div className="p-8 space-y-6 pb-20">
          
          <h1 className="text-xl font-bold text-gray-900">Welcome, {session.user.name.split(' ')[0]}!</h1>
          <p className="text-sm text-gray-500">Here's a summary of your assigned tasks and workloads.</p>
          
          {/* KPI Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#EBF3FE] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">My Projects</span>
                <Folder className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{totalProjects}</span>
              </div>
            </div>

            <div className="bg-[#F4F2FF] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Assigned Tasks</span>
                <ListTodo className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{totalTasks}</span>
              </div>
            </div>

            <div className="bg-[#E7FAFC] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Pending</span>
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-blue-600">{pendingTasks}</span>
              </div>
            </div>

            <div className="bg-[#F5EEFB] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Completed</span>
                <CheckCircle2 className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-green-600">{approvedTasks}</span>
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                  {completionRate}%
                </span>
              </div>
            </div>

          </div>

          <div className="w-full h-px bg-gray-100 my-8"></div>

          {/* Detailed Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Upcoming Deadlines Detailed */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Calendar className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">My Upcoming Deadlines</h2>
              </div>
              <div className="flex-1 space-y-4">
                {upcomingDeadlines.length > 0 ? (
                  upcomingDeadlines.map((task, i) => {
                    const isUrgent = isBefore(new Date(task.end_date), twoDaysFromNow);
                    return (
                      <div key={task.id || i} className="flex justify-between items-center p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900 truncate max-w-[250px]">{task.name}</span>
                          <span className="text-xs text-gray-500 truncate max-w-[250px]">{task.projects?.name || 'No Project'}</span>
                        </div>
                        <div className={`text-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap ${isUrgent ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600'}`}>
                          {format(new Date(task.end_date), 'MMM dd')}
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400 pb-4">
                    No upcoming deadlines assigned to you.
                  </div>
                )}
              </div>
            </div>

            {/* Task Health */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Activity className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">My Task Health</h2>
              </div>
              
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-3xl font-semibold text-gray-900">{completionRate}%</p>
                    <p className="text-sm text-gray-500">My Completion Rate</p>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex">
                  <div style={{ width: `${completionRate}%` }} className="bg-[#111827] h-full transition-all duration-1000" />
                  <div style={{ width: `${totalTasks > 0 ? (pendingTasks/totalTasks)*100 : 0}%` }} className="bg-[#60A5FA] h-full transition-all duration-1000" />
                  <div style={{ width: `${totalTasks > 0 ? (rejectedTasks/totalTasks)*100 : 0}%` }} className="bg-gray-400 h-full transition-all duration-1000" />
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#111827]" />
                      <span className="text-xs text-gray-500">Approved</span>
                    </div>
                    <span className="text-lg font-medium text-gray-900 pl-4">{approvedTasks}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#60A5FA]" />
                      <span className="text-xs text-gray-500">Pending</span>
                    </div>
                    <span className="text-lg font-medium text-gray-900 pl-4">{pendingTasks}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-400" />
                      <span className="text-xs text-gray-500">Delayed/Rej</span>
                    </div>
                    <span className="text-lg font-medium text-gray-900 pl-4">{rejectedTasks}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Score */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Star className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">Performance Score</h2>
              </div>
              
              <div className="flex flex-col gap-6 justify-center flex-1">
                <div className="flex flex-col items-center">
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="64" cy="64" r="56" className="text-gray-100" strokeWidth="12" stroke="currentColor" fill="none" />
                      <circle cx="64" cy="64" r="56" className="text-[#F59E0B]" strokeWidth="12" strokeDasharray="351.8" strokeDashoffset={351.8 - (351.8 * performanceScore) / 100} strokeLinecap="round" stroke="currentColor" fill="none" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-gray-900">{performanceScore}%</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-4 text-center">Approved Tasks This Month</p>
                </div>
                <div className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-xl mt-auto">
                  <span className="text-sm font-medium text-gray-600">Total Tasks</span>
                  <span className="text-sm font-bold text-gray-900">{thisMonthTotal}</span>
                </div>
              </div>
            </div>

          </div>
          
        </div>
      </div>

      {/* Right Sidebar Pane */}
      <div className="w-80 flex-none bg-white border-l border-gray-100 flex flex-col h-full overflow-y-auto">
        <div className="p-6 pb-20 space-y-8">
          
          {/* Notifications */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4">Project Notices</h3>
            <div className="space-y-4">
              {notifications.length > 0 ? notifications.map((notif, i) => (
                <div key={notif.id || i} className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#F4F2FF] flex items-center justify-center flex-none">
                    <Bell className="w-4 h-4 text-[#8b5cf6]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-gray-800">{notif.activity_message}</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">{formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}</span>
                  </div>
                </div>
              )) : (
                <div className="text-xs text-gray-400">No recent notices</div>
              )}
            </div>
          </div>

          {/* Activities */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4">Task Activities</h3>
            <div className="relative space-y-6">
              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-100"></div>
              {activities.length > 0 ? activities.map((act, i) => (
                <div key={act.id || i} className="flex gap-3 items-start relative z-10">
                  <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-50 flex-none">
                    <Avatar 
                      src={act.users?.avatar?.startsWith('http') ? act.users.avatar : act.users?.avatar ? `/${act.users.avatar}` : null}
                      name={act.users?.name || 'User'}
                    />
                  </div>
                  <div className="flex flex-col mt-0.5">
                    <span className="text-xs font-semibold text-gray-800">
                      {act.activity_message}
                    </span>
                    <span className="text-[10px] text-gray-400 mt-0.5">
                      {formatDistanceToNow(new Date(act.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="text-xs text-gray-400 relative z-10">No recent activities</div>
              )}
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}
