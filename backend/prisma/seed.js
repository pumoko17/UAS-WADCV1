const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
    },
  });

  console.log('Created user:', user);

  // Create sample trips
  const trip1 = await prisma.trip.create({
    data: {
      title: 'Summer Vacation in Bali',
      description: 'Amazing trip to Bali with friends',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-06-10'),
      location: 'Bali, Indonesia',
      userId: user.id,
      destinations: {
        create: [
          { name: 'Ubud', description: 'Cultural center of Bali' },
          { name: 'Kuta Beach', description: 'Famous beach for surfing' },
          { name: 'Tanah Lot', description: 'Beautiful temple by the sea' },
        ],
      },
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      title: 'Tokyo Adventure',
      description: 'Exploring the vibrant city of Tokyo',
      startDate: new Date('2024-03-15'),
      endDate: new Date('2024-03-22'),
      location: 'Tokyo, Japan',
      userId: user.id,
      destinations: {
        create: [
          { name: 'Shibuya Crossing', description: 'Famous pedestrian crossing' },
          { name: 'Senso-ji Temple', description: 'Ancient Buddhist temple' },
        ],
      },
    },
  });

  console.log('Created trips:', trip1, trip2);

  // Create bucket list items
  const bucketList1 = await prisma.bucketList.create({
    data: {
      name: 'Paris, France',
      description: 'Visit the Eiffel Tower and Louvre Museum',
      userId: user.id,
    },
  });

  const bucketList2 = await prisma.bucketList.create({
    data: {
      name: 'Santorini, Greece',
      description: 'Beautiful sunsets and white buildings',
      userId: user.id,
    },
  });

  console.log('Created bucket list items:', bucketList1, bucketList2);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
