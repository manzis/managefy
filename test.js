const { PrismaClient } = require('./src/generated/prisma');

async function main() {
  try {
    const prisma = new PrismaClient();
    const projectId = 28; // Replace with an actual projectId if needed, or query first project
    const project = await prisma.projects.findFirst();
    if (!project) return console.log("No projects found");

    const activities = await prisma.task_activity.findMany({
      where: {
        tasks: {
          project_id: project.id
        }
      },
      include: {
        users: { select: { name: true, avatar: true } },
        tasks: { select: { id: true, name: true } }
      },
      orderBy: { created_at: 'desc' }
    });
    
    console.log(`Found ${activities.length} activities for project ${project.id}`);
    if (activities.length > 0) {
      console.log(activities[0]);
    }
    
    await prisma.$disconnect();
  } catch (err) {
    console.error(err);
  }
}

main();
