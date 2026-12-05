#!/usr/bin/env ts-node
/**
 * 导入 54 个知识点的教学内容到数据库
 *
 * knowledge-points 目录是**扁平**结构：knowledge-points/<slug>/，每个目录 5 个 JSON 文件。
 * subject/grade/semester 全部从 textbook-ref.json 读（权威源）。
 * simUnitId = slug（与 CourseSpec id、teaching-script.simUnitId 一致）。
 *
 * 旧模板目录（无 textbook-ref.json）会被跳过并计入 skipped。
 *
 * 用法: npx tsx scripts/import-knowledge-points.ts
 */

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface KnowledgePoint {
  slug: string;
  simUnitId: string;
  title: string;
  description: string;
  subject: string;
  grade: number;
  semester: number;
  tags: string[];
}

/** 允许导入的 subject 白名单（与教材定位 4 学科对齐） */
const VALID_SUBJECTS = new Set(['physics', 'chemistry', 'biology', 'geography']);

async function main() {
  console.log('🔄 开始导入知识点...');

  const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');

  if (!fs.existsSync(contentDir)) {
    console.error('❌ teaching-content/knowledge-points 目录不存在');
    process.exit(1);
  }

  // 扁平遍历：<contentDir>/<slug>/
  const slugs = fs
    .readdirSync(contentDir)
    .filter((d) => fs.statSync(path.join(contentDir, d)).isDirectory())
    .sort();

  let totalCreated = 0;
  let totalUpdated = 0;
  let skipped = 0;

  for (const slug of slugs) {
    const pointDir = path.join(contentDir, slug);
    const refPath = path.join(pointDir, 'textbook-ref.json');

    if (!fs.existsSync(refPath)) {
      skipped++;
      continue; // 旧模板目录，没有教材溯源文件
    }

    try {
      const textbookRef = JSON.parse(fs.readFileSync(refPath, 'utf-8'));

      // subject 必须在白名单内
      const subject = textbookRef.subject;
      if (!VALID_SUBJECTS.has(subject)) {
        console.warn(`⚠️  跳过 ${slug}: subject "${subject}" 不在 4 学科白名单内`);
        skipped++;
        continue;
      }

      const grade = typeof textbookRef.grade === 'number' ? textbookRef.grade : 10;
      const semester = typeof textbookRef.semester === 'number' ? textbookRef.semester : 1;
      const title = textbookRef.chapterTitle
        ? `${textbookRef.chapter} ${textbookRef.chapterTitle} · ${textbookRef.sectionTitle || ''} | ${slug}`
        : slug;
      const description = `${subject} 知识点: ${slug}`;

      const kp: KnowledgePoint = {
        slug,
        simUnitId: slug,
        title,
        description,
        subject,
        grade,
        semester,
        tags: [subject, `grade${grade}`],
      };

      // 按 simUnitId（= slug）查已存在 → 更新/创建
      const existing = await prisma.courseware.findUnique({ where: { simUnitId: kp.simUnitId } });

      if (existing) {
        await prisma.courseware.update({
          where: { id: existing.id },
          data: {
            title: kp.title,
            description: kp.description,
            subject: kp.subject,
            grade: kp.grade,
            semester: kp.semester,
            tags: kp.tags,
            version: { increment: 1 },
          },
        });
        console.log(`🔄 Updated: ${kp.simUnitId}`);
        totalUpdated++;
      } else {
        const firstTeacher = await prisma.teacher.findFirst();
        if (!firstTeacher) {
          console.error('❌ 没有找到老师账号，请先运行 scripts/init-admin.ts');
          process.exit(1);
        }

        await prisma.courseware.create({
          data: {
            simUnitId: kp.simUnitId,
            title: kp.title,
            description: kp.description,
            subject: kp.subject,
            grade: kp.grade,
            semester: kp.semester,
            tags: kp.tags,
            authorId: firstTeacher.id,
          },
        });
        console.log(`✅ Created: ${kp.simUnitId}`);
        totalCreated++;
      }
    } catch (err) {
      console.error(`❌ Failed to import ${slug}:`, err);
    }
  }

  console.log(`\n✨ 导入完成！新增 ${totalCreated} 个课件、更新 ${totalUpdated} 个；跳过 ${skipped} 个旧模板目录（共 ${slugs.length} 个目录）`);
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error('❌ 导入失败:', err);
  await prisma.$disconnect();
  process.exit(1);
});
