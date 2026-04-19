import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { redisClient } from '../redis/redis.client';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async create_user(payload: any) {
    const exists = await this.repo.findOne({
      where: { email: payload.email },
    });

    if (exists) {
      throw new BadRequestException('Email already registered');
    }

    const user = this.repo.create({
      name: payload.name,
      email: payload.email,
      push_token: payload.push_token,
      email_enabled: payload.preferences.email,
      push_enabled: payload.preferences.push,
      password_hash: await bcrypt.hash(payload.password, 10),
    });

    await this.repo.save(user);

    await redisClient.set(
      `user:${user.id}:preferences`,
      JSON.stringify({
        email: user.email_enabled,
        push: user.push_enabled,
      }),
      'EX',
      60 * 60 * 24,
    );

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        preferences: {
          email: user.email_enabled,
          push: user.push_enabled,
        },
      },
      message: 'User created successfully',
      meta: this.empty_meta(),
    };
  }

  async get_user(user_id: string) {
    const cached = await redisClient.get(`user:${user_id}:preferences`);

    if (cached) {
      return {
        id: user_id,
        preferences: JSON.parse(cached),
      };
    }

    const user = await this.repo.findOne({
      where: { id: user_id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const preferences = {
      email: user.email_enabled,
      push: user.push_enabled,
    };

    await redisClient.set(
      `user:${user.id}:preferences`,
      JSON.stringify(preferences),
      'EX',
      60 * 60 * 24,
    );

    return {
      id: user.id,
      email: user.email,
      push_token: user.push_token,
      preferences,
    };
  }

  async update_push_token(user_id: string, push_token: string) {
    const user = await this.repo.findOne({
      where: { id: user_id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.push_token = push_token;
    await this.repo.save(user);

    await redisClient.del(`user:${user_id}:preferences`);

    return {
      success: true,
      message: 'Push token updated',
      meta: this.empty_meta(),
    };
  }

  private empty_meta() {
    return {
      total: 0,
      limit: 0,
      page: 0,
      total_pages: 0,
      has_next: false,
      has_previous: false,
    };
  }
}
