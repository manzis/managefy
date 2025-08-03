import { connectToDatabase } from '../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }



    const url = new URL(req.url);
    const q = url.searchParams.get('q')?.trim() || '';
    const likeQuery = `%${q}%`;

    const pool = await connectToDatabase();

    // 1️⃣ Filtered tasks
    const [tasks] = await pool.query(
      `SELECT 
         t.id, 
         t.name, 
         t.project_id, 
         p.space_id, 
         s.label AS space_name
       FROM task_assignees ta
       JOIN tasks t ON ta.task_id = t.id
       JOIN projects p ON t.project_id = p.id
       JOIN spaces s ON p.space_id = s.id
       WHERE ta.user_id = ?
         AND t.name LIKE ?
       ORDER BY t.name ASC`,
      [userId, likeQuery]
    );



    const projectIds = [...new Set(tasks.map(t => t.project_id))];
    const spaceIds = [...new Set(tasks.map(t => t.space_id))];

    // Helper to dynamically generate placeholders
    const placeholders = (arr) => arr.map(() => '?').join(',');

    // 2️⃣ Corrected project query
    let projects = [];
    if (projectIds.length) {
      const [projRows] = await pool.query(
        `SELECT id, name, space_id 
         FROM projects 
         WHERE id IN (${placeholders(projectIds)}) 
           AND name LIKE ?
         ORDER BY name ASC`,
        [...projectIds, likeQuery]
      );
      projects = projRows;
    }

    // 3️⃣ Corrected space query
    let spaces = [];
    if (spaceIds.length) {
      const [spaceRows] = await pool.query(
        `SELECT id, label 
         FROM spaces 
         WHERE id IN (${placeholders(spaceIds)}) 
           AND label LIKE ?
         ORDER BY label ASC`,
        [...spaceIds, likeQuery]
      );
      spaces = spaceRows.map(space => ({
        id: space.id,
        name: space.label,
      }));
    }

    const responseData = {
      projects,
      spaces,
      tasks,
    };

    
    console.log('[User Search Output]', {
      userId,
      query: q,
      tasks: tasks.length,
      projects: projects.length,
      spaces: spaces.length,
    });

    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('User Filtered Search Error:', err);
    return new Response('Internal Server Error', {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}




