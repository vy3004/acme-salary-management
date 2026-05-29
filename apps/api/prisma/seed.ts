import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.employeeSalaryHistory.deleteMany();
  await prisma.employee.deleteMany();

  const employees = await Promise.all([
    prisma.employee.create({
      data: { name: 'Jane Nguyen', email: 'jane.nguyen@acme.test', department: 'Engineering', baseSalary: 1200, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'John Tran', email: 'john.tran@acme.test', department: 'Engineering', baseSalary: 1100, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Linh Pham', email: 'linh.pham@acme.test', department: 'HR', baseSalary: 1000, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Bao Le', email: 'bao.le@acme.test', department: 'Finance', baseSalary: 1300, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'An Vo', email: 'an.vo@acme.test', department: 'Engineering', baseSalary: 1400, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Minh Hoang', email: 'minh.hoang@acme.test', department: 'Marketing', baseSalary: 900, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Tuan Bui', email: 'tuan.bui@acme.test', department: 'Engineering', baseSalary: 1500, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Trang Do', email: 'trang.do@acme.test', department: 'HR', baseSalary: 950, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Khanh Phan', email: 'khanh.phan@acme.test', department: 'Finance', baseSalary: 1250, currency: 'USD' }
    }),
    prisma.employee.create({
      data: { name: 'Quang Dang', email: 'quang.dang@acme.test', department: 'Engineering', baseSalary: 1600, currency: 'USD' }
    })
  ]);

  // Create salary history for each employee
  for (const emp of employees) {
    const pastDate = new Date('2025-01-01');
    const pastSalary = Math.round(emp.baseSalary * (0.7 + Math.random() * 0.2));

    await prisma.employeeSalaryHistory.create({
      data: {
        employeeId: emp.id,
        baseSalary: pastSalary,
        currency: emp.currency,
        effectiveFrom: pastDate,
        effectiveTo: emp.createdAt,
        changeReason: 'Initial onboarding'
      }
    });

    await prisma.employeeSalaryHistory.create({
      data: {
        employeeId: emp.id,
        baseSalary: emp.baseSalary,
        currency: emp.currency,
        effectiveFrom: emp.createdAt,
        effectiveTo: null,
        changeReason: 'Annual adjustment'
      }
    });
  }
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
