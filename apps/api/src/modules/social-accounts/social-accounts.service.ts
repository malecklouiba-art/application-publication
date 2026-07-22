import { Injectable, NotFoundException } from '@nestjs/common';
import type { SocialAccount } from '@app/database';
import { SocialAccountsRepository } from './social-accounts.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';

// NOTE (roadmap): OAuth connect/callback endpoints for Instagram, Facebook
// and Snapchat ship in Phase 3 alongside the provider integrations. This
// module currently exposes read/disconnect only, backed by real data —
// connecting an account is intentionally not stubbed out here.
@Injectable()
export class SocialAccountsService {
  constructor(
    private readonly socialAccountsRepository: SocialAccountsRepository,
    private readonly workspacesRepository: WorkspacesRepository,
  ) {}

  async list(workspaceId: string, userId: string): Promise<SocialAccount[]> {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.socialAccountsRepository.listByWorkspace(workspaceId);
  }

  async disconnect(id: string, workspaceId: string, userId: string): Promise<SocialAccount> {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const account = await this.socialAccountsRepository.findByIdInWorkspace(id, workspaceId);
    if (!account) {
      throw new NotFoundException('Social account not found');
    }
    return this.socialAccountsRepository.delete(id);
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
