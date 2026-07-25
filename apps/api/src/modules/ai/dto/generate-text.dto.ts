import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AI_ACTIONS, type AiAction } from '@app/types';
import { SocialPlatform } from '@app/database';

export class GenerateTextDto {
  @IsString()
  workspaceId!: string;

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

  // Looked up server-side and scoped to workspaceId (see AiService) —
  // deliberately not a URL, to keep the ANALYZE_MEDIA fetch from ever being
  // pointed at an attacker-supplied address (SSRF).
  @IsOptional()
  @IsString()
  mediaId?: string;
}
