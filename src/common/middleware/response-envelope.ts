import type { Request, Response, NextFunction } from 'express';
import { successResponse } from '../utils/response';

export function responseEnvelope(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json.bind(res);

  res.json = function (body: any) {
    const status = res.statusCode ?? 200;

    if (status >= 200 && status < 300) {
      if (body && typeof body === 'object' && 'success' in body) {
        return originalJson(body);
      }
      return originalJson(successResponse(body));
    }

    return originalJson(body);
  };

  next();
}
