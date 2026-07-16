import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '../../../../lib/prisma';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !session.user.company_id) {
      return NextResponse.json({ error: 'Unauthorized or no company associated' }, { status: 401 });
    }

    const company = await prisma.companies.findUnique({
      where: { id: session.user.company_id },
      select: {
        name: true,
        team_size: true,
        plan: true,
        type: true,
      }
    });

    if (!company) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    return NextResponse.json(company, { status: 200 });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    return NextResponse.json({ error: 'Failed to fetch company profile' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !session.user.company_id) {
      return NextResponse.json({ error: 'Unauthorized or no company associated' }, { status: 401 });
    }

    const body = await req.json();
    const { name, team_size, plan, type } = body;

    const updatedCompany = await prisma.companies.update({
      where: { id: session.user.company_id },
      data: {
        name,
        team_size,
        plan,
        type,
      },
    });

    return NextResponse.json(updatedCompany, { status: 200 });
  } catch (error) {
    console.error('Error updating company profile:', error);
    return NextResponse.json({ error: 'Failed to update company profile' }, { status: 500 });
  }
}
