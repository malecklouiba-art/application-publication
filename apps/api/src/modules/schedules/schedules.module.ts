import { Module } from '@nestjs/common';
import { SchedulesController } from './schedules.controller';
import { SchedulesService } from './schedules.service';
import { SchedulesRepository } from './schedules.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { PublishModule } from '../publish/publish.module';

@Module({
  imports: [WorkspacesModule, PublishModule],
  controllers: [SchedulesController],
  providers: [SchedulesService, SchedulesRepository],
})
export class SchedulesModule {}
