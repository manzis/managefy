import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const uploaderId = session.user.id;
    const companyId = session.user.company_id || null;

    const body = await req.json();
    const { name, project_id, status } = body;

    if (!name || !project_id) {
      return Response.json({ error: 'Task name and project_id are required' }, { status: 400 });
    }

    const pool = await connectToDatabase();

    const [taskResult] = await pool.query(
      'INSERT INTO tasks (name, status, priority, project_id, company_id, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [name, status || 'To Do', 'Low', project_id, companyId]
    );
    const taskId = taskResult.insertId;

    // 📝 Log activity for task creation
    const displayName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : (session.user.name || 'A user');
    const activityMessage = `${displayName} created the task (Quick Add)`;
    await pool.query(
      'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
      [taskId, uploaderId, 'creation', activityMessage]
    );

    // 🔔 Dispatch notification
    const { createNotification } = await import('../../../../util/notificationHelper');
    await createNotification({
      type: 'task_update',
      title: 'New Task Created',
      content: `created a new task (quick add): ${name}`,
      actor_id: parseInt(uploaderId, 10),
      task_id: taskId,
      company_id: companyId ? parseInt(companyId, 10) : null,
      recipient_ids: [] // no assignees yet, but it will broadcast to admins
    });

    return Response.json({
      message: 'Task created successfully',
      id: taskId,
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating task:', error);
    return Response.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
