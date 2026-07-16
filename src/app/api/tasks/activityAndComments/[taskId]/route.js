// /api/tasks/activityAndComments/[taskId]/route.js
import { connectToDatabase } from '../../../../../../util/db';

export async function GET(req, { params }) {
  const { taskId } = await params;
  console.log('Received taskId:', taskId);

  try {
    const pool = connectToDatabase();

    const [comments] = await pool.query(
      `SELECT 
         tc.id, 
         tc.message, 
         tc.created_at, 
         tc.user_id, 
         tc.attachment_url,
         tc.attachment_name,
         tc.attachment_size,
         tc.attachment_type,
         u.name AS user,
         u.avatar AS image_path,
         u.role,
         p.name AS position,
         c.name AS company_name
       FROM task_comments tc
       JOIN users u ON tc.user_id = u.id
       LEFT JOIN positions p ON u.position_id = p.id
       LEFT JOIN companies c ON u.company_id = c.id
       WHERE tc.task_id = ?
       ORDER BY tc.created_at DESC`,
      [taskId]
    );
    

    const [activities] = await pool.query(
      `SELECT ta.id, ta.activity_message AS message, ta.type AS activity_type,ta.created_at
       FROM task_activity ta
       WHERE ta.task_id = ?
       ORDER BY ta.created_at DESC`,
      [taskId]
    );
    const allData = [
      ...comments.map((c) => ({
        type: 'comment',
        user: c.user,
        id: c.id, 
        userId: c.user_id,
        image_path: c.image_path,
        created_at: new Date(c.created_at), // keep as Date for sorting
        message: c.message,
        attachment_url: c.attachment_url,
        attachment_name: c.attachment_name,
        attachment_size: c.attachment_size,
        attachment_type: c.attachment_type,
        role: c.role,
        position: c.position,
        company_name: c.company_name,
      })),
      ...activities.map((a) => ({
        type: 'update',
        created_at: new Date(a.created_at), // keep as Date for sorting
        message: a.message,
        activity_type: a.activity_type,
      })),
    ].sort((a, b) => a.created_at - b.created_at); // sort ascending: oldest at top, newest at bottom
    
    // After sorting, convert time to string for display if needed
    const formatted = allData.map((item) => ({
      ...item,
      time: item.created_at.toLocaleString(),
    }));
    
    return new Response(JSON.stringify(formatted), { status: 200 });
    
  } catch (err) {
    console.error('Error fetching activity and comments:', err);
    return new Response('Failed to fetch data', { status: 500 });
  }
}

