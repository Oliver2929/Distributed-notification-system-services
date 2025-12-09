import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTemplateVersionDto {
  @IsString()
  code: string;

  @IsString()
  title: string;

  @IsString()
  html: string;

  @IsOptional()
  @IsInt()
  version?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @Transform(({ value }) => value || {})
  metadata?: Record<string, any>;
}
