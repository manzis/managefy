import fs from 'fs';
import path from 'path';
import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export const POST = async (req) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    const uploaderId = session.user.id;

    const formData = await req.formData();
    const taskId = formData.get('taskId');
    const files = formData.getAll('files');
    if (!taskId) {
      return new Response(JSON.stringify({ error: 'Missing taskId' }), { status: 400 });
    }

    const pool = await connectToDatabase();
    const savedFiles = [];

    for (const file of files) {
      if (typeof file === 'object') {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${file.name}`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        fs.mkdirSync(uploadDir, { recursive: true });
        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, buffer);
        const relativePath = `/uploads/${filename}`;

        const [result] = await pool.query(
          `INSERT INTO task_files (task_id, file_type, file_name, file_path, uploaded_at, uploader_id)
           VALUES (?, ?, ?, ?, NOW(), ?)`,
          [taskId, 'generic', file.name, relativePath, uploaderId]
        );

        const insertedId = result.insertId;

        const [uploaderInfo] = await pool.query(
          `SELECT name AS uploader_name, avatar, role, company_id FROM users WHERE id = ?`,
          [uploaderId]
        );
        const user = uploaderInfo[0];
        const uploaderDisplayName = (user?.role === 'admin' && session.user.company_name) 
          ? session.user.company_name 
          : user?.uploader_name;

        const activityMessage = `${uploaderDisplayName} uploaded a file: ${file.name}`;
        
        await pool.query(
          `INSERT INTO task_activity (task_id, user_id, type, activity_message, created_at) VALUES (?, ?, ?, ?, NOW())`,
          [taskId, uploaderId, 'file_upload', activityMessage]
        );

        const { createNotification } = await import('../../../../../util/notificationHelper');
        await createNotification({
            type: 'task_update',
            content: `uploaded a file: ${file.name}`,
            actor_id: parseInt(uploaderId, 10),
            task_id: parseInt(taskId, 10),
            company_id: user?.company_id ? parseInt(user.company_id, 10) : null
        });

        savedFiles.push({
          id: insertedId,
          file_name: file.name,
          file_path: relativePath,
          uploader_name: uploaderInfo?.[0]?.uploader_name || '',
          avatar: uploaderInfo?.[0]?.avatar || '',
        });
      }
    }

    return new Response(JSON.stringify(savedFiles), { status: 200 });
  } catch (err) {
    console.error('Error in /api/tasks/uploadFiles:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
};
