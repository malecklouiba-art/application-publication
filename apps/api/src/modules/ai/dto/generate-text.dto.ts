import { IsEnum, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';
import { AI_ACTIONS, type AiAction } from '@app/types';
import { SocialPlatform } from '@app/database';

export class GenerateTextDto {
  @IsEnum(AI_ACTIONS)
  action!: AiAction;

  @IsOptional()
  @IsString()
  @MaxLength(2200)
  text?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  topic?: string;

  @IsOptional()
  @IsEnum(SocialPlatform)
  platform?: SocialPlatform;

  @IsOptional()
  @IsUrl({ require_tld: false })
  mediaUrl?: string;
}
