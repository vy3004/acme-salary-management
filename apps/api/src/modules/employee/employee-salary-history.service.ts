import { prisma } from '../../lib/prisma';

export async function employeeExists(employeeId: string): Promise<boolean> {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: { id: true }
  });

  return Boolean(employee);
}

export async function getSalaryHistory(employeeId: string) {
  return prisma.employeeSalaryHistory.findMany({
    where: { employeeId },
    orderBy: { effectiveFrom: 'desc' }
  });
}

export async function getCurrentSalary(employeeId: string) {
  const now = new Date();

  return prisma.employeeSalaryHistory.findFirst({
    where: {
      employeeId,
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }]
    },
    orderBy: { effectiveFrom: 'desc' }
  });
}

export async function getSalaryAtDate(employeeId: string, at: Date) {
  return prisma.employeeSalaryHistory.findFirst({
    where: {
      employeeId,
      effectiveFrom: { lte: at },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: at } }]
    },
    orderBy: { effectiveFrom: 'desc' }
  });
}
