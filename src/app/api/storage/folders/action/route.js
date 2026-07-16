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

    const { action, folderId, destinationFolderId } = await req.json();

    if (!action || !folderId || !['copy', 'cut'].includes(action)) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    if (folderId === destinationFolderId) {
      return NextResponse.json({ error: 'Cannot move folder into itself' }, { status: 400 });
    }

    const folder = await prisma.storage_folders.findUnique({
      where: { id: folderId }
    });

    if (!folder) {
      return NextResponse.json({ error: 'Source folder not found' }, { status: 404 });
    }

    const destId = destinationFolderId || null;

    if (action === 'cut') {
      const updatedFolder = await prisma.storage_folders.update({
        where: { id: folderId },
        data: { parent_id: destId }
      });
      return NextResponse.json(updatedFolder);
    } 
    
    if (action === 'copy') {
      // Basic copy: creates a new folder. 
      // Deep copying of files inside the folder can be implemented by fetching all nested files.
      // For now, we will just copy the folder structure and its direct files.
      
      const newFolder = await prisma.storage_folders.create({
        data: {
          name: `Copy of ${folder.name}`,
          is_secure: folder.is_secure,
          parent_id: destId,
          client_id: folder.client_id
        }
      });

      const files = await prisma.storage_files.findMany({ where: { folder_id: folderId }});
      
      for (const file of files) {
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

        await prisma.storage_files.create({
          data: {
            file_name: file.file_name,
            file_path: newRelativePath,
            file_type: file.file_type,
            file_size_bytes: file.file_size_bytes,
            is_secure: file.is_secure,
            folder_id: newFolder.id,
            uploader_id: file.uploader_id
          }
        });
      }

      return NextResponse.json(newFolder);
    }

  } catch (error) {
    console.error('Error in folder action:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
