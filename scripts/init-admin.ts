#!/usr/bin/env ts-node
/**
 * 初始化管理员/教师账号
 * 
 * 用法: npx ts-node scripts/init-admin.ts <email> <password> <name> [subject] [grade]
 * 例: npx ts-node scripts/init-admin.ts teacher@example.com password123 "张老师" physics 11
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const [, , email, password, name, subject, grade] = process.argv;
  
  if (!email || !password || !name) {
    console.error('Usage: ts-node init-admin.ts <email> <password> <name> [subject] [grade]');
    process.exit(1);
  }
  
  if (!email.includes('@')) {
    console.error('❌ 无效的邮箱格式');
    process.exit(1);
  }
  
  if (password.length < 8) {
    console.error('❌ 密码至少 8 位');
    process.exit(1);
  }
  
  const existing = await prisma.teacher.findUnique({ where: { email } });
  if (existing) {
    console.log('⚠️ 该邮箱已注册，更新密码...');
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.teacher.update({
      where: { email },
      data: { passwordHash, name, subject: subject || null, grade: grade ? parseInt(grade) : null },
    });
    console.log('✅ 密码已更新');
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    const teacher = await prisma.teacher.create({
      data: { email, passwordHash, name, subject: subject || null, grade: grade ? parseInt(grade) : null },
    });
    console.log(`✅ 创建教师账号: ${teacher.email} (${teacher.name})`);
  }
  
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error('❌ 初始化失败:', err);
  await prisma.$disconnect();
  process.exit(1);
});
