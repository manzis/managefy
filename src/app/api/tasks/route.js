// app/api/tasks/titleUpdate/[id]/route.js
import { connectToDatabase } from '../../../../util/db';

export async function PUT(req, { params }) {
  const { id: taskId } = await params;

  try {
    const { title } = await req.json();

    if (!taskId || !title) {
      return new Response('Task ID and new title are required.', { status: 400 });
    }

    const pool = await connectToDatabase();

    const [result] = await pool.query(
      'UPDATE tasks SET name = ?, updated_at = NOW() WHERE id = ?',
      [title, taskId]
    );

    if (result.affectedRows === 0) {
      return new Response('No task found with the given ID.', { status: 404 });
    }

    return new Response(JSON.stringify({ id: taskId, title }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating task title:', error);
    return new Response('Failed to update task title.', { status: 500 });
  }
}
