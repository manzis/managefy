import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../../../util/db';
import { createNotification } from '../../../../../util/notificationHelper';

export async function DELETE(req, { params }) {
  let connection;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    }

    const { id: taskId } = await params;
    const actorId = session.user.id;
    const companyId = session.user.company_id;

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });
    }

    connection = await connectToDatabase();

    // Fetch the task to ensure it exists and get its name
    const [tasks] = await connection.query(
      'SELECT id, name FROM tasks WHERE id = ? AND company_id = ?',
      [taskId, companyId]
    );

    if (tasks.length === 0) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const taskName = tasks[0].name;

    // Delete the task (task_activity and other relations will be cascaded)
    await connection.query('DELETE FROM tasks WHERE id = ? AND company_id = ?', [taskId, companyId]);

    // Create an activity notification broadcast to all admins in the company
    await createNotification({
      task_id: null, // Task no longer exists
      company_id: companyId,
      actor_id: actorId,
      type: 'activity',
      title: 'Task Deleted',
      content: `deleted the task: ${taskName}`,
      image_url: null,
      targetRoles: ['admin'] // Only broadcast to admins
    });

    return NextResponse.json({ success: true, message: 'Task deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
