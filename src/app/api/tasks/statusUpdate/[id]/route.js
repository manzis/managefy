import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth'; // adjust this based on your auth system
import { authOptions } from '../../../auth/[...nextauth]/route'; // adjust path if needed

export async function PUT(req, { params }) {
    const taskId = params.id;

    try {
        const { status, previousStatus } = await req.json();

        if (!taskId || !status || !previousStatus) {
            return new Response('Task ID, status, and previousStatus are required.', { status: 400 });
        }

        const pool = await connectToDatabase();

        // Update task status
        const [result] = await pool.query(
            `UPDATE tasks
             SET
               status   = ?,
               approval = IF(? = 'complete', 'pending', approval),
               updated_at = NOW()
             WHERE id = ?`,
            [status, status, taskId]
          );
          

        if (result.affectedRows === 0) {
            return new Response('No task found with the given ID.', { status: 404 });
        }

        // 🔐 Get user from session
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id || !session.user?.name) {
            return new Response('Unauthorized', { status: 401 });
        }

        const userId = session.user.id;
        const userName = session.user.name;

        // 📝 Insert into task_activity
        const activityMessage = `${userName} updated the task status from "${previousStatus}" to "${status}"`;
        const activityType = 'status';

        await pool.query(
            'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
            [taskId, userId,activityType, activityMessage]  
        );

        return new Response(JSON.stringify({ id: taskId, status }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('Error updating task status:', error);
        return new Response('Failed to update task status.', { status: 500 });
    }
}
