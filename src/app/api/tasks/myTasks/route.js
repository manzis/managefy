import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../api/auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../../util/db';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pool = connectToDatabase();

    const userId = session.user.id;
    const companyId = session.user.company_id;

    // Fetch all tasks assigned to this user
    // Join with projects and spaces to get their names
    const query = `
      SELECT 
        t.id, 
        t.project_id,
        t.name AS task_name, 
        t.status, 
        t.priority, 
        t.start_date, 
        t.end_date, 
        t.approval,
        p.name AS project_name,
        p.image_path AS project_image,
        s.label AS space_name,
        ta.assigned_on
      FROM tasks t
      JOIN task_assignees ta ON t.id = ta.task_id
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN spaces s ON p.space_id = s.id
      WHERE ta.user_id = ? AND (t.company_id = ? OR t.company_id IS NULL)
      ORDER BY t.start_date ASC, t.end_date ASC
    `;

    const [tasks] = await pool.query(query, [userId, companyId]);

    // Also fetch avatars of all assignees for these tasks to display in the card
    const taskIds = tasks.map(t => t.id);
    let assigneesByTask = {};
    
    if (taskIds.length > 0) {
      const assigneesQuery = `
        SELECT ta.task_id, u.id, u.name, u.avatar 
        FROM task_assignees ta
        JOIN users u ON ta.user_id = u.id
        WHERE ta.task_id IN (?)
      `;
      const [allAssignees] = await pool.query(assigneesQuery, [taskIds]);
      
      allAssignees.forEach(a => {
        if (!assigneesByTask[a.task_id]) {
          assigneesByTask[a.task_id] = [];
        }
        assigneesByTask[a.task_id].push(a);
      });
    }

    // Attach assignees to tasks
    const formattedTasks = tasks.map(t => ({
      ...t,
      assignees: assigneesByTask[t.id] || []
    }));

    return NextResponse.json(formattedTasks);
  } catch (error) {
    console.error('Error fetching my tasks:', error);
    return NextResponse.json({ error: 'Failed to fetch my tasks' }, { status: 500 });
  }
}
