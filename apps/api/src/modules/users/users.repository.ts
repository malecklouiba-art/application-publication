import { Injectable } from '@nestjs/common';
import type { User } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';

// Fields safe to ever return to a client — excludes passwordHash.
const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  emailVerifiedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type SafeUser = Pick<User, keyof typeof SAFE_USER_SELECT>;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Includes passwordHash — only for internal credential checks (login/register).
  // Never return this value directly from a controller.
  findByEmail(email: string): Promise<User | null> {
    return this.prisma.client.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<SafeUser | null> {
    return this.prisma.client.user.findUnique({ where: { id }, select: SAFE_USER_SELECT });
  }

  create(data: { email: string; name: string; passwordHash: string }): Promise<User> {
    return this.prisma.client.user.create({ data });
  }

  updateProfile(id: string, data: { name?: string; avatarUrl?: string }): Promise<SafeUser> {
    return this.prisma.client.user.update({ where: { id }, data, select: SAFE_USER_SELECT });
  }
}
