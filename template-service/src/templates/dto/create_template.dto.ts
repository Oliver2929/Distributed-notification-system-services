import { IsString, IsOptional, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTemplateDto {
  @IsString()
  code: string;

  @IsString()
  title: string;

  @IsString()
  html: string;

  @IsOptional()
  @IsIn(['en', 'fr', 'es', 'pt', 'de'])
  language?: string;

  @IsOptional()
  @Transform(({ value }) => value || {})
  metadata?: Record<string, any>;
}
