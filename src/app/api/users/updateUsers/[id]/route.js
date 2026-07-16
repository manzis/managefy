// /api/users/updateUsers/[id]/route.js

import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '../../../../../../util/db';

import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export const PUT = async (req, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || session.user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pool = await connectToDatabase();
    const { id: userId } = await params; // From [id] in the route folder structure

    const formData = await req.formData();

    const name = formData.get('name');
    const job_title = formData.get('job_title');
    const email = formData.get('email');
    const department = formData.get('department');
    const address = formData.get('address');
    const phone_number = formData.get('phone_number');
    const avatarFile = formData.get('avatar');

    let avatarPath = null;

    // ✅ Handle new avatar file upload (if exists)
    if (avatarFile && typeof avatarFile === 'object') {
      const buffer = Buffer.from(await avatarFile.arrayBuffer());
      const filename = `${uuidv4()}-${avatarFile.name}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      fs.mkdirSync(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      avatarPath = `/uploads/${filename}`;
    }

    // ✅ Build update query dynamically
    const fieldsToUpdate = [];
    const values = [];

    if (name) {
      fieldsToUpdate.push('name = ?');
      values.push(name);
    }
    if (job_title) {
      fieldsToUpdate.push('job_title = ?');
      values.push(job_title);
    }
    if (email) {
      fieldsToUpdate.push('email = ?');
      values.push(email);
    }
    if (department) {
      fieldsToUpdate.push('department = ?');
      values.push(department);
    }
    if (address) {
      fieldsToUpdate.push('address = ?');
      values.push(address);
    }
    if (phone_number) {
      fieldsToUpdate.push('phone_number = ?');
      values.push(phone_number);
    }
    if (avatarPath) {
      fieldsToUpdate.push('avatar = ?');
      values.push(avatarPath);
    }

    if (fieldsToUpdate.length === 0) {
      return Response.json({ message: 'No fields provided for update.' }, { status: 400 });
    }

    values.push(userId); // Last param for WHERE clause

    const sql = `UPDATE users SET ${fieldsToUpdate.join(', ')} WHERE id = ?`;
    await pool.query(sql, values);

    return Response.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Error in user update:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
