import { IsArray, IsBoolean, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';

export class UpdateMediaDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  altText?: string;

  // null explicitly clears the folder (moves the asset back to the
  // unfiled root) — distinct from omitting the field, which leaves it as-is.
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  folder?: string | null;

  @IsOptional()
  @IsBoolean()
  isFavorite?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];
}
