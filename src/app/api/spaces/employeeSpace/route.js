import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../api/auth/[...nextauth]/route';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = session.user.id;

    const pool = await connectToDatabase();

    const [rows] = await pool.query(`
      SELECT DISTINCT s.id, s.label
      FROM spaces s
      JOIN projects p ON p.space_id = s.id
      JOIN tasks t ON t.project_id = p.id
      JOIN task_assignees ta ON ta.task_id = t.id
      WHERE ta.user_id = ?
      ORDER BY s.id DESC
    `, [userId]);

    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error('Error fetching user spaces:', error);
    return new Response('Failed to fetch spaces', { status: 500 });
  }
}
