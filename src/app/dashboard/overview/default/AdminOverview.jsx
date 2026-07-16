import { prisma } from '../../../../lib/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "../../../api/auth/[...nextauth]/route";
import { 
  Folder, ListTodo, Users, BatteryCharging, 
  Search, Sun, Moon, Bell, LayoutGrid,
  Calendar, Briefcase, UserCheck, TrendingUp,
  BarChart3, Plus, FileText, UserPlus, Activity, AlertCircle
} from 'lucide-react';
import { formatDistanceToNow, format, isBefore, addDays } from 'date-fns';
import Link from 'next/link';
import QuickActionButtons from './QuickActionButtons';
import Avatar from '../../../../components/ui/Avatar';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const session = await getServerSession(authOptions);
  const companyId = session?.user?.company_id;

  // Fetch real data from Prisma, scoped by company_id
  const [
    totalProjects,
    totalTasks,
    totalEmployees,
    tasksStatusCount,
    recentActivities,
    upcomingDeadlines,
    topEmployees,
    projectWorkloads
  ] = await Promise.all([
    prisma.projects.count({ where: { company_id: companyId } }),
    prisma.tasks.count({ where: { company_id: companyId } }),
    prisma.users.count({ where: { role: 'employee', company_id: companyId } }),
    prisma.tasks.groupBy({
      by: ['approval'],
      where: { company_id: companyId },
      _count: {
        approval: true,
      },
    }),
    prisma.task_activity.findMany({
      where: { tasks: { company_id: companyId } },
      take: 10,
      orderBy: { created_at: 'desc' },
      include: {
        users: { select: { name: true, avatar: true } },
        tasks: { select: { name: true } }
      }
    }),
    prisma.tasks.findMany({
      where: { company_id: companyId },
      orderBy: { end_date: 'asc' },
      take: 5,
      include: { 
        projects: { select: { name: true } },
        task_assignees: {
          include: { users: { select: { name: true, avatar: true } } }
        }
      }
    }),
    prisma.users.findMany({
      where: { role: 'employee', company_id: companyId },
      include: {
        _count: { select: { task_assignees: true } }
      },
      orderBy: {
        task_assignees: { _count: 'desc' }
      },
      take: 5
    }),
    prisma.projects.findMany({
      where: { company_id: companyId },
      take: 4,
      orderBy: { updated_at: 'desc' },
      include: {
        _count: { select: { tasks: true } },
        tasks: {
          select: { approval: true }
        }
      }
    })
  ]);

  const approvedTasks = tasksStatusCount.find(s => s.approval === 'Approved')?._count.approval || 0;
  const pendingTasks = tasksStatusCount.find(s => s.approval === 'Pending')?._count.approval || 0;
  const rejectedTasks = tasksStatusCount.find(s => s.approval === 'Rejected')?._count.approval || 0;
  
  const completedCount = approvedTasks;
  const inProgressCount = pendingTasks;
  const behindCount = rejectedTasks;
  const totalTrackedTasks = completedCount + inProgressCount + behindCount || 1;

  const completedPct = ((completedCount / totalTrackedTasks) * 100).toFixed(1);
  const inProgressPct = ((inProgressCount / totalTrackedTasks) * 100).toFixed(1);
  const behindPct = ((behindCount / totalTrackedTasks) * 100).toFixed(1);

  const completionRate = totalTasks > 0 ? ((approvedTasks / totalTasks) * 100).toFixed(1) : "0.0";
  
  // Mock Data for Bar Chart to match image
  const monthlyData = [
    { month: 'Jan', value: 17000, color: 'bg-[#a5b4fc]' },
    { month: 'Feb', value: 30000, color: 'bg-[#5eead4]' },
    { month: 'Mar', value: 21000, color: 'bg-[#111827]' },
    { month: 'Apr', value: 31000, color: 'bg-[#93c5fd]' },
    { month: 'May', value: 12000, color: 'bg-[#c4b5fd]' },
    { month: 'Jun', value: 26000, color: 'bg-[#86efac]' },
    { month: 'Jul', value: 17000, color: 'bg-[#a5b4fc]' },
    { month: 'Aug', value: 30000, color: 'bg-[#5eead4]', label: '26,598' },
    { month: 'Sep', value: 21000, color: 'bg-[#111827]' },
    { month: 'Oct', value: 38000, color: 'bg-[#93c5fd]' },
    { month: 'Nov', value: 12000, color: 'bg-[#c4b5fd]' },
    { month: 'Dec', value: 26000, color: 'bg-[#86efac]' }
  ];
  const maxMonthlyValue = 40000;

  const today = new Date();
  const twoDaysFromNow = addDays(today, 2);

  // Split activities for timelines
  const notifications = recentActivities.slice(0, 4);
  const activities = recentActivities.slice(4, 9);

  // Helper for safe time formatting to fix timezone mismatch
  const formatTimeSafe = (dateInput) => {
    let date = new Date(dateInput);
    if (date > new Date()) {
      // If it's in the future (timezone bug), subtract 5h 45m
      if (date.getTime() - Date.now() > 60000) {
        date = new Date(date.getTime() - (5 * 60 + 45) * 60 * 1000);
      }
      if (date > new Date()) date = new Date();
    }
    return formatDistanceToNow(date, { addSuffix: true });
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#FAFBFF] overflow-hidden text-[#1e293b]">
      
      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        
        {/* Dashboard Content */}
        <div className="p-8 space-y-6 pb-20">
          
          <h1 className="text-xl font-bold text-gray-900">Projects</h1>
          
          {/* KPI Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-[#EBF3FE] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Total Projects</span>
                <Folder className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{totalProjects}</span>
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                  +11.02% <span className="text-[10px]">↗</span>
                </span>
              </div>
            </div>

            <div className="bg-[#F4F2FF] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Total Tasks</span>
                <ListTodo className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{totalTasks}</span>
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                  -0.03% <span className="text-[10px]">↘</span>
                </span>
              </div>
            </div>

            <div className="bg-[#E7FAFC] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Members</span>
                <Users className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{totalEmployees}</span>
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                  +15.03% <span className="text-[10px]">↗</span>
                </span>
              </div>
            </div>

            <div className="bg-[#F5EEFB] p-5 rounded-[20px] flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-gray-600">Productivity</span>
                <BatteryCharging className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex items-end justify-between mt-6">
                <span className="text-3xl font-bold text-gray-900">{completionRate}%</span>
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                  +6.08% <span className="text-[10px]">↗</span>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-gray-100 my-8"></div>
          <h2 className="text-lg font-bold text-gray-900 mb-6">Shortcuts</h2>

          {/* Quick Actions Banner */}
          <div className="w-full bg-[#111827] rounded-[24px] p-6 lg:p-8 flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-green-500/20 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col gap-2 z-10 mb-6 md:mb-0 text-center md:text-left">
              <h2 className="text-xl font-semibold text-white tracking-tight">Ready to get more done?</h2>
              <p className="text-gray-400 text-sm max-w-md">Jump straight into your most important workflows or invite new team members to collaborate.</p>
            </div>
            
            <QuickActionButtons />
          </div>

          <div className="w-full h-px bg-gray-100 my-8"></div>

          {/* Middle Row: Donut Chart & Tasks Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Project Status Donut Chart */}
            <div className="bg-white rounded-[24px] p-6 border border-gray-50 flex flex-col items-center">
              <h2 className="text-sm font-bold text-gray-900 self-start mb-6">Project Status</h2>
              
              <div className="relative w-44 h-44 rounded-full flex items-center justify-center mb-6"
                   style={{
                     background: `conic-gradient(#60A5FA 0% ${completedPct}%, #4ADE80 ${completedPct}% ${parseFloat(completedPct) + parseFloat(inProgressPct)}%, #111827 ${parseFloat(completedPct) + parseFloat(inProgressPct)}% 100%)`
                   }}>
                <div className="w-24 h-24 bg-white rounded-full"></div>
              </div>

              <div className="w-full space-y-3 mt-2">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]"></div>
                    <span className="text-gray-500 font-medium">Completed</span>
                  </div>
                  <span className="font-bold text-gray-900">{completedPct}%</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]"></div>
                    <span className="text-gray-500 font-medium">In Progress</span>
                  </div>
                  <span className="font-bold text-gray-900">{inProgressPct}%</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#111827]"></div>
                    <span className="text-gray-500 font-medium">Behind</span>
                  </div>
                  <span className="font-bold text-gray-900">{behindPct}%</span>
                </div>
              </div>
            </div>

            {/* Tasks Table */}
            <div className="lg:col-span-2 bg-white rounded-[24px] p-6 border border-gray-50 flex flex-col">
              <h2 className="text-sm font-bold text-gray-900 mb-6">Tasks</h2>
              
              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="text-gray-400 text-xs border-b border-gray-100">
                      <th className="font-medium py-3 px-2">Title</th>
                      <th className="font-medium py-3 px-2">Assigned to</th>
                      <th className="font-medium py-3 px-2">Time Spend</th>
                      <th className="font-medium py-3 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {upcomingDeadlines.length > 0 ? upcomingDeadlines.map((task, index) => {
                      const assignees = task.task_assignees?.map(a => a.users).filter(Boolean) || [];
                      const displayAssignees = assignees.slice(0, 3);
                      const extraAssignees = assignees.length > 3 ? assignees.length - 3 : 0;
                      
                      // Mocking time spend for UI purposes as it's missing in DB
                      const mockTime = ['3hr 20min', '12hr 21min', '78hr 5min', '26hr 58min', '17hr 22min'][index % 5];
                      
                      const statusColor = 
                        task.approval === 'Approved' ? 'text-green-500' :
                        task.approval === 'Rejected' ? 'text-gray-400' : 
                        task.approval === 'Pending' ? 'text-blue-400' : 'text-amber-500';

                      const statusText = 
                        task.approval === 'Approved' ? 'Complete' :
                        task.approval === 'Rejected' ? 'Rejected' : 
                        task.approval === 'Pending' ? 'In Progress' : 'Pending';
                        
                      const statusDot = 
                        task.approval === 'Approved' ? 'bg-green-500' :
                        task.approval === 'Rejected' ? 'bg-gray-400' : 
                        task.approval === 'Pending' ? 'bg-blue-400' : 'bg-amber-500';

                      return (
                        <tr key={task.id} className="border-b border-gray-50/50 last:border-0 hover:bg-gray-50/30 transition-colors">
                          <td className="py-4 px-2 font-medium text-gray-700 truncate max-w-[200px]">
                            {task.name}
                          </td>
                          <td className="py-4 px-2">
                            <div className="flex items-center -space-x-2">
                              {displayAssignees.map((user, i) => (
                                <div key={i} className="w-6 h-6 rounded-full border-2 border-white overflow-hidden">
                                  <Avatar 
                                    src={user.avatar?.startsWith('http') ? user.avatar : user.avatar ? `/${user.avatar}` : null}
                                    name={user.name}
                                  />
                                </div>
                              ))}
                              {extraAssignees > 0 && (
                                <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] font-bold text-gray-600">
                                  +{extraAssignees}
                                </div>
                              )}
                              {assignees.length === 0 && <span className="text-gray-400 ml-2">-</span>}
                            </div>
                          </td>
                          <td className="py-4 px-2 text-gray-600 font-medium">
                            {mockTime}
                          </td>
                          <td className="py-4 px-2">
                            <div className={`flex items-center gap-1.5 ${statusColor} font-medium`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`}></div>
                              {statusText}
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan="4" className="text-center py-8 text-gray-400">No recent tasks</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Bottom Row: Tasks Overview Bar Chart */}
          <div className="bg-white rounded-[24px] p-6 border border-gray-50 relative">
            <h2 className="text-sm font-bold text-gray-900 mb-8">Tasks overview</h2>
            
            <div className="h-64 w-full flex items-end justify-between relative pl-8 pb-6 mt-4">
              {/* Y-Axis Labels */}
              <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[10px] text-gray-400 font-medium">
                <span>30K</span>
                <span>20K</span>
                <span>10K</span>
                <span>0</span>
              </div>
              
              {/* Bars */}
              {monthlyData.map((data, idx) => (
                <div key={idx} className="flex flex-col items-center flex-1 group">
                  {/* Tooltip / Label */}
                  {data.label && (
                    <div className="bg-black text-white text-[10px] font-bold px-2 py-1 rounded-full mb-2">
                      {data.label}
                    </div>
                  )}
                  {/* Bar */}
                  <div 
                    className={`w-6 sm:w-8 rounded-t-lg transition-all duration-300 hover:opacity-80 ${data.color}`}
                    style={{ height: `${(data.value / maxMonthlyValue) * 100}%` }}
                  ></div>
                  {/* X-Axis Label */}
                  <span className="text-[10px] text-gray-400 font-medium mt-3">{data.month}</span>
                </div>
              ))}
            </div>
            
            {/* Footer Text */}
            <div className="flex justify-between items-center text-[10px] text-gray-400 mt-4 px-2">
              <span>© 2026 SnowUI</span>
              <div className="flex gap-4">
                <span className="cursor-pointer hover:text-gray-600">About</span>
                <span className="cursor-pointer hover:text-gray-600">Support</span>
                <span className="cursor-pointer hover:text-gray-600">Contact Us</span>
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-gray-100 my-8"></div>
          <h2 className="text-lg font-bold text-gray-900 mb-6">Additional Insights</h2>

          <div className="w-full">
            {/* Task Health */}
            <div className="w-full bg-white border border-gray-50 rounded-[24px] p-6">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">Task Health</h2>
              </div>
              
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-3xl font-semibold text-gray-900">{completionRate}%</p>
                    <p className="text-sm text-gray-500">Overall Completion Rate</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{approvedTasks} / {totalTasks}</p>
                    <p className="text-xs text-gray-400">Tasks Approved</p>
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
                      <span className="text-xs text-gray-500">Rejected</span>
                    </div>
                    <span className="text-lg font-medium text-gray-900 pl-4">{rejectedTasks}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Upcoming Deadlines Detailed */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Calendar className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">Upcoming Deadlines</h2>
              </div>
              <div className="flex-1 space-y-4">
                {upcomingDeadlines.length > 0 ? (
                  upcomingDeadlines.map((task, i) => {
                    const isUrgent = isBefore(new Date(task.end_date), twoDaysFromNow);
                    return (
                      <div key={task.id || i} className="flex justify-between items-center p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900 truncate max-w-[180px]">{task.name}</span>
                          <span className="text-xs text-gray-500 truncate max-w-[180px]">{task.projects?.name || 'No Project'}</span>
                        </div>
                        <div className={`text-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap ${isUrgent ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600'}`}>
                          {format(new Date(task.end_date), 'MMM dd')}
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400 pb-4">
                    No upcoming deadlines.
                  </div>
                )}
              </div>
            </div>

            {/* Project Workload */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Briefcase className="w-5 h-5 text-gray-500" />
                <h2 className="text-sm font-bold text-gray-900">Active Projects</h2>
              </div>
              <div className="flex-1 space-y-5">
                {projectWorkloads.length > 0 ? (
                  projectWorkloads.map((project, i) => {
                    const total = project._count.tasks;
                    const approved = project.tasks.filter(t => t.approval === 'Approved').length;
                    const progress = total > 0 ? Math.round((approved / total) * 100) : 0;
                    
                    return (
                      <div key={project.id || i} className="flex flex-col gap-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-900 truncate pr-4">{project.name}</span>
                          <span className="text-gray-500 font-semibold">{progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div style={{ width: `${progress}%` }} className="h-full bg-[#111827] transition-all"></div>
                        </div>
                        <p className="text-xs text-gray-400 text-right">{total} tasks</p>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400 pb-4">
                    No active projects found.
                  </div>
                )}
              </div>
            </div>

            {/* Team Workload */}
            <div className="bg-white border border-gray-50 rounded-[24px] p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-gray-500" />
                  <h2 className="text-sm font-bold text-gray-900">Top Workloads</h2>
                </div>
                <TrendingUp className="w-4 h-4 text-gray-400" />
              </div>
              <div className="flex-1 space-y-4">
                {topEmployees.length > 0 ? (
                  topEmployees.map((emp, i) => (
                    <div key={emp.id || i} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full border border-gray-100 overflow-hidden bg-gray-50">
                          <Avatar 
                            src={emp.avatar?.startsWith('http') ? emp.avatar : emp.avatar ? `/${emp.avatar}` : null}
                            name={emp.name || 'Unknown'}
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900">{emp.name || 'Unknown'}</span>
                          <span className="text-xs text-gray-500">{emp.job_title || 'Employee'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-bold text-gray-900">{emp._count?.task_assignees || 0}</span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Tasks</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400 pb-4">
                    No team data available.
                  </div>
                )}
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
            <h3 className="text-sm font-bold text-gray-900 mb-4">Notifications</h3>
            <div className="space-y-4">
              {notifications.map((notif, i) => (
                <div key={notif.id || i} className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#F4F2FF] flex items-center justify-center flex-none">
                    <Bell className="w-4 h-4 text-[#8b5cf6]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-gray-800">{notif.activity_message}</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">{formatTimeSafe(notif.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activities */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4">Activities</h3>
            <div className="relative space-y-6">
              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-100"></div>
              {activities.map((act, i) => (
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
                      {formatTimeSafe(act.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4">Contacts</h3>
            <div className="space-y-3">
              {topEmployees.map((emp, i) => (
                <div key={emp.id || i} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-50 border border-gray-100">
                    <Avatar 
                      src={emp.avatar?.startsWith('http') ? emp.avatar : emp.avatar ? `/${emp.avatar}` : null}
                      name={emp.name}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-700">{emp.name}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}
