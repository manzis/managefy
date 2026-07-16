import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '../../../../../util/db';
import { format } from 'date-fns';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route'; // adjust path if needed

export const POST = async (req) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    const uploaderId = session.user.id;
    const companyId = session.user.company_id || null;

    const pool = await connectToDatabase();
    const formData = await req.formData();

    const name = formData.get('name');
    const description = formData.get('description');
    const status = formData.get('status');
    const priority = formData.get('priority');
    const project_id = formData.get('project_id');

    if (!project_id) {
      throw new Error("Invalid project ID");
    }

    const startDate = new Date(formData.get('startDate'));
    const endDate = new Date(formData.get('endDate'));
    const tags = formData.get('tags')?.split(',') || [];
    const assignees = JSON.parse(formData.get('assignees') || '[]');
    const normalLinks = JSON.parse(formData.get('normalLinks') || '[]');
    const driveLinks = JSON.parse(formData.get('driveLinks') || '[]');
    const uploadedFiles = formData.getAll('file');
    const savedFilePaths = [];

    for (const file of uploadedFiles) {
      if (typeof file === 'object') {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${uuidv4()}-${file.name}`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        fs.mkdirSync(uploadDir, { recursive: true });
        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, buffer);
        savedFilePaths.push(`/uploads/${filename}`);
      }
    }

    const formattedStartDate = format(startDate, 'yyyy-MM-dd HH:mm:ss');
    const formattedEndDate = format(endDate, 'yyyy-MM-dd HH:mm:ss');

    const [taskResult] = await pool.query(
      'INSERT INTO tasks (name, description, status, priority, start_date, end_date, project_id, company_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [name, description, status, priority, formattedStartDate, formattedEndDate, project_id, companyId]
    );
    const taskId = taskResult.insertId;

    for (const tag of tags) {
      await pool.query(
        'INSERT INTO task_tags (task_id, tag_name) VALUES (?, ?)',
        [taskId, tag]
      );
    }

    for (const filePath of savedFilePaths) {
      await pool.query(
        'INSERT INTO task_files (task_id, file_type, file_name, file_path, uploaded_at, uploader_id) VALUES (?, ?, ?, ?, NOW(), ?)',
        [taskId, 'generic', path.basename(filePath), filePath, uploaderId]
      );
    }

    for (const assigneeId of assignees) {
      await pool.query(
        'INSERT INTO task_assignees (task_id, user_id) VALUES (?, ?)',
        [taskId, assigneeId]
      );
    }

    for (const link of normalLinks) {
      await pool.query(
        'INSERT INTO task_links (task_id, link, type, added_at) VALUES (?, ?, ?, NOW())',
        [taskId, link, 'normal']
      );
    }

    for (const link of driveLinks) {
      await pool.query(
        'INSERT INTO task_links (task_id, link, type, added_at) VALUES (?, ?, ?, NOW())',
        [taskId, link, 'drive']
      );
    }

    // 📝 Log activity for task creation
    const displayName = session.user.role === 'admin' && session.user.company_name ? session.user.company_name : (session.user.name || 'A user');
    const activityMessage = `${displayName} created the task`;
    await pool.query(
      'INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())',
      [taskId, session.user.id, 'creation', activityMessage]
    );

    // 🔔 Dispatch notification
    const { createNotification } = await import('../../../../util/notificationHelper');
    await createNotification({
      type: 'task_update',
      title: 'New Task Assignment',
      content: `assigned you to a new task: ${name}`,
      actor_id: parseInt(session.user.id, 10),
      task_id: taskId,
      company_id: companyId,
      recipient_ids: assignees.map(id => parseInt(id, 10)).filter(id => id !== parseInt(session.user.id, 10))
    });

    return Response.json({
      message: 'Task created successfully',
      taskId,
      fileUrls: savedFilePaths,
    });
  } catch (err) {
    console.error('Error in /api/tasks/create:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
