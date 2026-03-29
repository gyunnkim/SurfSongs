import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_API_URL: z.string().optional(),
  // 운영 환경에서 CORS를 허용할 프론트엔드 origin (production에서는 필수)
  ALLOWED_ORIGIN: z.string().optional().refine(
    (val) => process.env.NODE_ENV !== 'production' || !!val,
    { message: 'ALLOWED_ORIGIN must be set in production' }
  ),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('[Config] 환경변수 오류:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;
