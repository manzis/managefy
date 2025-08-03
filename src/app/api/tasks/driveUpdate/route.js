import { connectToDatabase } from '../../../../../util/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {

    const { taskId, link } = await req.json();
    console.log('Received:', { taskId, link });

    if (!taskId || !link || typeof link !== 'string') {
      return NextResponse.json(
        { message: 'Invalid task ID or link' },
        { status: 400 }
      );
    }
    
    
    const db = await connectToDatabase();

    // Insert the drive link into task_links table
    await db.query(
      `
      INSERT INTO task_links (task_id, type, link, added_at)
      VALUES (?, ?, ?, NOW())
      `,
      [taskId, 'drive', link]
    );

    return NextResponse.json({ message: 'Drive link added successfully' }, { status: 201 });

  } catch (error) {
    console.error('Error adding drive link:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
