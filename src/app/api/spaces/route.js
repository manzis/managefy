import { connectToDatabase } from '../../../../util/db'; // Ensure this path is correct
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

// GET method to fetch spaces from the database
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    
    const companyId = session.user.company_id || null;
    const pool = await connectToDatabase();
    
    let query = 'SELECT id, label FROM spaces WHERE company_id = ? ORDER BY id DESC';
    let queryParams = [companyId];
    
    if (companyId === null) {
      query = 'SELECT id, label FROM spaces WHERE company_id IS NULL ORDER BY id DESC';
      queryParams = [];
    }

    if (session.user.role !== 'admin') {
      query = `
        SELECT DISTINCT s.id, s.label 
        FROM spaces s 
        JOIN projects p ON s.id = p.space_id 
        JOIN tasks t ON p.id = t.project_id 
        JOIN task_assignees ta ON t.id = ta.task_id 
        WHERE ${companyId ? 's.company_id = ?' : 's.company_id IS NULL'} AND ta.user_id = ? 
        ORDER BY s.id DESC
      `;
      queryParams = companyId ? [companyId, session.user.id] : [session.user.id];
    }

    const [rows] = await pool.query(query, queryParams);
    
    if (!rows || rows.length === 0) {
      return new Response(JSON.stringify([]), { status: 200 });
    }

    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error('Error fetching spaces:', error);
    return new Response('Failed to fetch spaces', { status: 500 });
  }
}

// POST method to create a new space
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id || session.user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const companyId = session.user.company_id || null;
    const pool = await connectToDatabase();
    const { label } = await req.json(); // Assuming you're sending a 'label' to create the space
    
    if (!label) {
      return new Response('Label is required', { status: 400 });
    }

    // Insert the new space into the database with company_id
    const [result] = await pool.query('INSERT INTO spaces (label, company_id) VALUES (?, ?)', [label, companyId]);

    return new Response(JSON.stringify({ id: result.insertId, label, company_id: companyId }), { status: 201 });
  } catch (error) {
    console.error('Error creating space:', error);
    return new Response('Failed to create space', { status: 500 });
  }
}
