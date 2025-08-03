import { connectToDatabase } from '../../../../util/db'; // Ensure this path is correct

// GET method to fetch spaces from the database
export async function GET() {
  try {
    const pool = await connectToDatabase();
    const [rows] = await pool.query('SELECT id, label FROM spaces ORDER BY id DESC');
    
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
    const pool = await connectToDatabase();
    const { label } = await req.json(); // Assuming you're sending a 'label' to create the space
    
    // Insert the new space into the database
    const [result] = await pool.query('INSERT INTO spaces (label) VALUES (?)', [label]);

    return new Response(JSON.stringify({ id: result.insertId, label }), { status: 201 });
  } catch (error) {
    console.error('Error creating space:', error);
    return new Response('Failed to create space', { status: 500 });
  }
}
