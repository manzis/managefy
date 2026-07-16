import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companyId = session.user.company_id;
    if (!companyId) {
      return NextResponse.json({ error: 'Company ID required' }, { status: 400 });
    }

    const positions = await prisma.positions.findMany({
      where: { company_id: companyId },
      include: {
        departments: { select: { name: true } },
        _count: {
          select: { users: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    return NextResponse.json(positions);
  } catch (error) {
    console.error('Error fetching positions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companyId = session.user.company_id;
    const body = await req.json();
    const { name, description, department_id } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const newPos = await prisma.positions.create({
      data: {
        name,
        description,
        department_id: department_id ? parseInt(department_id) : null,
        company_id: companyId
      },
      include: {
        departments: { select: { name: true } }
      }
    });

    return NextResponse.json(newPos, { status: 201 });
  } catch (error) {
    console.error('Error creating position:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
