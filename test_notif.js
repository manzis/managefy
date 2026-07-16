const { PrismaClient } = require('./src/generated/prisma/index.js');

const prisma = new PrismaClient();

async function main() {
  const actorId = 44;
  const companyId = 7;
  const type = 'notice';

  let finalRecipients = [];
  let activeCompanyId = companyId;

  if (!activeCompanyId && actorId) {
    const actor = await prisma.users.findUnique({
      where: { id: actorId },
      select: { company_id: true }
    });
    activeCompanyId = actor?.company_id;
  }

  if (type === 'notice' && finalRecipients.length === 0 && activeCompanyId) {
    const users = await prisma.users.findMany({
      where: { company_id: activeCompanyId },
      select: { id: true }
    });
    finalRecipients = users.map(u => u.id);
  }

  console.log("finalRecipients", finalRecipients);

  try {
    const notification = await prisma.notifications.create({
      data: {
        type,
        content: 'Test content',
        title: 'Test title',
        image_url: null,
        company_id: activeCompanyId,
        actor_id: actorId,
        task_id: null,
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
    console.log("Success", notification);
  } catch (err) {
    console.error("Error", err);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
