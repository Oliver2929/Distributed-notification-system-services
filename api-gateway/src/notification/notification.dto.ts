import {
  IsEnum,
  IsUUID,
  IsString,
  IsInt,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export enum NotificationType {
  email = 'email',
  push = 'push',
}

class UserDataDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  link: string;

  @ApiProperty({ required: false })
  @IsOptional()
  meta?: Record<string, any>;
}

export class CreateNotificationDto {
  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  notification_type: NotificationType;

  @ApiProperty()
  @IsUUID()
  user_id: string;

  @ApiProperty()
  @IsString()
  template_code: string;

  @ApiProperty()
  @ValidateNested()
  @Type(() => UserDataDto)
  variables: UserDataDto;

  @ApiProperty()
  @IsString()
  request_id: string;

  @ApiProperty()
  @IsInt()
  priority: number;

  @ApiProperty({ required: false })
  @IsOptional()
  metadata?: Record<string, any>;
}
