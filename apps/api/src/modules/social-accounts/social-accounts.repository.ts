import { Injectable } from '@nestjs/common';
import type { SocialAccount } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SocialAccountsRepository {
  constructor(private readonly prisma: PrismaService) {}

  listByWorkspace(workspaceId: string): Promise<SocialAccount[]> {
    return this.prisma.client.socialAccount.findMany({
      where: { workspaceId },
      orderBy: [{ platform: 'asc' }, { username: 'asc' }],
    });
  }

  findByIdInWorkspace(id: string, workspaceId: string): Promise<SocialAccount | null> {
    return this.prisma.client.socialAccount.findFirst({ where: { id, workspaceId } });
  }

  delete(id: string): Promise<SocialAccount> {
    return this.prisma.client.socialAccount.delete({ where: { id } });
  }
}
