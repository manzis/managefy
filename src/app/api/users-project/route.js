import { connectToDatabase } from '../../../../util/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('project_id');


  if (!projectId) {
    return new Response('Missing project_id parameter', { status: 400 });
  }

  try {
    const pool = await connectToDatabase();
    const [rows] = await pool.query(
      `
      SELECT DISTINCT
        u.id, u.identity_card_no, u.email, u.avatar AS profile_path,
        u.name, u.job_title, u.department, u.created_at, u.address, u.phone_number
      FROM users u
      JOIN task_assignees ta ON ta.user_id = u.id
      JOIN tasks t ON t.id = ta.task_id
      WHERE t.project_id = ?
      ORDER BY u.created_at DESC
      `,
      [projectId]
    );

    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error fetching users for project:', err);
    return new Response('Failed to fetch users', { status: 500 });
  }
}
