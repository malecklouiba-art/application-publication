import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { MediaService } from './media.service';
import { UpdateMediaDto } from './dto/update-media.dto';
import { UploadMediaDto } from './dto/upload-media.dto';

@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.mediaService.upload(file, user.id, dto);
  }

  @Get()
  list(
    @Query('workspaceId') workspaceId: string,
    @Query('folder') folder: string | undefined,
    @Query('search') search: string | undefined,
    @Query('favorite') favorite: string | undefined,
    @Query('tagId') tagId: string | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.mediaService.list(workspaceId, user.id, {
      folder,
      search,
      tagId,
      favorite: favorite === 'true',
    });
  }

  @Get('folders')
  listFolders(@Query('workspaceId') workspaceId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.mediaService.listFolders(workspaceId, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateMediaDto,
  ) {
    return this.mediaService.update(id, workspaceId, user.id, dto);
  }

  @Delete(':id')
  delete(
    @Param('id') id: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.mediaService.delete(id, workspaceId, user.id);
  }
}
