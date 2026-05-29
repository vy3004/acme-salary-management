import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seedEmployees = [
  { name: 'Jane Nguyen', email: 'jane.nguyen@acme.test', department: 'Engineering', baseSalary: 1200, currency: 'USD' },
  { name: 'John Tran', email: 'john.tran@acme.test', department: 'Engineering', baseSalary: 1100, currency: 'USD' },
  { name: 'Linh Pham', email: 'linh.pham@acme.test', department: 'HR', baseSalary: 1000, currency: 'USD' },
  { name: 'Bao Le', email: 'bao.le@acme.test', department: 'Finance', baseSalary: 1300, currency: 'USD' },
  { name: 'An Vo', email: 'an.vo@acme.test', department: 'Engineering', baseSalary: 1400, currency: 'USD' },
  { name: 'Minh Hoang', email: 'minh.hoang@acme.test', department: 'Marketing', baseSalary: 900, currency: 'USD' },
  { name: 'Tuan Bui', email: 'tuan.bui@acme.test', department: 'Engineering', baseSalary: 1500, currency: 'USD' },
  { name: 'Trang Do', email: 'trang.do@acme.test', department: 'HR', baseSalary: 950, currency: 'USD' },
  { name: 'Khanh Phan', email: 'khanh.phan@acme.test', department: 'Finance', baseSalary: 1250, currency: 'USD' },
  { name: 'Quang Dang', email: 'quang.dang@acme.test', department: 'Engineering', baseSalary: 1600, currency: 'USD' }
];

async function main() {
  await prisma.employee.deleteMany();
  await prisma.employee.createMany({ data: seedEmployees });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
