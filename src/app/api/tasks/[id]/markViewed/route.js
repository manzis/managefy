import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PATCH(request, { params }) {
  try {
    const { id } = await params; // Task ID
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id, 10);

    // Parse request body for flags to update
    const body = await request.json().catch(() => ({}));
    const updateData = {};
    
    if (body.has_viewed_assignment !== undefined) {
      updateData.has_viewed_assignment = body.has_viewed_assignment;
    }
    if (body.has_viewed_approval !== undefined) {
      updateData.has_viewed_approval = body.has_viewed_approval;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No update data provided' }, { status: 400 });
    }

    // Update the task_assignee record for this user and task
    const updatedRecord = await prisma.task_assignees.updateMany({
      where: {
        task_id: taskId,
        user_id: userId
      },
      data: updateData
    });

    if (updatedRecord.count === 0) {
      return NextResponse.json({ message: 'No assignment record found for this user/task' }, { status: 404 });
    }

    return NextResponse.json({ success: true, updated: updatedRecord.count }, { status: 200 });

  } catch (error) {
    console.error('Error updating view status:', error);
    return NextResponse.json({ error: 'Failed to update view status' }, { status: 500 });
  }
}
