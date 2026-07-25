import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  HealthCheck,
  HealthCheckError,
  HealthCheckService,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';

// Not behind JwtAuthGuard — meant to be hit by uptime monitors / container
// orchestrators (load balancer liveness probes, Docker healthcheck, etc.),
// none of which carry a user session. It reveals only up/down status, no
// data of its own.
@Controller('health')
export class HealthController {
  private redis: Redis | null = null;

  constructor(
    private readonly health: HealthCheckService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([() => this.checkDatabase(), () => this.checkRedis()]);
  }

  private async checkDatabase(): Promise<HealthIndicatorResult> {
    try {
      await this.prisma.client.$queryRaw`SELECT 1`;
      return { database: { status: 'up' } };
    } catch (error) {
      throw new HealthCheckError('Database check failed', {
        database: { status: 'down', message: (error as Error).message },
      });
    }
  }

  private async checkRedis(): Promise<HealthIndicatorResult> {
    try {
      const client = this.getRedisClient();
      const reply = await client.ping();
      if (reply !== 'PONG') {
        throw new Error(`Unexpected PING reply: ${reply}`);
      }
      return { redis: { status: 'up' } };
    } catch (error) {
      throw new HealthCheckError('Redis check failed', {
        redis: { status: 'down', message: (error as Error).message },
      });
    }
  }

  // Lazily created once and reused — this endpoint may be polled every few
  // seconds by an orchestrator, so a fresh connection per request would be
  // wasteful.
  private getRedisClient(): Redis {
    this.redis ??= new Redis(this.config.get<string>('redisUrl', 'redis://localhost:6379'), {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
    return this.redis;
  }
}
