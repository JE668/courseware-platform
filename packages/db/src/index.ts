// Database package exports
export * from './prisma-client';
export { PrismaClient };

// Re-export Prisma types
import { PrismaClient } from '@prisma/client';

// Export a factory function for creating Prisma clients
export function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
}
