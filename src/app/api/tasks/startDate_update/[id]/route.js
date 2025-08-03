import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PUT(req, { params }) {
  const taskId = params.id;

  try {
    const { start_date } = await req.json();

    if (!taskId || !start_date) {
      return new Response('Task ID and start_date are required.', { status: 400 });
    }

    const pool = await connectToDatabase();

    // ✅ Update task start_date
    const [result] = await pool.query(
      'UPDATE tasks SET start_date = ?, updated_at = NOW() WHERE id = ?',
      [start_date, taskId]
    );

    if (result.affectedRows === 0) {
      return new Response('No task found with the given ID.', { status: 404 });
    }

    // 🔐 Authenticated session required
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id || !session.user?.name) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = session.user.id;
    const userName = session.user.name;

    // 📝 Insert into task_activity
    const activityMessage = `${userName} updated the task start date to "${start_date}"`;
    const activityType = 'start_date';

    await pool.query(
      'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
      [taskId, userId, activityType, activityMessage]
    );

    return new Response(JSON.stringify({ id: taskId, start_date }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating start_date:', error);
    return new Response('Failed to update start date.', { status: 500 });
  }
}
