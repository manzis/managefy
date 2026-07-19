import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../../../../util/db'; // Adjust based on exact db path. Actually we'll use Prisma or raw SQL.
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.company_id) {
      return NextResponse.json({ error: 'Unauthorized or missing company context' }, { status: 401 });
    }

    const company_id = session.user.company_id;
    const pool = connectToDatabase();

    // 1. Fetch overdue tasks for this company
    const [overdueTasks] = await pool.query(
      `SELECT t.id, t.name, t.end_date, t.status 
       FROM tasks t
       WHERE t.company_id = ? AND t.end_date < CURDATE() AND t.status != 'Complete'`,
      [company_id]
    );

    if (overdueTasks.length === 0) {
      return NextResponse.json({ message: 'No overdue tasks found.', reassignedCount: 0 });
    }

    // 2. Fetch all users in the company
    const [users] = await pool.query(
      `SELECT id, name FROM users WHERE company_id = ?`,
      [company_id]
    );

    if (users.length === 0) {
      return NextResponse.json({ error: 'No users found in company.' }, { status: 400 });
    }

    // 3. Calculate performance scores for all users
    let userPerformance = [];
    for (const user of users) {
      const [stats] = await pool.query(
        `SELECT t.status 
         FROM tasks t
         JOIN task_assignees ta ON t.id = ta.task_id
         WHERE ta.user_id = ?`,
        [user.id]
      );
      
      const totalTasks = stats.length;
      const completedTasks = stats.filter(s => s.status === 'Complete').length;
      const score = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      
      userPerformance.push({
        user_id: user.id,
        name: user.name,
        score: score,
        totalTasks: totalTasks
      });
    }

    // 4. Find the best performer (highest score, tie-breaker: fewest total tasks)
    userPerformance.sort((a, b) => {
      if (b.score === a.score) return a.totalTasks - b.totalTasks;
      return b.score - a.score;
    });

    const bestPerformer = userPerformance[0];

    if (!bestPerformer) {
       return NextResponse.json({ error: 'Could not determine best performer.' }, { status: 500 });
    }

    // 5. Reassign overdue tasks to the best performer
    let reassignedCount = 0;
    for (const task of overdueTasks) {
      // Check current assignee
      const [currentAssignees] = await pool.query(
        `SELECT user_id FROM task_assignees WHERE task_id = ?`,
        [task.id]
      );

      const isAlreadyAssignedToBest = currentAssignees.some(a => a.user_id === bestPerformer.user_id);
      
      if (!isAlreadyAssignedToBest) {
        // Remove old assignees and assign to best performer
        await pool.query(`DELETE FROM task_assignees WHERE task_id = ?`, [task.id]);
        await pool.query(`INSERT INTO task_assignees (task_id, user_id) VALUES (?, ?)`, [task.id, bestPerformer.user_id]);
        
        // Log the algorithmic activity
        await pool.query(
          `INSERT INTO task_activity (task_id, user_id, activity_message, type) VALUES (?, ?, ?, ?)`,
          [task.id, session.user.id, `Algorithm auto-reassigned task to best performer: ${bestPerformer.name} (Score: ${bestPerformer.score}%) due to overdue deadline.`, 'system']
        );
        reassignedCount++;
      }
    }

    return NextResponse.json({ 
      message: 'Dynamic Reassignment Complete', 
      reassignedCount,
      bestPerformer: bestPerformer.name
    });

  } catch (error) {
    console.error('Error in Auto-Reassign Algorithm:', error);
    return NextResponse.json({ error: 'Algorithm Execution Failed' }, { status: 500 });
  }
}
