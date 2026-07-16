import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PUT(req, { params }) {
  const { id: taskId } = await params;

  try {
    const { end_date } = await req.json();

    if (!taskId || !end_date) {
      return new Response('Task ID and end_date are required.', { status: 400 });
    }

    const pool = await connectToDatabase();

    // ✅ Update task end_date
    const [result] = await pool.query(
      'UPDATE tasks SET end_date = ?, updated_at = NOW() WHERE id = ?',
      [end_date, taskId]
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
    const userName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : session.user.name;

    // 📝 Insert into task_activity
    const activityMessage = `${userName} updated the task end date to "${end_date}"`;
    const activityType = 'end_date';

    await pool.query(
      'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
      [taskId, userId, activityType, activityMessage]
    );

    const { createNotification } = await import('../../../../../util/notificationHelper');
    await createNotification({
      type: 'task_update',
      content: `updated the task end date to "${end_date}"`,
      actor_id: parseInt(userId, 10),
      task_id: parseInt(taskId, 10),
      company_id: session.user.company_id ? parseInt(session.user.company_id, 10) : null
    });

    return new Response(JSON.stringify({ id: taskId, end_date }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating end_date:', error);
    return new Response('Failed to update end date.', { status: 500 });
  }
}
