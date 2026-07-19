import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import fs from 'fs';
import path from 'path';

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const folderId = parseInt(id, 10);

    if (isNaN(folderId)) {
      return NextResponse.json({ error: 'Invalid folder ID' }, { status: 400 });
    }

    // First fetch all files within this folder to delete them from disk
    const files = await prisma.storage_files.findMany({
      where: { folder_id: folderId }
    });

    // We also need to consider nested folders in the future, 
    // but right now it seems we only have 1 level of nesting or we'd need a recursive fetch.
    // For now, delete direct files from disk.
    for (const file of files) {
      if (file.file_path) {
        const fullPath = path.join(process.cwd(), 'public', file.file_path);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
    }

    // Prisma's Cascade delete will remove the storage_files DB records automatically
    await prisma.storage_folders.delete({
      where: { id: folderId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting folder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const folderId = parseInt(id, 10);

    if (isNaN(folderId)) {
      return NextResponse.json({ error: 'Invalid folder ID' }, { status: 400 });
    }

    const { newName, is_secure } = await req.json();

    const dataToUpdate = {};
    if (newName !== undefined) dataToUpdate.name = newName;
    if (is_secure !== undefined) dataToUpdate.is_secure = is_secure;

    if (Object.keys(dataToUpdate).length === 0) {
      return NextResponse.json({ error: 'No data provided to update' }, { status: 400 });
    }

    const updatedFolder = await prisma.storage_folders.update({
      where: { id: folderId },
      data: dataToUpdate
    });

    return NextResponse.json(updatedFolder);
  } catch (error) {
    console.error('Error renaming folder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
