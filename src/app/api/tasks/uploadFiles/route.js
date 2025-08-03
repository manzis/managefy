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
          `SELECT name AS uploader_name, avatar FROM users WHERE id = ?`,
          [uploaderId]
        );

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
