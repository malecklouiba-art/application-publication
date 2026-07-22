import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PostStatus, PostType } from '@app/database';

export class ListPostsQueryDto {
  @IsString()
  workspaceId!: string;

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @IsOptional()
  @IsEnum(PostType)
  type?: PostType;
}
