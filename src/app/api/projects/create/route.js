import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export const POST = async (req) => {
  try {
    const session = await getServerSession(authOptions);
    // Optional: add role checks here if strictly required for creation, 
    // but typically UI guards this. We will extract the user id as well.
    
    const companyId = session?.user?.company_id || null;

    const formData = await req.formData();

    const name = formData.get('name');
    const description = formData.get('description');
    const spaceId = formData.get('space_id');
    const clientId = formData.get('client_id'); // Can be null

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

    // Insert project into DB using Prisma
    const newProject = await prisma.projects.create({
      data: {
        name,
        description,
        space_id: parseInt(spaceId, 10),
        client_id: clientId ? parseInt(clientId, 10) : null,
        company_id: companyId,
        image_path: imagePath,
      }
    });

    return Response.json({
      message: 'Project created successfully',
      projectId: newProject.id,
      imagePath,
    });

  } catch (err) {
    console.error('Error in /api/projects/create:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
};
