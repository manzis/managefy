import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../../../../util/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const pool = connectToDatabase();

    // Get basic user details
    const [user] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone_number, u.address, u.job_title, u.department, u.avatar as profile_path, u.created_at, u.identity_card_no, c.name as company_name 
       FROM users u
       LEFT JOIN companies c ON u.company_id = c.id
       WHERE u.id = ?`,
      [id]
    );

    if (!user || user.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get task stats
    const [tasks] = await pool.query(
      `SELECT t.id, t.status, t.priority, t.approval
       FROM tasks t
       JOIN task_assignees ta ON t.id = ta.task_id
       WHERE ta.user_id = ?`,
      [id]
    );

    let totalTasks = tasks.length;
    let completedTasks = 0;
    let rejectedTasks = 0;
    
    // For bar chart
    let statusCounts = { 'To Do': 0, 'In Progress': 0, 'Complete': 0 };
    let priorityCounts = { 'High': 0, 'Normal': 0, 'Low': 0 };

    tasks.forEach(task => {
      // Calculate completion and rejection
      if (task.status === 'Complete') completedTasks++;
      if (task.approval === 'Rejected') rejectedTasks++;

      // Chart data aggregations
      if (statusCounts[task.status] !== undefined) {
        statusCounts[task.status]++;
      } else {
        statusCounts['To Do']++; // fallback
      }

      if (priorityCounts[task.priority] !== undefined) {
        priorityCounts[task.priority]++;
      } else {
        priorityCounts['Low']++; // fallback
      }
    });

    const performanceScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return NextResponse.json({
      user: user[0],
      stats: {
        total: totalTasks,
        completed: completedTasks,
        rejected: rejectedTasks,
        performanceScore,
        chartData: {
          status: statusCounts,
          priority: priorityCounts
        }
      }
    });

  } catch (error) {
    console.error('Error fetching profile stats:', error);
    return NextResponse.json({ error: 'Failed to fetch profile stats' }, { status: 500 });
  }
}
