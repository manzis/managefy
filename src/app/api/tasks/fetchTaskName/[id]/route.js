    import { connectToDatabase } from '../../../../../../util/db'; // Adjust path if needed

    export async function GET(req, { params }) {
    // Await the params before using them
    const { id } = params;  // <-- Awaiting params here

    try {
        const pool =  connectToDatabase();

        const [rows] =   await pool.query(
        `SELECT 
            id, 
            name AS title, 
            description, 
            project_id, 
            status, 
            priority, 
            start_date, 
            end_date,
            created_at, 
            updated_at 
        FROM tasks 
        WHERE id = ?`,
        [id]
        );

        if (rows.length === 0) {
        return new Response(JSON.stringify({ error: 'Task not found' }), {
            status: 404,
        });
        }

        return new Response(JSON.stringify(rows[0]), { status: 200 });
    } catch (error) {
        console.error('Error fetching task:', error);
        return new Response('Failed to fetch task', { status: 500 });
    }
    }
