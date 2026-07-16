import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const files = await prisma.task_files.findMany({
      where: {
        OR: [
          { projects: { company_id: companyId } },
          { tasks: { projects: { company_id: companyId } } }
        ]
      },
      include: {
        users: { select: { name: true, avatar: true } },
        tasks: { select: { name: true, id: true } },
        projects: { select: { name: true, id: true } }
      },
      orderBy: { uploaded_at: 'desc' }
    });

    const formatted = files.map((f) => {
      const ext = f.file_name?.split('.').pop()?.toLowerCase() || 'file';
      return {
        id: f.id,
        name: f.file_name,
        uploader: f.users?.name || 'Unknown',
        avatar: f.users?.avatar || '/avatar/default-avatar.png',
        sizeBytes: f.file_size_bytes || 0,
        time: f.uploaded_at,
        icon: ['pdf', 'jpg', 'png', 'xls', 'doc', 'csv'].includes(ext) ? ext : 'file',
        url: f.file_path,
        taskName: f.tasks?.name || null,
        projectName: f.projects?.name || null,
        type: f.projects ? 'Project File' : (f.tasks ? 'Task File' : 'System File')
      };
    });

    return NextResponse.json(formatted, { status: 200 });

  } catch (error) {
    console.error('Error fetching system files:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
