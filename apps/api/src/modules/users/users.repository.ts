import { Injectable } from '@nestjs/common';
import type { User } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.client.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.client.user.findUnique({ where: { id } });
  }

  create(data: { email: string; name: string; passwordHash: string }): Promise<User> {
    return this.prisma.client.user.create({ data });
  }

  updateProfile(id: string, data: { name?: string; avatarUrl?: string }): Promise<User> {
    return this.prisma.client.user.update({ where: { id }, data });
  }
}
