import { connectToDatabase } from '../../../../../../util/db'; // Adjust path as needed

import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

// DELETE user by ID
export async function DELETE(req, { params }) {
  const { id } = await params;

  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
    }

    const pool = await connectToDatabase();
    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return new Response(JSON.stringify({ message: 'User not found' }), { status: 404 });
    }

    return new Response(JSON.stringify({ message: 'User deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error deleting user:', error);
    return new Response(JSON.stringify({ message: 'Failed to delete user' }), { status: 500 });
  }
}
