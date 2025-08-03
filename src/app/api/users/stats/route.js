// app/api/user/stats/route.js
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { connectToDatabase } from "../../../../../util/db";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }
    const userId = session.user.id;
    const pool = await connectToDatabase();

    const [[{ totalAssigned }]] = await pool.query(
      `SELECT COUNT(*) AS totalAssigned
       FROM task_assignees ta
       JOIN tasks t ON t.id = ta.task_id
       WHERE ta.user_id = ?`,
      [userId]
    );

    const [[{ totalApproved }]] = await pool.query(
      `SELECT COUNT(*) AS totalApproved
       FROM task_assignees ta
       JOIN tasks t ON t.id = ta.task_id
       WHERE ta.user_id = ?
         AND t.approval = 'approved'`,
      [userId]
    );

    const [[{ totalCompleted }]] = await pool.query(
      `SELECT COUNT(*) AS totalCompleted
       FROM task_assignees ta
       JOIN tasks t ON t.id = ta.task_id
       WHERE ta.user_id = ?
         AND t.status = 'complete'`,
      [userId]
    );

    let performanceScore = 0;
    if (totalAssigned > 0) {
      const approvedRate = totalApproved / totalAssigned;
      const completedRate = totalCompleted / totalAssigned;
      performanceScore = Math.round((approvedRate * 0.5 + completedRate * 0.5) * 100);
    }

    return new Response(
      JSON.stringify({
        totalAssigned,
        totalApproved,
        totalCompleted,
        performanceScore
      }),
      { status: 200 }
    );
    
  } catch (err) {
    console.error("Error fetching stats:", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
