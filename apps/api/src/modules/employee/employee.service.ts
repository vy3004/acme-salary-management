import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { EmployeeListQuery } from './employee.query.schema';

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
