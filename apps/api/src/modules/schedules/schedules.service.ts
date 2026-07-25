import { Injectable, NotFoundException } from '@nestjs/common';
import { SchedulesRepository } from './schedules.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import { PublishQueueService } from '../publish/publish-queue.service';
import type { ListSchedulesQueryDto } from './dto/list-schedules-query.dto';
import type { RescheduleDto } from './dto/reschedule.dto';

@Injectable()
export class SchedulesService {
  constructor(
    private readonly schedulesRepository: SchedulesRepository,
    private readonly workspacesRepository: WorkspacesRepository,
    private readonly publishQueue: PublishQueueService,
  ) {}

  async list(userId: string, query: ListSchedulesQueryDto) {
    await this.assertWorkspaceAccess(query.workspaceId, userId);
    return this.schedulesRepository.listInRange(
      query.workspaceId,
      query.from ? new Date(query.from) : undefined,
      query.to ? new Date(query.to) : undefined,
    );
  }

  // Backs the calendar's drag-and-drop rescheduling.
  async reschedule(postId: string, workspaceId: string, userId: string, dto: RescheduleDto) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const schedule = await this.schedulesRepository.findByPostId(postId, workspaceId);
    if (!schedule) {
      throw new NotFoundException('Schedule not found for this post');
    }
    const updated = await this.schedulesRepository.reschedule(
      postId,
      new Date(dto.scheduledAt),
      dto.timezone,
    );
    await this.publishQueue.schedule(postId, updated.scheduledAt);
    return updated;
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
