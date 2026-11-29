#!/usr/bin/env ts-node
/**
 * 备份数据库和上传文件
 * 
 * 用法: npx ts-node scripts/backup.ts [output-dir]
 * 例: npx ts-node scripts/backup.ts ./backups
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

async function main() {
  const [, , outputDir = './backups'] = process.argv;
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const backupDir = path.resolve(outputDir, `backup-${timestamp}`);
  
  fs.mkdirSync(backupDir, { recursive: true });
  
  console.log(`📦 开始备份到: ${backupDir}`);
  
  // 1. 备份 PostgreSQL 数据库
  console.log('🗄️  备份数据库...');
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/courseware';
  const dumpFile = path.join(backupDir, 'database.sql');
  
  try {
    execSync(`pg_dump "${dbUrl}" > "${dumpFile}"`, { stdio: 'inherit' });
    console.log('✅ 数据库备份完成');
  } catch (err) {
    console.error('❌ 数据库备份失败:', err);
  }
  
  // 2. 备份上传文件（如果有）
  const uploadsDir = path.resolve(__dirname, '../packages/teacher-api/uploads');
  if (fs.existsSync(uploadsDir)) {
    console.log('📁 备份上传文件...');
    const uploadsBackup = path.join(backupDir, 'uploads');
    fs.cpSync(uploadsDir, uploadsBackup, { recursive: true });
    console.log('✅ 上传文件备份完成');
  }
  
  // 3. 创建压缩包
  console.log('🗜️  创建压缩包...');
  const archiveName = `courseware-backup-${timestamp}.tar.gz`;
  const archivePath = path.resolve(outputDir, archiveName);
  
  try {
    execSync(`tar -czf "${archivePath}" -C "${path.dirname(backupDir)}" "${path.basename(backupDir)}"`, { stdio: 'inherit' });
    console.log(`✅ 压缩包创建: ${archivePath}`);
    
    // 删除临时目录
    fs.rmSync(backupDir, { recursive: true });
  } catch (err) {
    console.error('❌ 压缩失败:', err);
  }
  
  // 4. 清理旧备份（保留最近 30 个）
  console.log('🧹 清理旧备份...');
  const backups = fs.readdirSync(outputDir)
    .filter(f => f.startsWith('courseware-backup-') && f.endsWith('.tar.gz'))
    .map(f => ({ name: f, time: fs.statSync(path.join(outputDir, f)).mtime }))
    .sort((a, b) => b.time.getTime() - a.time.getTime());
  
  for (const backup of backups.slice(30)) {
    fs.unlinkSync(path.join(outputDir, backup.name));
    console.log(`🗑️  删除旧备份: ${backup.name}`);
  }
  
  console.log('\n✨ 备份完成！');
}

main().catch((err) => {
  console.error('❌ 备份失败:', err);
  process.exit(1);
});
