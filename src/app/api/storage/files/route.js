import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;
    const isAdmin = session.user.role === 'admin';

    const formData = await req.formData();
    const files = formData.getAll('files');
    const folderId = formData.get('folder_id');
    const isSecure = isAdmin ? formData.get('is_secure') === 'true' : false;

    const savedFiles = [];

    for (const file of files) {
      if (typeof file === 'object') {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`; 
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'storage');
        
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, filename);
        fs.writeFileSync(filePath, buffer);
        const relativePath = `/uploads/storage/${filename}`;

        const newFile = await prisma.storage_files.create({
          data: {
            file_name: file.name,
            file_path: relativePath,
            file_type: file.type || 'application/octet-stream',
            file_size_bytes: buffer.length,
            is_secure: isSecure,
            folder_id: folderId ? parseInt(folderId, 10) : null,
            uploader_id: parseInt(session.user.id, 10),
            company_id: companyId,
          }
        });

        savedFiles.push(newFile);
      }
    }

    return NextResponse.json(savedFiles, { status: 200 });

  } catch (error) {
    console.error('Error uploading storage files:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || (session.user.role !== 'admin' && session.user.role !== 'employee')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;
    const isAdmin = session.user.role === 'admin';

    const { searchParams } = new URL(req.url);
    const folderId = searchParams.get('folder_id');

    let whereClause = { company_id: companyId };
    
    // If not admin, restrict to non-secure files only
    if (!isAdmin) {
      whereClause.is_secure = false;
    }

    if (folderId) {
      whereClause.folder_id = parseInt(folderId, 10);
    } else {
      whereClause.folder_id = null;
    }

    const files = await prisma.storage_files.findMany({
      where: whereClause,
      include: {
        users: { select: { name: true, avatar: true } }
      },
      orderBy: { uploaded_at: 'desc' }
    });

    return NextResponse.json(files);
  } catch (error) {
    console.error('Error fetching storage files:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
