import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PostStatus, PostType, SocialPlatform } from '@app/database';

export class ListPostsQueryDto {
  @IsString()
  workspaceId!: string;

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @IsOptional()
  @IsEnum(PostType)
  type?: PostType;

  @IsOptional()
  @IsEnum(SocialPlatform)
  platform?: SocialPlatform;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
