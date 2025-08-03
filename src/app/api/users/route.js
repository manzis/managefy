import { connectToDatabase } from '../../../../util/db'; // Adjust path as needed

// GET all users
export async function GET(req) {
  try {
    const pool = await connectToDatabase();
    const [rows] = await pool.query(
      `SELECT id, identity_card_no, email, avatar AS profile_path, name, job_title, department, created_at, address, phone_number 
       FROM users 
       ORDER BY created_at DESC`
    );
    
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return new Response('Failed to fetch users', { status: 500 });
  }
}
