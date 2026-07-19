import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '../../../../../lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role === 'employee') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id: taskIdStr } = await params;
    const taskId = parseInt(taskIdStr, 10);

    if (isNaN(taskId)) {
      return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
    }

    const ledgers = await prisma.task_budgets.findMany({
      where: { task_id: taskId },
      orderBy: { created_at: 'desc' },
      include: {
        users: { select: { name: true, avatar: true } }
      }
    });

    const total = ledgers.reduce((acc, curr) => acc + curr.amount, 0);

    return NextResponse.json({ ledgers, total });
  } catch (error) {
    console.error('Error fetching task budgets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id: taskIdStr } = await params;
    const taskId = parseInt(taskIdStr, 10);

    if (isNaN(taskId)) {
      return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
    }

    const { amount, reason } = await req.json();

    if (typeof amount !== 'number') {
      return NextResponse.json({ error: 'Amount must be a number' }, { status: 400 });
    }

    const entry = await prisma.task_budgets.create({
      data: {
        task_id: taskId,
        amount,
        reason,
        created_by: session.user.id
      }
    });

    return NextResponse.json(entry);
  } catch (error) {
    console.error('Error adding task budget:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { logId } = await req.json();

    if (!logId) {
      return NextResponse.json({ error: 'Missing log ID' }, { status: 400 });
    }

    await prisma.task_budgets.delete({
      where: { id: logId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task budget:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
