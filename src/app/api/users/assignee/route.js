// app/api/users/assignee/route.js
import { connectToDatabase } from '../../../../../util/db'; // Adjust path if needed

export async function GET(req) {
  try {
    const db = await connectToDatabase();

    const [rows] = await db.query(
      `SELECT id, avatar, name, email, department, job_title, isOnline, updated_at, address, phone_number 
       FROM users 
       WHERE role = ?`,
      ['employee']
    );

    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error('Error fetching assignees:', error);
    return new Response(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
  }
}
