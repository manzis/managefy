import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route'; // Adjust this path as needed

export async function GET(req, { params }) {
  const { id } = await params; // task ID

  try {
    const pool = await connectToDatabase();

    const [assignees] = await pool.query(
      `SELECT u.id, u.name, u.avatar
       FROM task_assignees ta
       JOIN users u ON ta.user_id = u.id
       WHERE ta.task_id = ?`,
      [id]
    );

    return new Response(JSON.stringify(assignees), { status: 200 });
  } catch (error) {
    console.error('Error fetching assignees:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch assignees' }), {
      status: 500,
    });
  }
}

export async function POST(req, { params }) {
  const { id: taskId } = await params;

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const performedBy = session.user.id;
    const { userId, action } = await req.json();
    const pool = await connectToDatabase();

    if (!userId || !['add', 'remove'].includes(action)) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), { status: 400 });
    }

    // Fetch user names and task title
    const [[assignee]] = await pool.query(`SELECT name FROM users WHERE id = ?`, [userId]);
    const [[actor]] = await pool.query(`SELECT name FROM users WHERE id = ?`, [performedBy]);
    const [[task]] = await pool.query(`SELECT name FROM tasks WHERE id = ?`, [taskId]);

    if (!assignee || !actor || !task) {
      return new Response(JSON.stringify({ error: 'Required data not found' }), { status: 404 });
    }

    let success = false;
    let activityMessage = '';
    const activityType = 'assignee_update';
    const actorDisplayName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : actor.name;

    if (action === 'add') {
      const [result] = await pool.query(
        `INSERT IGNORE INTO task_assignees (task_id, user_id) VALUES (?, ?)`,
        [taskId, userId]
      );

      if (result.affectedRows > 0) {
        success = true;
        activityMessage = `${actorDisplayName} added assignee '${assignee.name}'`;

        // Use new notification helper
        const { createNotification } = await import('../../../../../util/notificationHelper');
        await createNotification({
          type: 'task_update',
          title: 'New Task Assignment',
          content: `assigned ${assignee.name} to the task: ${task.name}`,
          actor_id: parseInt(performedBy, 10),
          task_id: parseInt(taskId, 10),
          company_id: session.user.company_id ? parseInt(session.user.company_id, 10) : null
        });
      }
    } else if (action === 'remove') {
      const [result] = await pool.query(
        `DELETE FROM task_assignees WHERE task_id = ? AND user_id = ?`,
        [taskId, userId]
      );

      if (result.affectedRows > 0) {
        success = true;
        activityMessage = `${actorDisplayName} removed assignee '${assignee.name}'`;
        // No need to notify the removed assignee
      }
    }

    // Log task activity if needed
    if (success && activityMessage) {
      await pool.query(
        `INSERT INTO task_activity (task_id, user_id, activity_message, type)
         VALUES (?, ?, ?, ?)`,
        [taskId, performedBy, activityMessage, activityType]
      );
    }

    return new Response(JSON.stringify({ success }), { status: 200 });
  } catch (error) {
    console.error('Error updating assignees:', error);
    return new Response(JSON.stringify({ error: 'Failed to update assignees' }), {
      status: 500,
    });
  }
}

