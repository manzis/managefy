import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, description, department_id } = body;

    const existing = await prisma.positions.findFirst({
      where: { id: parseInt(id), company_id: session.user.company_id }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Position not found' }, { status: 404 });
    }

    const updated = await prisma.positions.update({
      where: { id: parseInt(id) },
      data: { 
        name, 
        description, 
        department_id: department_id ? parseInt(department_id) : null,
        updated_at: new Date() 
      },
      include: {
        departments: { select: { name: true } }
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating position:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.positions.findFirst({
      where: { id: parseInt(id), company_id: session.user.company_id }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Position not found' }, { status: 404 });
    }

    await prisma.positions.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    console.error('Error deleting position:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
