import { PrismaClient } from '@prisma/client';
import { seedDemoData } from './seed/mock-data';

const prisma = new PrismaClient();

async function main() {
  await seedDemoData(prisma);

  console.log('Seed complete.');
  console.log('');
  console.log('Demo accounts (password for all demo users: demo123!):');
  console.log('  Admin:   admin@plantstreet.eu / admin123!');
  console.log('  Buyer:   buyer@demo.plantstreet.eu');
  console.log(
    '  Sellers: greenhaus@demo.plantstreet.eu, bloem@demo.plantstreet.eu, moss@demo.plantstreet.eu',
  );
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
