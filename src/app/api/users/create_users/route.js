import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '../../../../../util/db';
import bcrypt from 'bcryptjs';

export const POST = async (req) => {
  try {
    const pool = await connectToDatabase();

    const formData = await req.formData();

    const name = formData.get('name');
    const idNo = formData.get('idNo');
    const email = formData.get('email');
    const position = formData.get('position');
    const role = formData.get('role');
    const department = formData.get('department');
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

    // Insert user into the database
    const [result] = await pool.query(
      `INSERT INTO users (name, identity_card_no, email, job_title, role, department, phone_number, created_at, password, avatar,address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`,
      [
        name,
        idNo,
        email,
        position,
        role,
        department,
        phone,
        formattedDate,
        hashedPassword,
        avatarPath,
        address,
      ]
    );

    return Response.json({ message: 'User created successfully', userId: result.insertId });
  } catch (err) {
    console.error('Error in /api/create-user:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
