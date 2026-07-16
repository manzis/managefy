import { connectToDatabase } from '../../../../../../util/db';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  const { taskId } = await params;

  if (!taskId || typeof taskId !== 'string') {
    return NextResponse.json(
      { message: 'Invalid or missing task ID.' },
      { status: 400 }
    );
  }

  try {
    const db = await connectToDatabase();

    const [links] = await db.query(
      `
      SELECT id, task_id, type, link, added_at
      FROM task_links
      WHERE task_id = ? AND type = ?
      ORDER BY added_at DESC
      `,
      [taskId, 'normal']
    );

    return NextResponse.json(links || [], { status: 200 });
  } catch (error) {
    console.error('Error fetching task links:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
