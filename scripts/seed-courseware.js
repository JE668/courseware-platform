/**
 * 把 229 个知识点模板灌进 Courseware 表，挂到现有管理员账号下。
 * 运行环境：teacher-api 容器内（有 @prisma/client + teaching-content + DATABASE_URL）。
 * 幂等：按 simUnitId+authorId upsert，重跑不重复。
 * 用法: node scripts/seed-courseware.js
 */
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const CONTENT_DIR = '/app/packages/teaching-content/knowledge-points';
// subject 统一成英文 slug（core Subject 类型），避免中文/英文混存导致前端分组分裂。
// 老 knowledge-points 有 97 条用中文(化学/物理/生物/地理)，132 条用英文，这里归一化。
const SUBJECT_MAP = {
  '化学': 'chemistry', '物理': 'physics', '生物': 'biology', '地理': 'geography',
  '数学': 'math', '语文': 'chinese', '英语': 'english',
};
const normalizeSubject = (s) => SUBJECT_MAP[s] || s;
// Prisma Courseware.subject 无枚举约束，统一存英文 slug，前端按 slug 显示中文标签。
const TITLE_FALLBACK = '知识点课件';

async function main() {
  const teacher = await prisma.teacher.findFirst();
  if (!teacher) {
    console.error('[seed] ❌ 库里没有 Teacher 账号，请先通过初始化页建号');
    process.exit(1);
  }
  console.log(`[seed] 挂到账号: ${teacher.email} (${teacher.id})`);

  if (!fs.existsSync(CONTENT_DIR)) {
    console.error(`[seed] ❌ 找不到模板目录 ${CONTENT_DIR}`);
    process.exit(1);
  }

  const slugs = fs.readdirSync(CONTENT_DIR).filter((s) => {
    const p = path.join(CONTENT_DIR, s);
    return fs.existsSync(path.join(p, 'textbook-ref.json'));
  });

  let created = 0;
  let skipped = 0;
  for (const slug of slugs) {
    try {
      const ref = JSON.parse(
        fs.readFileSync(path.join(CONTENT_DIR, slug, 'textbook-ref.json'), 'utf-8'),
      );
      const title = ref.sectionTitle || ref.chapterTitle || slug;
      const description = ref.quote || `${ref.publisher || ''} ${ref.chapterTitle || ''} ${ref.sectionTitle || ''}`.trim() || TITLE_FALLBACK;
      // simUnitId 非 unique 约束，按 simUnitId+authorId 查重避免重复 seed
      const existing = await prisma.courseware.findFirst({
        where: { simUnitId: slug, authorId: teacher.id },
      });
      const data = {
        simUnitId: slug,
        title,
        description,
        subject: normalizeSubject(ref.subject),
        grade: typeof ref.grade === 'number' ? ref.grade : 10,
        semester: typeof ref.semester === 'number' ? ref.semester : 1,
        tags: [ref.publisher, ref.chapterTitle].filter(Boolean),
      };
      if (existing) {
        await prisma.courseware.update({ where: { id: existing.id }, data });
      } else {
        await prisma.courseware.create({ data: { ...data, isPublished: true, authorId: teacher.id } });
      }
      created++;
    } catch (e) {
      skipped++;
      console.warn(`[seed] ⚠️  跳过 ${slug}: ${e.message}`);
    }
  }
  const total = await prisma.courseware.count();
  console.log(`[seed] ✅ 处理 ${created} 条 (跳过 ${skipped})，Courseware 表现共 ${total} 条`);
}

main()
  .catch((e) => {
    console.error('[seed] ❌ 失败:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
