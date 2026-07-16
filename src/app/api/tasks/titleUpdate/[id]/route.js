import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth/next'; // use the App Router-compatible one
import { authOptions } from '../../../auth/[...nextauth]/route'; // adjust this path as per your setup

export async function PUT(req, context) {
  const { params } = context;
  const { id: taskId } = await params;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = session.user.id;
    const userName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : session.user.name;

    const { title } = await req.json();

    if (!taskId || !title) {
      return new Response('Task ID and new title are required.', { status: 400 });
    }

    const pool = await connectToDatabase();

    // 1. Update task title
    const [result] = await pool.query(
      'UPDATE tasks SET name = ?, updated_at = NOW() WHERE id = ?',
      [title, taskId]
    );

    if (result.affectedRows === 0) {
      return new Response('No task found with the given ID.', { status: 404 });
    }

    // 2. Log activity
    const message = `${userName} updated the task title to "${title}"`;

    await pool.query(
      `INSERT INTO task_activity (task_id, user_id, activity_message, type, created_at)
       VALUES (?, ?, ?, 'title', NOW())`,
      [taskId, userId, message]
    );

    const { createNotification } = await import('../../../../../util/notificationHelper');
    await createNotification({
      type: 'task_update',
      content: `updated the task title to "${title}"`,
      actor_id: parseInt(userId, 10),
      task_id: parseInt(taskId, 10),
      company_id: session.user.company_id ? parseInt(session.user.company_id, 10) : null
    });

    return new Response(JSON.stringify({ id: taskId, title }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error updating task title:', error);
    return new Response('Failed to update task title.', { status: 500 });
  }
}
