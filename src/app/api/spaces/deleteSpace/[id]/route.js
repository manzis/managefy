import { connectToDatabase } from '../../../../../../util/db'; // Update path if needed

export async function DELETE(req, { params }) {
  const { id } = await params; 

  try {
    const pool = await connectToDatabase();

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
