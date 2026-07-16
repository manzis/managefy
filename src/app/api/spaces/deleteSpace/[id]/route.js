import { connectToDatabase } from '../../../../../../util/db'; // Update path if needed

import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';

export async function DELETE(req, { params }) {
  const { id } = await params; 

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const pool = await connectToDatabase();
    
    let password;
    try {
      const body = await req.json();
      password = body.password;
    } catch(e) {
      return new Response(JSON.stringify({ error: 'Password required' }), { status: 400 });
    }

    if (!password) {
      return new Response(JSON.stringify({ error: 'Password is required to delete space' }), { status: 400 });
    }

    // Verify password
    const [userRows] = await pool.query('SELECT password FROM users WHERE id = ?', [session.user.id]);
    if (userRows.length === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }
    
    const isValid = await bcrypt.compare(password, userRows[0].password);
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid password. Deletion cancelled.' }), { status: 401 });
    }

    // Optional: Check if space exists
    const [rows] = await pool.query(`SELECT id FROM spaces WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Space not found' }), { status: 404 });
    }

    // Delete the space
    await pool.query(`DELETE FROM spaces WHERE id = ?`, [id]);

    return new Response(JSON.stringify({ message: 'Space deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error deleting space:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete space' }), { status: 500 });
  }
}
