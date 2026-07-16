import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, fileId, destinationFolderId } = await req.json();

    if (!action || !fileId || !['copy', 'cut'].includes(action)) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const file = await prisma.storage_files.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      return NextResponse.json({ error: 'Source file not found' }, { status: 404 });
    }

    const destId = destinationFolderId || null;

    if (action === 'cut') {
      // Just update the folder_id
      const updatedFile = await prisma.storage_files.update({
        where: { id: fileId },
        data: { folder_id: destId }
      });
      return NextResponse.json(updatedFile);
    } 
    
    if (action === 'copy') {
      // Duplicate file on disk to prevent shared reference issues if one gets deleted
      const originalPath = path.join(process.cwd(), 'public', file.file_path);
      let newRelativePath = file.file_path;

      if (fs.existsSync(originalPath)) {
        const ext = path.extname(file.file_path);
        const base = path.basename(file.file_path, ext);
        const newFilename = `${Date.now()}-${base}-copy${ext}`;
        const newFullPath = path.join(process.cwd(), 'public', 'uploads', 'storage', newFilename);
        
        fs.copyFileSync(originalPath, newFullPath);
        newRelativePath = `/uploads/storage/${newFilename}`;
      }

      // Create new DB record
      const newFile = await prisma.storage_files.create({
        data: {
          file_name: `Copy of ${file.file_name}`,
          file_path: newRelativePath,
          file_type: file.file_type,
          file_size_bytes: file.file_size_bytes,
          is_secure: file.is_secure,
          folder_id: destId,
          uploader_id: parseInt(session.user.id, 10)
        }
      });
      return NextResponse.json(newFile);
    }

  } catch (error) {
    console.error('Error in file action:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
