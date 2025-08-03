import { connectToDatabase } from '../../../../../../util/db'; // Adjust path if needed

export async function GET(req, { params }) {
  const { id } = await params; 

  try {
    const pool = await connectToDatabase();
    const [rows] = await pool.query(
      `SELECT 
         id, 
         name, 
         description, 
         space_id,  
         created_at, 
         updated_at, 
         image_path 
       FROM projects 
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404,
      });
    }

    return new Response(JSON.stringify(rows[0]), { status: 200 });
  } catch (error) {
    console.error('Error fetching project:', error);
    return new Response('Failed to fetch project', { status: 500 });
  }
}
