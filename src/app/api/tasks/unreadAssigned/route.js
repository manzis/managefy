import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id, 10);

    // Count tasks where the user is an assignee and has_viewed_assignment is false
    const unreadCount = await prisma.task_assignees.count({
      where: {
        user_id: userId,
        has_viewed_assignment: false
      }
    });

    return NextResponse.json({ count: unreadCount }, { status: 200 });

  } catch (error) {
    console.error('Error fetching unread assigned count:', error);
    return NextResponse.json({ error: 'Failed to fetch unread count' }, { status: 500 });
  }
}
