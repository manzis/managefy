import { connectToDatabase } from '../../../../../util/db';

export const POST = async (req) => {
  try {
    const body = await req.json();
    const email = body.email;

    const pool = await connectToDatabase();
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);

    if (rows.length > 0) {
      return Response.json({ exists: true });
    }

    return Response.json({ exists: false });
  } catch (err) {
    console.error('Error checking email:', err);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
};
