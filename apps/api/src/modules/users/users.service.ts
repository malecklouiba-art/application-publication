import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '@app/database';
import { UsersRepository } from './users.repository';
import type { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async getById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  updateProfile(id: string, dto: UpdateProfileDto): Promise<User> {
    return this.usersRepository.updateProfile(id, dto);
  }
}
