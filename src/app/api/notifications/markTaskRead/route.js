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
    const taskId = searchParams.get('taskId');
    
    if (!taskId) {
      return NextResponse.json({ error: 'Missing taskId' }, { status: 400 });
    }

    const userId = parseInt(session.user.id, 10);
    const pool = await connectToDatabase();

    // Mark all notifications for this user that are tied to this task as read
    const [result] = await pool.query(`
      UPDATE notification_recipients nr
      JOIN notifications n ON nr.notification_id = n.id
      SET nr.is_read = true
      WHERE nr.user_id = ? AND n.task_id = ? AND nr.is_read = false
    `, [userId, parseInt(taskId, 10)]);

    return NextResponse.json({ success: true, updatedCount: result.affectedRows }, { status: 200 });
  } catch (error) {
    console.error('Error marking task read:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
