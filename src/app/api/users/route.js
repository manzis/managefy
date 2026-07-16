import { connectToDatabase } from '../../../../util/db'; // Adjust path as needed
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

// GET all users
export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const companyId = session.user.company_id || null;
    const pool = await connectToDatabase();

    let query = `
      SELECT id, identity_card_no, email, avatar AS profile_path, name, job_title, department, created_at, address, phone_number 
      FROM users 
      WHERE company_id = ? AND role != 'admin'
      ORDER BY created_at DESC
    `;
    let queryParams = [companyId];

    if (companyId === null) {
      query = `
        SELECT id, identity_card_no, email, avatar AS profile_path, name, job_title, department, created_at, address, phone_number 
        FROM users 
        WHERE company_id IS NULL AND role != 'admin'
        ORDER BY created_at DESC
      `;
      queryParams = [];
    }

    const [rows] = await pool.query(query, queryParams);
    
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return new Response('Failed to fetch users', { status: 500 });
  }
}
