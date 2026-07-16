import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import fs from 'fs';
import path from 'path';

export const GET = async (req, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const projectId = parseInt(id, 10);
    
    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    // Fetch files attached directly to the project, or to any task in the project
    const files = await prisma.task_files.findMany({
      where: {
        OR: [
          { project_id: projectId },
          { tasks: { project_id: projectId } }
        ]
      },
      include: {
        users: {
          select: { name: true, avatar: true }
        }
      },
      orderBy: { uploaded_at: 'desc' }
    });

    const formatted = files.map((f) => {
      // Determine file extension for icon
      const ext = f.file_name?.split('.').pop()?.toLowerCase() || 'file';
      
      return {
        id: f.id,
        name: f.file_name,
        uploader: f.users?.name || 'Unknown',
        avatar: f.users?.avatar || '/avatar/default-avatar.png',
        sizeBytes: f.file_size_bytes || 0,
        time: f.uploaded_at,
        icon: ['pdf', 'jpg', 'png', 'xls', 'doc', 'csv'].includes(ext) ? ext : 'file',
        downloadable: true,
        url: f.file_path,
        type: f.project_id ? 'Project File' : 'Task File'
      };
    });

    return NextResponse.json(formatted, { status: 200 });

  } catch (error) {
    console.error('Error fetching project files:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

export const POST = async (req, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const projectId = parseInt(id, 10);
    
    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const formData = await req.formData();
    const files = formData.getAll('files');
    const savedFiles = [];

    for (const file of files) {
      if (typeof file === 'object') {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}-${file.name}`; // avoid naming conflicts
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, buffer);
        const relativePath = `/uploads/${filename}`;
        const fileSizeBytes = buffer.length;

        const newFile = await prisma.task_files.create({
          data: {
            project_id: projectId,
            file_type: 'generic',
            file_name: file.name,
            file_path: relativePath,
            file_size_bytes: fileSizeBytes,
            uploader_id: parseInt(session.user.id, 10),
          },
          include: {
            users: { select: { name: true, avatar: true } }
          }
        });

        savedFiles.push(newFile);
      }
    }

    return NextResponse.json(savedFiles, { status: 201 });
  } catch (error) {
    console.error('Error uploading files to project:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};

export const DELETE = async (req, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const projectId = parseInt(id, 10);
    
    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const { fileId } = await req.json();
    if (!fileId) {
      return NextResponse.json({ error: 'Missing file ID' }, { status: 400 });
    }

    // Verify the file belongs to the project or its tasks
    const fileRecord = await prisma.task_files.findFirst({
      where: {
        id: fileId,
        OR: [
          { project_id: projectId },
          { tasks: { project_id: projectId } }
        ]
      }
    });

    if (!fileRecord) {
      return NextResponse.json({ error: 'File not found or access denied' }, { status: 404 });
    }

    // Attempt to delete physical file if path exists
    if (fileRecord.file_path) {
      try {
        const fullPath = path.join(process.cwd(), 'public', fileRecord.file_path);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (fsError) {
        console.error('Failed to delete physical file:', fsError);
        // Continue to delete from DB even if physical file deletion fails
      }
    }

    await prisma.task_files.delete({
      where: { id: fileId }
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
};
