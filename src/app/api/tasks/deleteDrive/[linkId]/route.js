import { connectToDatabase } from '../../../../../../util/db';
import { NextResponse } from 'next/server';

export async function DELETE(req, { params }) {
  const { linkId } = await params;

  if (!linkId || isNaN(linkId)) {
    return NextResponse.json(
      { message: 'Invalid or missing link ID.' },
      { status: 400 }
    );
  }

  try {
    const db = await connectToDatabase();

    const [result] = await db.query(
      `
      DELETE FROM task_links
      WHERE id = ?
      `,
      [linkId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Link not found or already deleted.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Drive deleted successfully.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting task link:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
