import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export const GET = async (req, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id ? parseInt(session.user.company_id, 10) : null;

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const projectId = parseInt(id, 10);
    
    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    // Verify project belongs to company
    const project = await prisma.projects.findUnique({
      where: { id: projectId },
      select: { company_id: true }
    });

    if (!project || project.company_id !== companyId) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }

    // Fetch activities for all tasks associated with the project
    const activities = await prisma.task_activity.findMany({
      where: {
        tasks: {
          project_id: projectId
        }
      },
      include: {
        users: {
          select: { name: true, avatar: true }
        },
        tasks: {
          select: { id: true, name: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const formatted = activities.map((act) => ({
      id: act.id,
      taskId: act.tasks.id,
      taskName: act.tasks.name,
      message: act.activity_message,
      user: act.users?.name || 'System',
      avatar: act.users?.avatar || '/avatar/default-avatar.png',
      time: act.created_at,
      type: act.type
    }));

    return NextResponse.json(formatted, { status: 200 });
  } catch (error) {
    console.error('Error fetching project activities:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};
