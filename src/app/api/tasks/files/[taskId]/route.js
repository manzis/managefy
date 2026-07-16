import { connectToDatabase } from '../../../../../../util/db';
import { NextResponse } from 'next/server';
import path from 'path';

export async function GET(req, { params }) {
  const { taskId } = await params;

  try {
    const db = await connectToDatabase();

    const [files] = await db.query(
      `
      SELECT tf.id, tf.file_path, tf.uploader_id, u.avatar, u.name
      FROM task_files tf
      LEFT JOIN users u ON tf.uploader_id = u.id
      WHERE tf.task_id = ?
      `,
      [taskId]
    );

    console.log('Raw DB file records:', files); // ✅ log raw query results

    const filesWithAvatars = files.map(file => ({
      id: file.id,
      file_path: file.file_path,
      file_name: path.basename(file.file_path),
      uploader_id: file.uploader_id,
      avatar: file.avatar,
      uploader_name: file.name || null,
    }));

    console.log('Processed filesWithAvatars:', filesWithAvatars); // ✅ log final processed array

    return NextResponse.json(filesWithAvatars, { status: 200 });
  } catch (error) {
    console.error('Error fetching task files:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
