import { PrismaClient } from './src/generated/prisma/client.js';

const prisma = new PrismaClient();

async function main() {
  const notices = await prisma.notifications.findMany({
    orderBy: { created_at: 'desc' },
    take: 5,
    include: { notification_recipients: true }
  });
  console.dir(notices, { depth: null });
}

main().catch(console.error).finally(() => prisma.$disconnect());
