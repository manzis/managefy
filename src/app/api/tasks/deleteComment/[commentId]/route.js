import { connectToDatabase } from '../../../../../../util/db';

export async function DELETE(req, { params }) {
  const { commentId } = await params;


  if (!commentId) {
    return new Response('Missing commentId', { status: 400 });
  }

  try {
    const pool = connectToDatabase();

    // Optional: Check if comment exists before deleting
    const [existing] = await pool.query(
      `SELECT id FROM task_comments WHERE id = ?`,
      [commentId]
    );

    if (existing.length === 0) {
      return new Response('Comment not found', { status: 404 });
    }

    // Delete the comment
    await pool.query(`DELETE FROM task_comments WHERE id = ?`, [commentId]);

    return new Response('Comment deleted', { status: 200 });
  } catch (err) {
    console.error('Error deleting comment:', err);
    return new Response('Failed to delete comment', { status: 500 });
  }
}
