import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { SchedulesService } from './schedules.service';
import { ListSchedulesQueryDto } from './dto/list-schedules-query.dto';
import { RescheduleDto } from './dto/reschedule.dto';

@UseGuards(JwtAuthGuard)
@Controller('schedules')
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: ListSchedulesQueryDto) {
    return this.schedulesService.list(user.id, query);
  }

  @Patch(':postId')
  reschedule(
    @Param('postId') postId: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RescheduleDto,
  ) {
    return this.schedulesService.reschedule(postId, workspaceId, user.id, dto);
  }
}
