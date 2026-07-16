export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(req) {
  try {
    const actorId = 44;
    const companyId = 7;
    const type = 'notice';

    // 1. fetch company users
    const users = await prisma.users.findMany({
      where: { company_id: companyId },
      select: { id: true }
    });
    
    const finalRecipients = users.map(u => u.id);

    // 2. create notification
    const notification = await prisma.notifications.create({
      data: {
        type,
        content: 'Test notification from simple API route',
        title: 'Simple Test',
        company_id: companyId,
        actor_id: actorId,
        notification_recipients: {
          create: finalRecipients.map(user_id => ({
            user_id,
            is_read: false
          }))
        }
      },
      include: {
        actor: {
          select: { name: true, avatar: true }
        }
      }
    });

    return NextResponse.json({ success: true, notification, finalRecipients });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message, stack: error.stack });
  }
}
