import { PrismaClient } from '@prisma/client';

// Global Prisma client instance for development
declare global {
  // eslint-disable-next-line no-var -- TS 要求 global 增强必须用 var（const 无法在运行时赋值）
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export default prisma;
