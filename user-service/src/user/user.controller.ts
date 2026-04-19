import { Controller, Post, Get, Patch, Param, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, UpdatePushTokenDto } from './user.dto';

@Controller('/api/v1/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('/')
  create(@Body() dto: CreateUserDto) {
    return this.userService.create_user(dto);
  }

  @Get('/:id')
  get(@Param('id') id: string) {
    return this.userService.get_user(id);
  }

  @Patch('/:id/push-token')
  update_push(@Param('id') id: string, @Body() dto: UpdatePushTokenDto) {
    return this.userService.update_push_token(id, dto.push_token);
  }
}
