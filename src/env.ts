import path from 'node:path';
import { config } from 'dotenv';
import { z } from 'zod';

config({ path: path.resolve(__dirname, '../.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).optional().default('development'),
  PORT: z.coerce.number().int().positive().optional().default(3000),
  APP_VERSION: z.string().optional().default('1.0.0'),
  LOG_LEVEL: z
    .enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'])
    .optional()
    .default('http'),
  // MUST be changed in production — use a long random string
  JWT_SECRET: z.string().min(16).optional().default('dev-secret-change-in-production!!'),
  JWT_EXPIRES_IN: z.string().optional().default('7d'),
  // CORS — comma-separated origins, or * (never * in production)
  CORS_ORIGIN: z.string().optional().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().optional().default(100),
});

export type Env = z.infer<typeof EnvSchema>;

let parsed: Env;
try {
  parsed = EnvSchema.parse(process.env);
} catch (err) {
  if (err instanceof z.ZodError) {
    const issues = err.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    console.error(`\nInvalid environment variables:\n\n${issues}\n`);
    process.exit(1);
  }
  throw err;
}

export const env = parsed;
