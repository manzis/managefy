// /app/api/tasks/comments/route.js
import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route' // adjust if needed

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { message, taskId } = await req.json();

    if (!message || !taskId) {
      return new Response('Missing data', { status: 400 });
    }

    const userId = session.user.id;
    const pool = connectToDatabase();

    await pool.query(
      `INSERT INTO task_comments (task_id, user_id, message, created_at)
       VALUES (?, ?, ?, NOW())`,
      [taskId, userId, message]
    );

    return new Response('Comment added successfully', { status: 201 });
  } catch (err) {
    console.error('Error saving comment:', err);
    return new Response('Server error', { status: 500 });
  }
}
