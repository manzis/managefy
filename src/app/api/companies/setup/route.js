import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.company_id) {
      return NextResponse.json({ error: 'User already has a company assigned' }, { status: 400 });
    }

    const body = await req.json();
    const { companyName, teamSize, plan, companyType } = body;

    if (!companyName) {
      return NextResponse.json({ error: 'Company Name is required' }, { status: 400 });
    }

    // Create Company
    const company = await prisma.companies.create({
      data: {
        name: companyName,
        team_size: teamSize || null,
        plan: plan || null,
        type: companyType || null,
      },
    });

    // Link Company to the Admin User
    await prisma.users.update({
      where: { id: session.user.id },
      data: {
        company_id: company.id,
      },
    });

    return NextResponse.json({ message: 'Company setup successful', companyId: company.id }, { status: 201 });
  } catch (error) {
    console.error('Company setup error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}
