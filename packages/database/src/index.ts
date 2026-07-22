import { PrismaClient } from '@prisma/client';

declare global {
  var __prisma__: PrismaClient | undefined;
}

// Reuse a single PrismaClient instance across hot reloads / lambda warm starts.
export const prisma = globalThis.__prisma__ ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma__ = prisma;
}

export * from '@prisma/client';
