import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function PATCH(req, { params }) {
  const { id: notificationId } = params;

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = session.user.id;
    const pool = await connectToDatabase();

    // Only update recipient record for the current user and this notification
    await pool.query(
      `UPDATE notification_recipients 
       SET is_read = TRUE 
       WHERE notification_id = ? AND user_id = ?`,
      [notificationId, userId]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating notification recipient:', error);
    return new Response('Failed to update notification', { status: 500 });
  }
}
