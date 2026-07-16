import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../../util/db';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id, 10);
    const pool = await connectToDatabase();

    // Fetch all unread notifications for the user that are tied to a task
    // And get the associated project_id from the tasks table
    const [rows] = await pool.query(`
      SELECT n.task_id, t.project_id
      FROM notifications n
      JOIN notification_recipients nr ON n.id = nr.notification_id
      LEFT JOIN tasks t ON n.task_id = t.id
      WHERE nr.user_id = ? AND nr.is_read = false AND n.task_id IS NOT NULL
    `, [userId]);

    const byProject = {};
    const byTask = {};
    let total = 0;

    rows.forEach(row => {
      total++;
      if (row.project_id) {
        byProject[row.project_id] = (byProject[row.project_id] || 0) + 1;
      }
      if (row.task_id) {
        byTask[row.task_id] = (byTask[row.task_id] || 0) + 1;
      }
    });

    // Also get the count of total unread notifications (including notices without task_id)
    const [[{ unreadCount }]] = await pool.query(`
      SELECT COUNT(*) as unreadCount 
      FROM notification_recipients 
      WHERE user_id = ? AND is_read = false
    `, [userId]);

    return NextResponse.json({ 
      total: unreadCount, 
      byProject, 
      byTask 
    }, { status: 200 });
  } catch (error) {
    console.error('Error fetching unread counts:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
