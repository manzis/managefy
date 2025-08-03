// app/api/user/route.js

import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { connectToDatabase } from "../../../../../util/db"; // Adjust the import path as needed

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const pool = await connectToDatabase();
    
    const [rows] = await pool.query(
      `SELECT id, email, avatar, name FROM users WHERE id = ?`,
      [session.user.id]
    );

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(rows[0]), { status: 200 });
  } catch (error) {
    console.error("Error fetching user data:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch user data" }), { status: 500 });
  }
}
