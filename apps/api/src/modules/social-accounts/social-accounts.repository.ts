import { Injectable } from '@nestjs/common';
import type { SocialAccount } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';
import type { DiscoveredAccount } from './oauth/oauth-provider.interface';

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

  // Creates or refreshes a connected account discovered via OAuth, along with
  // its (already-encrypted) token, in a single transaction.
  async upsertFromDiscovery(
    workspaceId: string,
    connectedById: string,
    account: DiscoveredAccount,
    encryptedAccessToken: string,
    encryptedRefreshToken: string | null,
  ): Promise<SocialAccount> {
    return this.prisma.client.$transaction(async (tx) => {
      const socialAccount = await tx.socialAccount.upsert({
        where: {
          workspaceId_platform_externalAccountId: {
            workspaceId,
            platform: account.platform,
            externalAccountId: account.externalAccountId,
          },
        },
        create: {
          workspaceId,
          platform: account.platform,
          externalAccountId: account.externalAccountId,
          username: account.username,
          displayName: account.displayName,
          avatarUrl: account.avatarUrl,
          status: 'CONNECTED',
          connectedById,
        },
        update: {
          username: account.username,
          displayName: account.displayName,
          avatarUrl: account.avatarUrl,
          status: 'CONNECTED',
          connectedById,
        },
      });

      await tx.oAuthToken.upsert({
        where: { socialAccountId: socialAccount.id },
        create: {
          socialAccountId: socialAccount.id,
          accessTokenEncrypted: encryptedAccessToken,
          refreshTokenEncrypted: encryptedRefreshToken,
          expiresAt: account.expiresAt,
        },
        update: {
          accessTokenEncrypted: encryptedAccessToken,
          refreshTokenEncrypted: encryptedRefreshToken,
          expiresAt: account.expiresAt,
        },
      });

      return socialAccount;
    });
  }
}
