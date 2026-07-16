import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../../util/db';

export async function PATCH(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const notificationId = parseInt(id, 10);
    const userId = parseInt(session.user.id, 10);

    const pool = await connectToDatabase();
    
    // Update the recipient record for this user and notification
    await pool.query(
      'UPDATE notification_recipients SET is_read = true WHERE notification_id = ? AND user_id = ?',
      [notificationId, userId]
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error updating notification recipient:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
