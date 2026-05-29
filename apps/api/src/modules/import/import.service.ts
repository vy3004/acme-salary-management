import { z } from 'zod';
import { prisma } from '../../lib/prisma';

const csvRowSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  department: z.string().min(1, 'Department is required'),
  baseSalary: z.coerce.number().int().positive('Base salary must be a positive integer'),
  currency: z.string().min(1, 'Currency is required')
});

type CsvRow = z.infer<typeof csvRowSchema>;

interface RowError {
  path: string;
  message: string;
}

interface ImportSummary {
  total: number;
  created: number;
  updated: number;
  failed: number;
}

type ImportResult =
  | { ok: false; errors: RowError[] }
  | { ok: true; summary: ImportSummary; statusCode: 200 | 201 };

function parseLines(csv: string): string[] {
  return csv
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

function validateRow(cells: string[], rowIndex: number): CsvRow | RowError[] {
  const rowObj: Record<string, string> = {
    name: cells[0] ?? '',
    email: cells[1] ?? '',
    department: cells[2] ?? '',
    baseSalary: cells[3] ?? '',
    currency: cells[4] ?? ''
  };

  const result = csvRowSchema.safeParse(rowObj);

  if (!result.success) {
    return result.error.issues.map((issue) => ({
      path: `row.${rowIndex}.${issue.path.join('.')}`,
      message: issue.message
    }));
  }

  return result.data;
}

export async function importCsv(csv: string): Promise<ImportResult> {
  const lines = parseLines(csv);

  if (lines.length < 2) {
    return {
      ok: false,
      errors: [{ path: 'csv', message: 'CSV must have a header row and at least one data row' }]
    };
  }

  // Validate header
  const header = lines[0]!.split(',').map((h) => h.trim());
  const expectedHeaders = ['name', 'email', 'department', 'baseSalary', 'currency'];
  const headerOk =
    header.length === expectedHeaders.length &&
    header.every((h, i) => h === expectedHeaders[i]);

  if (!headerOk) {
    return {
      ok: false,
      errors: [
        {
          path: 'csv.header',
          message: `Expected headers: ${expectedHeaders.join(',')}`
        }
      ]
    };
  }

  // Validate each data row
  const dataRows = lines.slice(1);
  const allErrors: RowError[] = [];
  const validRows: CsvRow[] = [];

  for (let i = 0; i < dataRows.length; i++) {
    const cells = dataRows[i]!.split(',').map((c) => c.trim());
    const result = validateRow(cells, i);

    if (Array.isArray(result)) {
      allErrors.push(...result);
    } else {
      validRows.push(result);
    }
  }

  if (allErrors.length > 0) {
    return { ok: false, errors: allErrors };
  }

  // Check for duplicate emails within the same payload
  const seen = new Map<string, number>();

  for (let i = 0; i < validRows.length; i++) {
    const email = validRows[i]!.email;

    if (seen.has(email)) {
      return {
        ok: false,
        errors: [
          {
            path: `row.${i}.email`,
            message: `Duplicate email in payload (also at row ${seen.get(email)})`
          }
        ]
      };
    }

    seen.set(email, i);
  }

  // Upsert valid rows in transaction
  let created = 0;
  let updated = 0;

  await prisma.$transaction(async (tx) => {
    for (const row of validRows) {
      const existing = await tx.employee.findUnique({
        where: { email: row.email }
      });

      if (existing) {
        await tx.employee.update({
          where: { id: existing.id },
          data: {
            name: row.name,
            department: row.department,
            baseSalary: row.baseSalary,
            currency: row.currency
          }
        });
        updated++;
      } else {
        await tx.employee.create({ data: row });
        created++;
      }
    }
  });

  return {
    ok: true,
    summary: {
      total: validRows.length,
      created,
      updated,
      failed: 0
    },
    statusCode: created > 0 ? 201 : 200
  };
}
