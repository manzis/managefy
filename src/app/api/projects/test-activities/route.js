import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';

export const dynamic = 'force-dynamic';

export const GET = async (req) => {
  try {
    const projectId = 28;
    const activities = await prisma.task_activity.findMany({
      where: {
        tasks: {
          project_id: projectId
        }
      },
      include: {
        users: { select: { name: true, avatar: true } },
        tasks: { select: { id: true, name: true } }
      },
      orderBy: { created_at: 'desc' }
    });
    
    console.log("Found activities:", activities.length);

    const formatted = activities.map((act) => ({
      id: act.id,
      taskId: act.tasks?.id,
      taskName: act.tasks?.name,
      message: act.activity_message,
      user: act.users?.name || 'System',
      avatar: act.users?.avatar || '/avatar/default-avatar.png',
      time: act.created_at,
      type: act.type
    }));

    return NextResponse.json(formatted, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};
