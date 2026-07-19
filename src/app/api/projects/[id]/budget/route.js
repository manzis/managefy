import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '../../../../../lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectIdStr } = await params;
    const projectId = parseInt(projectIdStr, 10);

    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    // Role check: employees shouldn't see budgets
    if (session.user.role === 'employee') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch all task budgets for tasks in this project
    const taskBudgets = await prisma.task_budgets.findMany({
      where: {
        tasks: {
          project_id: projectId
        }
      }
    });

    // Fetch all task expenses for tasks in this project
    const taskExpenses = await prisma.task_expenses.findMany({
      where: {
        tasks: {
          project_id: projectId
        }
      }
    });

    // Fetch project budget settings
    const project = await prisma.projects.findUnique({
      where: { id: projectId },
      select: {
        budget_threshold: true,
        alert_on_exceed: true,
        alert_on_update: true
      }
    });

    // Calculate total project budget
    const totalAmount = taskBudgets.reduce((acc, curr) => acc + curr.amount, 0);
    const totalSpent = taskExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    return NextResponse.json({
      amount: totalAmount,
      spent: totalSpent,
      currency: 'USD',
      budget_threshold: project?.budget_threshold || 70,
      alert_on_exceed: project?.alert_on_exceed ?? true,
      alert_on_update: project?.alert_on_update ?? false,
    });
  } catch (error) {
    console.error('Error fetching project budget:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
