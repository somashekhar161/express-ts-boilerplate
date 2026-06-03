import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import logger from '../logger/logger';
import { requestContext } from '../context/request-context';

const REDACTED = '[REDACTED]';
const SENSITIVE_HEADERS = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];

function redactHeaders(headers: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [
      key,
      SENSITIVE_HEADERS.includes(key.toLowerCase()) ? REDACTED : value,
    ])
  );
}

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID();
  const startTime = Date.now();

  req.headers['x-request-id'] = requestId;

  logger.http('Incoming Request', {
    requestId,
    method: req.method,
    url: req.originalUrl,
    headers: redactHeaders(req.headers as Record<string, unknown>),
    body: req.body,
    ip: req.ip,
  });

  let responseBody: unknown;
  const originalJson = res.json.bind(res);

  res.json = (body) => {
    responseBody = body;
    return originalJson(body);
  };

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'http';

    logger.log(level, 'Outgoing Response', {
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      headers: res.getHeaders(),
      body: responseBody,
    });
  });

  requestContext.run({ requestId }, next);
}
