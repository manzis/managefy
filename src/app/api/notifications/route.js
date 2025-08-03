// route.js
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectToDatabase } from "../../../../util/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const pool = await connectToDatabase();

    const [rows] = await pool.query(
      `SELECT 
        n.id,
        nr.user_id,
        nr.is_read,
        n.task_id,
        n.type,
        n.content,
        n.created_at,
        t.id AS task_id,
        t.name AS task_title,
        t.status,
        t.approval,
        t.project_id,
        s.label AS space_name
      FROM notification_recipients nr
      JOIN notifications n ON nr.notification_id = n.id
      LEFT JOIN tasks t ON n.task_id = t.id
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN spaces s ON p.space_id = s.id
      WHERE nr.user_id = ?
      ORDER BY n.created_at DESC
      LIMIT 50`,
      [session.user.id]
    );

    const notifications = rows.map((row) => ({
      id: row.id,
      type: row.type,
      task_id: row.task_id,
      is_read: !!row.is_read,
      content: typeof row.content === 'string' ? JSON.parse(row.content) : row.content,
      created_at: row.created_at,
      task: row.task_id
        ? {
            id: row.task_id,
            title: row.task_title,
            status: row.status,
            approval: row.approval,
            project_id: row.project_id,
            space_name: row.space_name,
          }
        : null,
    }));

    return new Response(JSON.stringify(notifications), { status: 200 });
  } catch (err) {
    console.error('Error fetching notifications:', err);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
