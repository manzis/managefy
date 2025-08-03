import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from '../../../../../util/db';

export const POST = async (req) => {
  try {
    const pool = await connectToDatabase();
    const formData = await req.formData();

    const name = formData.get('name');
    const description = formData.get('description');
    const spaceId = formData.get('space_id'); // Assuming your project belongs to a space

    // Handle uploaded image
    const imageFile = formData.get('image');
    let imagePath = null;

    if (imageFile && typeof imageFile === 'object') {
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const filename = `${uuidv4()}-${imageFile.name}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');

      fs.mkdirSync(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);

      imagePath = `/uploads/${filename}`;
    }

    // Insert project into DB
    const [result] = await pool.query(
      'INSERT INTO projects (name, description, space_id, image_path, created_at) VALUES (?, ?, ?, ?, NOW())',
      [name, description, spaceId, imagePath]
    );

    return Response.json({
      message: 'Project created successfully',
      projectId: result.insertId,
      imagePath,
    });

  } catch (err) {
    console.error('Error in /api/projects/create:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
