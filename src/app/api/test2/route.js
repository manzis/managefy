export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { createNotification } from '../../../../util/notificationHelper';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  const actorId = 44;
  const companyId = 7;
  
  try {
    const notification = await createNotification({
      type: 'notice',
      title: 'Test Title from Test Route',
      content: 'This is a test content',
      image_url: null,
      company_id: companyId,
      actor_id: actorId
    });

    return NextResponse.json({ success: true, notification });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message });
  }
}
