#!/usr/bin/env ts-node
/**
 * 导入 54 个知识点的教学内容到数据库
 * 
 * 用法: npx ts-node scripts/import-knowledge-points.ts
 */

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface KnowledgePoint {
  id: string;
  simUnitId: string;
  title: string;
  description: string;
  subject: string;
  grade: number;
  semester: number;
  params: any[];
  teachingScript: any[];
  questions: any[];
  textbookRef: any;
}

async function main() {
  console.log('🔄 开导入 54 个知识点...');
  
  const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');
  
  if (!fs.existsSync(contentDir)) {
    console.error('❌ teaching-content/knowledge-points 目录不存在');
    process.exit(1);
  }
  
  const subjects = ['physics', 'chemistry', 'biology', 'geography'];
  let totalImported = 0;
  
  for (const subject of subjects) {
    const subjectDir = path.join(contentDir, subject);
    if (!fs.existsSync(subjectDir)) continue;
    
    const chapters = fs.readdirSync(subjectDir).filter(d => fs.statSync(path.join(subjectDir, d)).isDirectory());
    
    for (const chapter of chapters) {
      const chapterDir = path.join(subjectDir, chapter);
      const points = fs.readdirSync(chapterDir).filter(d => fs.statSync(path.join(chapterDir, d)).isDirectory());
      
      for (const point of points) {
        const pointDir = path.join(chapterDir, point);
        
        try {
          // 读取四个 JSON 文件
          const params = JSON.parse(fs.readFileSync(path.join(pointDir, 'params.schema.json'), 'utf-8')).params;
          const teachingScript = JSON.parse(fs.readFileSync(path.join(pointDir, 'teaching-script.json'), 'utf-8'));
          const questions = JSON.parse(fs.readFileSync(path.join(pointDir, 'questions.json'), 'utf-8'));
          const textbookRef = JSON.parse(fs.readFileSync(path.join(pointDir, 'textbook-ref.json'), 'utf-8'));
          
          const kp: KnowledgePoint = {
            id: point,
            simUnitId: `${subject}_${chapter}_${point}`,
            title: textbookRef.chapter ? `${textbookRef.chapter}.${textbookRef.section} ${point}` : point,
            description: `${subject} 知识点: ${point}`,
            subject,
            grade: textbookRef.grade || 10,
            semester: textbookRef.semester || 1,
            params,
            teachingScript,
            questions,
            textbookRef,
          };
          
          // 检查是否已存在
          const existing = await prisma.courseware.findUnique({ where: { simUnitId: kp.simUnitId } });
          
          if (existing) {
            // 更新
            await prisma.courseware.update({
              where: { id: existing.id },
              data: {
                title: kp.title,
                description: kp.description,
                subject: kp.subject,
                grade: kp.grade,
                semester: kp.semester,
                tags: [kp.subject, `grade${kp.grade}`],
                version: { increment: 1 },
              },
            });
            console.log(`🔄 Updated: ${kp.simUnitId}`);
          } else {
            // 创建 - 需要指定 authorId，这里用第一个老师
            const firstTeacher = await prisma.teacher.findFirst();
            if (!firstTeacher) {
              console.error('❌ 没有找到老师账号，请先运行 init-admin');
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
                tags: [kp.subject, `grade${kp.grade}`],
                authorId: firstTeacher.id,
              },
            });
            console.log(`✅ Created: ${kp.simUnitId}`);
            totalImported++;
          }
        } catch (err) {
          console.error(`❌ Failed to import ${point}:`, err);
        }
      }
    }
  }
  
  console.log(`\n✨ 导入完成！新增 ${totalImported} 个课件`);
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error('❌ 导入失败:', err);
  await prisma.$disconnect();
  process.exit(1);
});
