import type { Request, Response, NextFunction } from 'express';
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
} from '../errors/AppError';
import { errorResponse } from '../utils/response';
import logger from '../logger/logger';
import { env } from '../../env';

const isDev = env.NODE_ENV !== 'production';

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ValidationError) {
    return res.status(400).json(errorResponse(err.message, err.code, err.details));
  }

  if (err instanceof UnauthorizedError) {
    return res.status(401).json(errorResponse(err.message, err.code));
  }

  if (err instanceof ForbiddenError) {
    return res.status(403).json(errorResponse(err.message, err.code));
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json(errorResponse(err.message, err.code));
  }

  if (err instanceof ConflictError) {
    return res.status(409).json(errorResponse(err.message, err.code));
  }

  // Any other AppError subclass (extensible for future error types)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
  }

  logger.error('Unexpected error', {
    message: err?.message,
    stack: err?.stack,
    name: err?.name,
    url: req.originalUrl,
    method: req.method,
    requestId: req.headers['x-request-id'],
  });

  return res.status(500).json(
    errorResponse(
      'Internal server error',
      'INTERNAL_SERVER_ERROR',
      isDev
        ? {
            message: err?.message,
            stack: err?.stack,
            name: err?.name,
          }
        : undefined
    )
  );
}
