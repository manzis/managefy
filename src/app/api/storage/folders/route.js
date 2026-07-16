import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const { searchParams } = new URL(req.url);
    const parentId = searchParams.get('parent_id');

    let whereClause = { company_id: companyId };
    if (parentId) {
      whereClause.parent_id = parseInt(parentId);
    } else {
      whereClause.parent_id = null; // Get root folders
    }

    const folders = await prisma.storage_folders.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { files: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(folders);
  } catch (error) {
    console.error('Error fetching folders:', error);
    return NextResponse.json({ error: 'Failed to fetch folders' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const data = await req.json();
    const { name, parent_id, is_secure, client_id } = data;

    if (!name) {
      return NextResponse.json({ error: 'Folder name is required' }, { status: 400 });
    }

    const folder = await prisma.storage_folders.create({
      data: {
        name,
        parent_id: parent_id ? parseInt(parent_id) : null,
        is_secure: is_secure || false,
        client_id: client_id ? parseInt(client_id) : null,
        company_id: companyId
      }
    });

    return NextResponse.json(folder);
  } catch (error) {
    console.error('Error creating folder:', error);
    return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 });
  }
}
