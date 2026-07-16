import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: 'Missing password' }, { status: 400 });
    }

    // Get current user from db to get hashed password
    const user = await prisma.users.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    // Handle cascading delete based on role
    if (user.role === 'admin') {
      if (user.company_id) {
        // Manually delete all users associated with this company to enforce cascade
        await prisma.users.deleteMany({
          where: { company_id: user.company_id }
        });
        
        // Deleting the company will cascade delete all other entities (projects, spaces, etc.)
        await prisma.companies.delete({
          where: { id: user.company_id }
        });
      } else {
        // Fallback if admin has no company for some reason
        await prisma.users.delete({
          where: { id: user.id }
        });
      }
    } else {
      // Employee account deletion
      await prisma.users.delete({
        where: { id: user.id }
      });
    }

    return NextResponse.json({ success: true, message: 'Account deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
