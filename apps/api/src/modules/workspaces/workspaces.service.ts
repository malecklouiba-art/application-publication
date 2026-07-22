import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Workspace } from '@app/database';
import { WorkspacesRepository } from './workspaces.repository';
import { UsersRepository } from '../users/users.repository';
import type { CreateWorkspaceDto } from './dto/create-workspace.dto';
import type { InviteMemberDto } from './dto/invite-member.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly workspacesRepository: WorkspacesRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  create(ownerId: string, dto: CreateWorkspaceDto): Promise<Workspace> {
    return this.workspacesRepository.create(ownerId, dto.name, dto.timezone);
  }

  listMine(userId: string): Promise<Workspace[]> {
    return this.workspacesRepository.listForUser(userId);
  }

  async getOneOrThrow(id: string, userId: string): Promise<Workspace> {
    const workspace = await this.workspacesRepository.findByIdForUser(id, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
    return workspace;
  }

  async listMembers(workspaceId: string, userId: string) {
    await this.getOneOrThrow(workspaceId, userId);
    return this.workspacesRepository.listMembers(workspaceId);
  }

  async inviteMember(workspaceId: string, userId: string, dto: InviteMemberDto) {
    await this.assertCanManageMembers(workspaceId, userId);

    const invitee = await this.usersRepository.findByEmail(dto.email);
    if (!invitee) {
      throw new NotFoundException('No user found for this email');
    }

    return this.workspacesRepository.inviteMember(workspaceId, invitee.id, dto.role);
  }

  private async assertCanManageMembers(workspaceId: string, userId: string): Promise<void> {
    const members = await this.workspacesRepository.listMembers(workspaceId);
    const requester = members.find((member) => member.userId === userId);
    if (!requester || !['OWNER', 'ADMIN'].includes(requester.role)) {
      throw new ForbiddenException('Insufficient permissions on this workspace');
    }
  }
}
