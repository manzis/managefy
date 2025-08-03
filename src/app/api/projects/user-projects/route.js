import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
    
        if (!session?.user?.id) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
        }

        const userId = [session.user.id];

    // 2. Read spaceId from query parameters

    const url = new URL(req.url);
    const spaceId = url.searchParams.get('spaceId');
    if (!spaceId) {
      return new Response('spaceId is required', { status: 400 });
    }

    // 3. Query DB: only projects within the space where user is assigned
    const pool = await connectToDatabase();
    const query = `
      SELECT DISTINCT p.id, p.name, p.space_id
      FROM projects p
      JOIN tasks t ON t.project_id = p.id
      JOIN task_assignees ta ON ta.task_id = t.id
      WHERE ta.user_id = ? AND p.space_id = ?
      ORDER BY p.id DESC
    `;
    const [rows] = await pool.query(query, [userId, spaceId]);

    // 4. Return filtered projects
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (err) {
    console.error('Error fetching projects:', err);
    return new Response('Failed to fetch projects', { status: 500 });
  }
}
