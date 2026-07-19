import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../../../../../util/db'; // Adjust if needed
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: projectId } = await params;
    const company_id = session.user.company_id;
    const pool = connectToDatabase();

    // 1. Fetch Project Details to get boundaries (assuming project has created_at, but we'll use next 30 days as a default project timeframe if none exists)
    // In a real CPM, projects have start/end dates. We'll use a 30-day forward window.
    const today = new Date();
    const projectEndDate = new Date(today);
    projectEndDate.setDate(today.getDate() + 30);

    // 2. Fetch all Pending/In Progress tasks for this project
    const [tasks] = await pool.query(
      `SELECT id, name, priority 
       FROM tasks 
       WHERE project_id = ? AND company_id = ? AND status != 'Complete'
       ORDER BY priority DESC, id ASC`,
      [projectId, company_id]
    );

    if (tasks.length === 0) {
      return NextResponse.json({ message: 'No schedulable tasks found in this project.' });
    }

    // 3. Automated Scheduling Algorithm (Linear Distribution based on Priority)
    // High priority gets 4 days, Normal gets 3 days, Low gets 2 days.
    // Tasks are scheduled sequentially.
    
    let currentStartDate = new Date(today);
    let scheduledCount = 0;

    for (const task of tasks) {
      // Calculate duration based on priority heuristic
      let durationDays = 2; // default Low
      if (task.priority === 'High') durationDays = 4;
      else if (task.priority === 'Normal') durationDays = 3;

      let taskEndDate = new Date(currentStartDate);
      taskEndDate.setDate(currentStartDate.getDate() + durationDays);

      // Format for MySQL
      const formattedStart = currentStartDate.toISOString().split('T')[0];
      const formattedEnd = taskEndDate.toISOString().split('T')[0];

      // Update the task in DB
      await pool.query(
        `UPDATE tasks SET start_date = ?, end_date = ? WHERE id = ?`,
        [formattedStart, formattedEnd, task.id]
      );

      // Log algorithmic activity
      await pool.query(
        `INSERT INTO task_activity (task_id, user_id, activity_message, type) VALUES (?, ?, ?, ?)`,
        [task.id, session.user.id, `Algorithm auto-scheduled task. Start: ${formattedStart}, End: ${formattedEnd} (Priority: ${task.priority}).`, 'system']
      );

      // The next task starts the day after this one finishes (Sequential Dependency Simulation)
      currentStartDate = new Date(taskEndDate);
      currentStartDate.setDate(currentStartDate.getDate() + 1);
      
      scheduledCount++;
    }

    return NextResponse.json({ 
      message: 'Automated Scheduling Complete', 
      scheduledCount,
      projectTimelineEnd: currentStartDate.toISOString().split('T')[0]
    });

  } catch (error) {
    console.error('Error in Auto-Schedule Algorithm:', error);
    return NextResponse.json({ error: 'Algorithm Execution Failed' }, { status: 500 });
  }
}
