import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const { id } = await params;
    const data = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    const existingClient = await prisma.clients.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingClient || existingClient.company_id !== companyId) {
      return NextResponse.json({ error: 'Client not found or unauthorized' }, { status: 404 });
    }

    const updatedClient = await prisma.clients.update({
      where: { id: parseInt(id) },
      data: {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        company: data.company || null,
        address: data.address || null,
        note: data.note || null
      }
    });

    return NextResponse.json(updatedClient, { status: 200 });
  } catch (error) {
    console.error('Error updating client:', error);
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'A client with this email already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update client' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    const existingClient = await prisma.clients.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingClient || existingClient.company_id !== companyId) {
      return NextResponse.json({ error: 'Client not found or unauthorized' }, { status: 404 });
    }

    await prisma.clients.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json({ message: 'Client deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting client:', error);
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Failed to delete client' }, { status: 500 });
  }
}
