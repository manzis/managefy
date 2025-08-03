import { connectToDatabase } from '../../../../util/db';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.trim() || '';

    if (!q) {
      return new Response(
        JSON.stringify({ projects: [], spaces: [], tasks: [] }),
        { status: 200 }
      );
    }

    const pool = await connectToDatabase();
    const likeQuery = `%${q}%`;

    // Fetch projects with space_id
    const [projects] = await pool.query(
      'SELECT id, name, space_id FROM projects WHERE name LIKE ? ORDER BY name ASC',
      [likeQuery]
    );

    // Fetch spaces and rename 'label' -> 'name'
    const [spaces] = await pool.query(
      'SELECT id, label FROM spaces WHERE label LIKE ? ORDER BY label ASC',
      [likeQuery]
    );
    const formattedSpaces = spaces.map(space => ({
      id: space.id,
      name: space.label,
    }));

    // Fetch tasks with project_id and space_id via JOIN
    const [tasks] = await pool.query(
        `SELECT 
           t.id, 
           t.name, 
           t.project_id, 
           p.space_id, 
           s.label AS space_name
         FROM tasks t
         JOIN projects p ON t.project_id = p.id
         JOIN spaces s ON p.space_id = s.id
         WHERE t.name LIKE ?
         ORDER BY t.name ASC`,
        [likeQuery]
      );
      

    const responseData = {
      projects,
      spaces: formattedSpaces,
      tasks,
    };

    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Search API error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
