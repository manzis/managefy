// File: app/api/spaces-projects/route.js

import { connectToDatabase } from '../../../../util/db'; // Adjust the path as necessary
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || !session.user.id) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        const companyId = session.user.company_id || null;
        const pool = await connectToDatabase();

        let companyFilter = companyId === null ? 'IS NULL' : '= ?';
        let queryParams = companyId === null ? [] : [companyId];

        // Perform a LEFT JOIN to get spaces and their associated projects
        const [rows] = await pool.query(`
SELECT 
  s.id AS space_id,
  s.label AS space_label,
  p.id AS project_id,
  p.name AS project_name,
  COUNT(DISTINCT t.id) AS total_tasks,
  COUNT(DISTINCT ta.user_id) AS total_users,
  CASE
    WHEN COUNT(t.id) = 0 THEN 'None'
    WHEN COUNT(t.id) = SUM(CASE WHEN t.status = 'To Do' THEN 1 ELSE 0 END) THEN 'To Do'
    WHEN COUNT(t.id) = SUM(CASE WHEN t.status = 'Complete' THEN 1 ELSE 0 END) THEN 'Complete'
    ELSE 'In Progress'
  END AS project_status
FROM spaces s
LEFT JOIN projects p ON p.space_id = s.id
LEFT JOIN tasks t ON t.project_id = p.id
LEFT JOIN task_assignees ta ON ta.task_id = t.id
WHERE s.company_id ${companyFilter}
GROUP BY s.id, s.label, p.id, p.name
ORDER BY s.id DESC, p.id DESC;
    `, queryParams);

        // Transform the flat result set into a nested structure
        const spacesMap = new Map();

        for (const row of rows) {
            const spaceId = row.space_id;

            if (!spacesMap.has(spaceId)) {
                spacesMap.set(spaceId, {
                    id: spaceId,
                    label: row.space_label,
                    projects: [],
                });
            }

            if (row.project_id) {
                spacesMap.get(spaceId).projects.push({
                    id: row.project_id,
                    projectName: row.project_name,
                    totalTasks: row.total_tasks,
                    totalUsers: row.total_users,
                    status: row.project_status,
                });
            }
        }

        const result = Array.from(spacesMap.values());

        return new Response(JSON.stringify(result), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error('Error fetching spaces and projects:', error);
        return new Response('Failed to fetch data', { status: 500 });
    }
}
