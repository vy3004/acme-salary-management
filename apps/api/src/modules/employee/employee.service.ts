import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { EmployeeListQuery } from './employee.query.schema';
import { AppError } from '../../lib/error';

export async function listEmployees(params: EmployeeListQuery) {
  const where: Prisma.EmployeeWhereInput = {
    ...(params.department ? { department: params.department } : {}),
    ...(params.search
      ? {
          name: {
            contains: params.search
          }
        }
      : {})
  };

  const orderBy: Prisma.EmployeeOrderByWithRelationInput = {
    [params.sortBy]: params.sortOrder
  };

  const skip = (params.page - 1) * params.size;

  const [data, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      orderBy,
      skip,
      take: params.size
    }),
    prisma.employee.count({ where })
  ]);

  return {
    data,
    meta: {
      page: params.page,
      size: params.size,
      total
    }
  };
}

export async function updateEmployee(
  id: string,
  data: { department?: string; name?: string; expectedVersion: number }
) {
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Employee not found');
  }

  const { expectedVersion, ...updateFields } = data;

  const result = await prisma.employee.updateMany({
    where: {
      id,
      version: expectedVersion
    },
    data: {
      ...updateFields,
      version: { increment: 1 }
    }
  });

  if (result.count === 0) {
    const latest = await getEmployeeById(id);
    throw new AppError(
      409,
      'CONFLICT',
      'Entity has been modified by another user',
      [
        {
          path: 'expectedVersion',
          message: `expected ${expectedVersion} but current is ${latest?.version ?? 'unknown'}`
        }
      ],
      latest ? { latest } : undefined
    );
  }

  const updated = await prisma.employee.findUniqueOrThrow({ where: { id } });
  return updated;
}

export async function createEmployee(data: {
  name: string;
  email: string;
  department: string;
  baseSalary: number;
  currency: string;
}) {
  const existing = await prisma.employee.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'Employee with this email already exists');
  }

  return prisma.employee.create({ data });
}

export async function deleteEmployee(id: string) {
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Employee not found');
  }

  await prisma.employee.delete({ where: { id } });
}

export async function getEmployeeById(id: string) {
  return prisma.employee.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      department: true,
      baseSalary: true,
      currency: true,
      version: true
    }
  });
}
