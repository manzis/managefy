import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route'; // Adjust this path as needed

export async function GET(req, { params }) {
  const { id } = params; // task ID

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
  const { id: taskId } = params;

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

    if (action === 'add') {
      const [result] = await pool.query(
        `INSERT IGNORE INTO task_assignees (task_id, user_id) VALUES (?, ?)`,
        [taskId, userId]
      );

      if (result.affectedRows > 0) {
        success = true;
        activityMessage = `${actor.name} added assignee '${assignee.name}'`;

        // Insert into notifications
        const content = JSON.stringify({
          user: actor.name,
          message: "assigned you a task",
          task: task.name,
        });

        const [notifResult] = await pool.query(
          `INSERT INTO notifications (task_id, type, content)
           VALUES (?, 'task', ?)`,
          [taskId, content]
        );

        const notificationId = notifResult.insertId;

        // Insert for the newly assigned user only
        await pool.query(
          `INSERT INTO notification_recipients (notification_id, user_id)
           VALUES (?, ?)`,
          [notificationId, userId]
        );
      }

    } else if (action === 'remove') {
      const [result] = await pool.query(
        `DELETE FROM task_assignees WHERE task_id = ? AND user_id = ?`,
        [taskId, userId]
      );

      if (result.affectedRows > 0) {
        success = true;
        activityMessage = `${actor.name} removed assignee '${assignee.name}'`;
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

