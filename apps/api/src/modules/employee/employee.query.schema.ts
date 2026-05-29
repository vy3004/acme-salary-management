import { z } from 'zod';

export const employeeListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce.number().int().min(1).max(100).default(20),
  department: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  sortBy: z.enum(['name', 'baseSalary']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc')
});

export type EmployeeListQuery = z.infer<typeof employeeListQuerySchema>;
