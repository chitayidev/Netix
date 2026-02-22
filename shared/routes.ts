import { z } from 'zod';
import { transactions, stkPushRequestSchema } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  payments: {
    stkPush: {
      method: 'POST' as const,
      path: '/api/payments/stkpush' as const,
      input: stkPushRequestSchema,
      responses: {
        200: z.object({ message: z.string(), transaction: z.custom<typeof transactions.$inferSelect>() }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/payments' as const,
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type StkPushInput = z.infer<typeof api.payments.stkPush.input>;
export type PaymentsListResponse = z.infer<typeof api.payments.list.responses[200]>;