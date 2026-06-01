import { BadRequestException } from '@nestjs/common';

type ZodIssue = { path: Array<string | number>; message: string };

type SafeParseSchema<T> = {
  safeParse: (
    input: unknown,
  ) => { success: true; data: T } | { success: false; error: { issues: ZodIssue[] } };
};

export function formatZodError(error: { issues: ZodIssue[] }) {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
      return `${path}${issue.message}`;
    })
    .join('; ');
}

export function parseBody<T>(schema: SafeParseSchema<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestException(formatZodError(result.error));
  }
  return result.data;
}
