import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const EMPLOYEE_COUNT = 10_000;
const BATCH_SIZE = 500;
const TAG = 'seed10k';

const departments = ['Engineering', 'Marketing', 'Finance', 'HR', 'Operations'];
const countries = ['VN', 'US', 'SG', 'JP'];
const currencies: Record<string, string> = {
  VN: 'VND',
  US: 'USD',
  SG: 'SGD',
  JP: 'JPY'
};

function buildEmployee(index: number) {
  const country = countries[index % countries.length]!;
  const department = departments[index % departments.length]!;

  return {
    name: `Seed Employee ${index}`,
    email: `${TAG}-${index}@acme.test`,
    department,
    country,
    baseSalary: 30_000 + (index % 1000) * 10,
    currency: currencies[country]
  };
}

async function main() {
  await prisma.employeeSalaryHistory.deleteMany({
    where: { employee: { email: { contains: `${TAG}-` } } }
  });

  await prisma.employee.deleteMany({
    where: { email: { contains: `${TAG}-` } }
  });

  for (let i = 0; i < EMPLOYEE_COUNT; i += BATCH_SIZE) {
    const batch = Array.from({ length: Math.min(BATCH_SIZE, EMPLOYEE_COUNT - i) }, (_, offset) =>
      buildEmployee(i + offset)
    );

    await prisma.employee.createMany({ data: batch });
  }

  console.log(`seeded_employees=${EMPLOYEE_COUNT}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    throw error;
  });
