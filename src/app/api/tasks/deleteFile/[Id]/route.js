import { connectToDatabase } from '../../../../../../util/db';

export async function DELETE(req, { params }) {
  const { Id: fileId } = await params;

  if (!fileId) {
    return new Response('File ID is required.', { status: 400 });
  }

  try {
    const pool = await connectToDatabase();

    const [result] = await pool.query(
      'DELETE FROM task_files WHERE id = ?',
      [fileId]
    );

    if (result.affectedRows === 0) {
      return new Response('No file found with the given ID.', { status: 404 });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    return new Response('Failed to delete file.', { status: 500 });
  }
}
