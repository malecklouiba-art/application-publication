import { prisma } from '../src/index';

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: 'demo@social-scheduler.app' },
    update: {},
    create: {
      email: 'demo@social-scheduler.app',
      name: 'Demo User',
      passwordHash: 'seed-only-not-a-real-hash',
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: 'demo-workspace' },
    update: {},
    create: {
      name: 'Demo Workspace',
      slug: 'demo-workspace',
      members: {
        create: { userId: user.id, role: 'OWNER', joinedAt: new Date() },
      },
      settings: {
        create: {},
      },
    },
  });

  console.log(`Seeded workspace "${workspace.name}" for user "${user.email}"`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
