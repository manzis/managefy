import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '../../../../../lib/prisma';
import { sendMail } from '../../../../../lib/mail';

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

    const expenses = await prisma.task_expenses.findMany({
      where: { task_id: taskId },
      orderBy: { created_at: 'desc' },
      include: {
        users: { select: { name: true, avatar: true } }
      }
    });

    const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);

    return NextResponse.json({ expenses, total });
  } catch (error) {
    console.error('Error fetching task expenses:', error);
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

    const entry = await prisma.task_expenses.create({
      data: {
        task_id: taskId,
        amount,
        reason: reason || 'Expense logged',
        created_by: session.user.id
      }
    });

    // Check budget thresholds for the parent project
    const task = await prisma.tasks.findUnique({
      where: { id: taskId },
      include: {
        projects: true
      }
    });

    if (task && task.projects) {
      const project = task.projects;
      
      // Calculate total allocated and total spent for the project
      const allBudgets = await prisma.task_budgets.findMany({
        where: { tasks: { project_id: project.id } }
      });
      const allExpenses = await prisma.task_expenses.findMany({
        where: { tasks: { project_id: project.id } }
      });

      const totalAmount = allBudgets.reduce((acc, curr) => acc + curr.amount, 0);
      const totalSpent = allExpenses.reduce((acc, curr) => acc + curr.amount, 0);

      const percentUsed = totalAmount > 0 ? (totalSpent / totalAmount) * 100 : 0;

      if (project.alert_on_exceed && percentUsed > project.budget_threshold) {
        // Find project admins or just use session user for now, or client email
        // Usually, we would send this to the project managers/company admins
        const companyAdmins = await prisma.users.findMany({
          where: { company_id: project.company_id, role: 'admin' }
        });

        for (const admin of companyAdmins) {
          await sendMail({
            to: admin.email,
            subject: `⚠️ Budget Warning: ${project.name}`,
            text: `The project "${project.name}" has exceeded its ${project.budget_threshold}% budget threshold.\n\nTotal Budget: $${totalAmount}\nTotal Spent: $${totalSpent} (${percentUsed.toFixed(1)}% used)\nRecent Expense: $${amount} - ${reason}\n\nPlease review your project allocations.`,
            html: `<p>The project <strong>"${project.name}"</strong> has exceeded its ${project.budget_threshold}% budget threshold.</p>
                   <ul>
                    <li><strong>Total Budget:</strong> $${totalAmount}</li>
                    <li><strong>Total Spent:</strong> $${totalSpent} (${percentUsed.toFixed(1)}% used)</li>
                    <li><strong>Recent Expense:</strong> $${amount} - ${reason}</li>
                   </ul>
                   <p>Please review your project allocations in the dashboard.</p>`
          });
        }
      }
    }

    return NextResponse.json(entry);
  } catch (error) {
    console.error('Error adding task expense:', error);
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

    await prisma.task_expenses.delete({
      where: { id: logId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task expense:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
