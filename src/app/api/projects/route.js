import { connectToDatabase } from '../../../../util/db'; // Ensure this path is correct

// GET method to fetch projects by space id
export async function GET(req) {
    try {
    const url = new URL(req.url);
    const spaceId = url.searchParams.get('spaceId');

    const pool = await connectToDatabase();

    let query = 'SELECT id, name, space_id FROM projects';
    let values = [];

    if (spaceId) {
      query += ' WHERE space_id = ? ORDER BY id DESC';
      values.push(spaceId);
    } else {
      query += ' ORDER BY id DESC'; // fetch all projects if spaceId not provided
    }

    const [rows] = await pool.query(query, values);

    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return new Response('Failed to fetch projects', { status: 500 });
  }
}

// POST method to create a new project for a space
export async function POST(req) {
  try {
    const pool = await connectToDatabase();
    const { name, spaceId } = await req.json(); // Expecting 'name' and 'spaceId' to create the project

    if (!name || !spaceId) {
      return new Response('name and spaceId are required', { status: 400 });
    }

    // Insert the new project into the database
    const [result] = await pool.query('INSERT INTO projects (name, space_id) VALUES (?, ?)', [name, spaceId]);

    return new Response(JSON.stringify({ id: result.insertId, name, spaceId }), { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return new Response('Failed to create project', { status: 500 });
  }
}
