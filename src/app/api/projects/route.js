import { connectToDatabase } from '../../../../util/db'; // Ensure this path is correct
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

// GET method to fetch projects by space id
export async function GET(req) {
    try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const companyId = session.user.company_id || null;
    const url = new URL(req.url);
    const spaceId = url.searchParams.get('spaceId');

    const pool = await connectToDatabase();

    let query = 'SELECT id, name, space_id FROM projects';
    let values = [];

    if (companyId === null) {
      query += ' WHERE company_id IS NULL';
    } else {
      query += ' WHERE company_id = ?';
      values.push(companyId);
    }

    if (spaceId) {
      query += ' AND space_id = ? ORDER BY id DESC';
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
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const companyId = session.user.company_id || null;
    const pool = await connectToDatabase();
    const { name, spaceId } = await req.json(); // Expecting 'name' and 'spaceId' to create the project

    if (!name || !spaceId) {
      return new Response('name and spaceId are required', { status: 400 });
    }

    // Insert the new project into the database
    const [result] = await pool.query(
      'INSERT INTO projects (name, space_id, company_id) VALUES (?, ?, ?)', 
      [name, spaceId, companyId]
    );

    return new Response(JSON.stringify({ id: result.insertId, name, spaceId, company_id: companyId }), { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return new Response('Failed to create project', { status: 500 });
  }
}
