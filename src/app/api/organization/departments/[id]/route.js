import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, description } = body;

    // Verify ownership
    const existing = await prisma.departments.findFirst({
      where: { id: parseInt(id), company_id: session.user.company_id }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    const updated = await prisma.departments.update({
      where: { id: parseInt(id) },
      data: { name, description, updated_at: new Date() }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating department:', error);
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
    
    let password;
    try {
      const body = await req.json();
      password = body.password;
    } catch (e) {
      return NextResponse.json({ error: 'Password required' }, { status: 400 });
    }

    if (!password) {
      return NextResponse.json({ error: 'Password is required to delete department' }, { status: 400 });
    }

    // Verify password
    const user = await prisma.users.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json({ error: 'Invalid password. Deletion cancelled.' }, { status: 401 });
    }

    // Verify ownership
    const existing = await prisma.departments.findFirst({
      where: { id: parseInt(id), company_id: session.user.company_id }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    await prisma.departments.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    console.error('Error deleting department:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
