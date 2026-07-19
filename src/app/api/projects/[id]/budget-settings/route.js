import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '../../../../../lib/prisma';

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id: projectIdStr } = await params;
    const projectId = parseInt(projectIdStr, 10);

    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const { budget_threshold, alert_on_exceed, alert_on_update } = await req.json();

    const updatedProject = await prisma.projects.update({
      where: { id: projectId },
      data: {
        budget_threshold: parseInt(budget_threshold, 10) || 70,
        alert_on_exceed: !!alert_on_exceed,
        alert_on_update: !!alert_on_update,
      }
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error('Error updating project budget settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
