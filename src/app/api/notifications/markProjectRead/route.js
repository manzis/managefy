import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../../util/db';

export async function PATCH(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    
    if (!projectId) {
      return NextResponse.json({ error: 'Missing projectId' }, { status: 400 });
    }

    const userId = parseInt(session.user.id, 10);
    const pool = await connectToDatabase();

    // Mark all notifications for this user that are tied to tasks in this project as read
    const [result] = await pool.query(`
      UPDATE notification_recipients nr
      JOIN notifications n ON nr.notification_id = n.id
      JOIN tasks t ON n.task_id = t.id
      SET nr.is_read = true
      WHERE nr.user_id = ? AND t.project_id = ? AND nr.is_read = false
    `, [userId, parseInt(projectId, 10)]);

    return NextResponse.json({ success: true, updatedCount: result.affectedRows }, { status: 200 });
  } catch (error) {
    console.error('Error marking project read:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
