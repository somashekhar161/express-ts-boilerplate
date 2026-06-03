import type { Express, Request, Response, NextFunction } from 'express';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { responseEnvelope } from './common/middleware/response-envelope';
import { requestLogger } from './common/middleware/request-logger';
import { errorHandler } from './common/middleware/error-handler';
import { NotFoundError } from './common/errors/AppError';
import authRouter from './modules/auth/auth.route';
import usersRouter from './modules/users/users.route';
import postsRouter from './modules/posts/posts.route';
import { env } from './env';

const app: Express = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(requestLogger);

const isTest = env.NODE_ENV === 'test';

const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many auth attempts, please try again later.' },
  skip: () => isTest,
});

app.use(globalLimiter);

// Health check — raw response, not wrapped in envelope
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    version: env.APP_VERSION,
    env: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use(responseEnvelope);

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Express TS Boilerplate', version: '1.0.0' },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/modules/**/*.route.ts'],
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Express TS Boilerplate API', docs: `http://localhost:${env.PORT}/docs` });
});

app.use('/auth', authLimiter, authRouter);
app.use('/users', usersRouter);
app.use('/posts', postsRouter);

app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('Route not found'));
});

app.use(errorHandler);

export default app;
