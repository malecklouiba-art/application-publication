import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import type { RequestWithId } from '../middleware/request-id.middleware';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestWithId>();
    const { method, originalUrl, requestId } = request;
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        this.logger.log(`[${requestId}] ${method} ${originalUrl} ${Date.now() - start}ms`);
      }),
    );
  }
}
