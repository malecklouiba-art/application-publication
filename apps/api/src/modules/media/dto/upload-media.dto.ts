import { IsOptional, IsString } from 'class-validator';

export class UploadMediaDto {
  @IsString()
  workspaceId!: string;

  @IsOptional()
  @IsString()
  altText?: string;

  @IsOptional()
  @IsString()
  folder?: string;
}
