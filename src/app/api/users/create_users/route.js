import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '../../../../../util/db';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export const POST = async (req) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id || session.user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    const companyId = session.user.company_id || null;

    const pool = await connectToDatabase();

    const formData = await req.formData();

    const name = formData.get('name');
    const idNo = formData.get('idNo');
    const email = formData.get('email');
    const position = formData.get('position'); // legacy string
    const role = formData.get('role');
    const department = formData.get('department'); // legacy string
    const department_id = formData.get('department_id') || null;
    const position_id = formData.get('position_id') || null;
    const phone = formData.get('phone');
    const date = formData.get('date'); // string, e.g. 2025-05-18
    const password = formData.get('password');
    const avatarFile = formData.get('avatar');
    const address = formData.get('address');

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Handle file upload
    let avatarPath = null;
    if (avatarFile && typeof avatarFile === 'object') {
      const buffer = Buffer.from(await avatarFile.arrayBuffer());
      const filename = `${uuidv4()}-${avatarFile.name}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      fs.mkdirSync(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      avatarPath = `/uploads/${filename}`;
    }

    const createdAt = new Date();
    const formattedDate = date ? new Date(date) : createdAt;

    let finalIdNo = idNo;
    let companyPrefix = 'EMP';

    if (!finalIdNo && companyId) {
      const [companyRows] = await pool.query('SELECT name FROM companies WHERE id = ?', [companyId]);
      if (companyRows.length > 0) {
        const cName = companyRows[0].name.replace(/[^A-Za-z]/g, '');
        if (cName.length >= 3) {
          companyPrefix = (cName.charAt(0) + cName.charAt(1) + cName.charAt(2)).toUpperCase();
        } else {
          companyPrefix = cName.toUpperCase().padEnd(3, 'X');
        }
      }
    }

    // Insert user into the database
    const [result] = await pool.query(
      `INSERT INTO users (name, identity_card_no, email, job_title, role, department, phone_number, created_at, password, avatar, address, company_id, department_id, position_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        finalIdNo || 'PENDING', // Temporary if we generate it
        email,
        position,
        role,
        department,
        phone,
        formattedDate,
        hashedPassword,
        avatarPath,
        address,
        companyId,
        department_id ? parseInt(department_id) : null,
        position_id ? parseInt(position_id) : null,
      ]
    );

    const insertedUserId = result.insertId;

    if (!finalIdNo) {
      finalIdNo = `${companyPrefix}-${1000 + insertedUserId}`;
      await pool.query('UPDATE users SET identity_card_no = ? WHERE id = ?', [finalIdNo, insertedUserId]);
    }

    return Response.json({ message: 'User created successfully', userId: result.insertId });
  } catch (err) {
    console.error('Error in /api/create-user:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
