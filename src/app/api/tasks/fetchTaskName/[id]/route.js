    import { connectToDatabase } from '../../../../../../util/db'; // Adjust path if needed

    import { getServerSession } from "next-auth";
    import { authOptions } from "../../../auth/[...nextauth]/route";

    export async function GET(req, { params }) {
    // Await the params before using them
    const { id } = await params;  // <-- Awaiting params here

    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || !session.user.id) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        const pool =  connectToDatabase();

        // Check if assigned if not admin
        const [assignees] = await pool.query(
          `SELECT user_id FROM task_assignees WHERE task_id = ?`,
          [id]
        );

        if (session.user.role !== 'admin') {
          const isAssigned = assignees.some(row => row.user_id == session.user.id);
          if (!isAssigned) {
            return new Response(JSON.stringify({ error: 'Unauthorized. You are not assigned to this task.' }), {
              status: 403,
              headers: { 'Content-Type': 'application/json' }
            });
          }
        }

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
        return new Response(JSON.stringify({ error: 'Failed to fetch task' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    }
