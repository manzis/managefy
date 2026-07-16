import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth'; // adjust this based on your auth system
import { authOptions } from '../../../auth/[...nextauth]/route'; // adjust path if needed

export async function PUT(req, { params }) {
    const { id: taskId } = await params;

    try {
        const { approval, previousApproval } = await req.json();

        if (!taskId || !approval || !previousApproval) {
            return new Response('Task ID, approve, and previousApproval are required.', { status: 400 });
        }

        const pool = await connectToDatabase();

        // Update task status
        const [result] = await pool.query(
            `UPDATE tasks
             SET
               approval = ?,
               status   = IF(?, 'In Progress', status),
               updated_at = NOW()
             WHERE id = ?`,
            [approval, approval === 'Rejected', taskId]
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
        const userName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : session.user.name;

        // 📝 Insert into task_activity
        const activityMessage = `${userName} updated the  Approval Status from "${previousApproval}" to "${approval}"`;
        const activityType = 'approval';

        await pool.query(
            'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
            [taskId, userId,activityType, activityMessage]  
        );

        const { createNotification } = await import('../../../../../util/notificationHelper');
        await createNotification({
            type: 'task_update',
            content: `updated the task approval status to "${approval}"`,
            actor_id: parseInt(userId, 10),
            task_id: parseInt(taskId, 10),
            company_id: session.user.company_id ? parseInt(session.user.company_id, 10) : null
        });

        return new Response(JSON.stringify({ id: taskId, approval }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('Error updating task approve:', error);
        return new Response('Failed to update task approve.', { status: 500 });
    }
}
