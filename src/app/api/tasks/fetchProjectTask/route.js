import { NextResponse } from "next/server";
import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return new Response(JSON.stringify({ error: 'Missing projectId' }), { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const pool = await connectToDatabase();

    let query = `
      SELECT 
        t.id,
        t.name,
        t.status,
        t.priority,
        DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
        DATE_FORMAT(t.end_date, '%Y-%m-%d') AS end_date,
        COALESCE(f.file_count, 0) AS attachments,
        COALESCE(l.link_count, 0) AS links,
        t.project_id
      FROM tasks t
      LEFT JOIN (
        SELECT task_id, COUNT(*) AS file_count
        FROM task_files
        GROUP BY task_id
      ) f ON t.id = f.task_id
      LEFT JOIN (
        SELECT task_id, COUNT(*) AS link_count
        FROM task_links
        GROUP BY task_id
      ) l ON t.id = l.task_id
    `;
    let queryParams = [projectId];

    if (session.user.role !== 'admin') {
      query += `
        JOIN task_assignees ta ON t.id = ta.task_id
        WHERE t.project_id = ? AND ta.user_id = ?
      `;
      queryParams.push(session.user.id);
    } else {
      query += ` WHERE t.project_id = ?`;
    }

    const [rows] = await pool.query(query, queryParams);

    // Add totalAttachments = attachments + links to each task
    const tasksWithTotals = rows.map(task => ({
      ...task,
      totalAttachments: task.attachments + task.links
    }));

    return new Response(JSON.stringify(tasksWithTotals), { status: 200 });

  } catch (error) {
    console.error('Error fetching tasks:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch tasks' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
