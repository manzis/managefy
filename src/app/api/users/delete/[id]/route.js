import { connectToDatabase } from '../../../../../../util/db'; // Adjust path as needed

// DELETE user by ID
export async function DELETE(req, { params }) {
  const { id } = params;

  try {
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
