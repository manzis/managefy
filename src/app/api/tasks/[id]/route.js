import { connectToDatabase } from '../../../../../util/db';

import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req, { params }) {
    const { id } = await params;

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const pool = connectToDatabase();

    // 1. Fetch core task details
    const [taskRows] = await pool.query(
      `SELECT 
         id,
         name AS title,
         description,
         status,
         priority,
         start_date,
         end_date,
         project_id,
         created_at,
         updated_at,
         approval
       FROM tasks
       WHERE id = ?`,
      [id]
    );

    if (taskRows.length === 0) {
      return new Response(JSON.stringify({ error: 'Task not found' }), {
        status: 404,
      });
    }

    const task = taskRows[0];

    // 2. Fetch related task files
    const [fileRows] = await pool.query(
      `SELECT 
         id, 
         task_id, 
         file_type, 
         file_name, 
         file_path, 
         uploaded_at 
       FROM task_files 
       WHERE task_id = ?`,
      [id]
    );

    // 3. Fetch related task links
    const [linkRows] = await pool.query(
      `SELECT 
         id, 
         task_id, 
         link, 
         type, 
         added_at 
       FROM task_links 
       WHERE task_id = ?`,
      [id]
    );

    // 4. Fetch related task assignees
    const [assigneeRows] = await pool.query(
      `SELECT 
         id, 
         task_id, 
         user_id,
         has_viewed_assignment,
         has_viewed_approval
       FROM task_assignees 
       WHERE task_id = ?`,
      [id]
    );

    if (session.user.role !== 'admin') {
      const isAssigned = assigneeRows.some(row => row.user_id == session.user.id);
      if (!isAssigned) {
        return new Response(JSON.stringify({ error: 'Unauthorized. You are not assigned to this task.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Final combined response
    const taskWithRelations = {
      ...task,
      files: fileRows,
      links: linkRows,
      assignees: assigneeRows,
    };

    return new Response(JSON.stringify(taskWithRelations), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error fetching task details:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch task details' }),
      { status: 500 }
    );
  }
}
