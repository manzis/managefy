import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '../../../../lib/prisma';
import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !session.user.company_id) {
      return NextResponse.json({ error: 'Unauthorized or no company associated' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('logo');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const filename = `company-logo-${session.user.company_id}-${uniqueSuffix}${path.extname(file.name)}`;
    const filePath = path.join(uploadsDir, filename);

    fs.writeFileSync(filePath, buffer);
    const logoUrl = `/uploads/${filename}`;

    const updatedCompany = await prisma.companies.update({
      where: { id: session.user.company_id },
      data: { logo: logoUrl },
    });

    return NextResponse.json({ logo: logoUrl }, { status: 200 });
  } catch (error) {
    console.error('Error uploading company logo:', error);
    return NextResponse.json({ error: 'Failed to upload company logo' }, { status: 500 });
  }
}
