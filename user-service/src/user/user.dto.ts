import { IsEmail, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserPreferenceDto {
  @ApiProperty()
  @IsBoolean()
  email: boolean;

  @ApiProperty()
  @IsBoolean()
  push: boolean;
}

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  push_token?: string;

  @ApiProperty()
  preferences: UserPreferenceDto;

  @ApiProperty()
  @IsString()
  password: string;
}

export class UpdatePushTokenDto {
  @ApiProperty()
  @IsString()
  push_token: string;
}
