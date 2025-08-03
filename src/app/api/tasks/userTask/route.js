// /app/api/tasks/userTask/route.js

import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const userId = session.user.id;
    const pool = await connectToDatabase();

    const [rows] = await pool.query(
      `SELECT
         t.id,
         t.name,
         t.status,
         ta.assigned_on AS assignedDate,
         t.project_id,
         s.label AS spaceName
       FROM task_assignees ta
       JOIN tasks t ON ta.task_id = t.id
       JOIN projects p ON t.project_id = p.id
       JOIN spaces s ON p.space_id = s.id
       WHERE ta.user_id = ?
       ORDER BY ta.assigned_on DESC`,
      [userId]
    );

    const tasks = rows.map(row => ({
      ...row,
      assignedDate: row.assignedDate instanceof Date
        ? row.assignedDate.toISOString()
        : row.assignedDate,
    }));

    return new Response(JSON.stringify(tasks), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error in GET /api/tasks/userTask:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
