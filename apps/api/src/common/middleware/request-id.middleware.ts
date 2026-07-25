import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

export interface RequestWithId extends Request {
  requestId: string;
}

// Correlates one incoming request across the access log line, any error log
// line, and the JSON error body — echoed back as x-request-id so a client
// (or whoever they report an issue to) can hand it back to us. Reuses an
// incoming x-request-id when a caller already set one (e.g. an upstream
// proxy/load balancer assigning trace ids), so this app doesn't break an
// existing correlation chain.
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const incoming = req.headers['x-request-id'];
    req.requestId = typeof incoming === 'string' && incoming.length > 0 ? incoming : randomUUID();
    res.setHeader('x-request-id', req.requestId);
    next();
  }
}
