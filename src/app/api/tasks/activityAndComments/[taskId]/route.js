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
         u.name AS user,
         u.avatar AS image_path  -- or u.image_path depending on your schema
       FROM task_comments tc
       JOIN users u ON tc.user_id = u.id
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
      })),
      ...activities.map((a) => ({
        type: 'update',
        created_at: new Date(a.created_at), // keep as Date for sorting
        message: a.message,
        activity_type: a.activity_type,
      })),
    ].sort((a, b) => b.created_at - a.created_at); // sort by Date object
    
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

