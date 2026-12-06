import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Inject } from '@nestjs/common';
import { SimUnitSchema } from '@courseware/core/zod';
import * as fs from 'node:fs';
import * as path from 'node:path';

@Injectable()
export class CoursewareService {
  constructor(@Inject('PRISMA_CLIENT') private prisma: PrismaClient) {}

  /**
   * 从 knowledge-points/<simUnitId>/ 读取真实的 params.schema.json 与 teaching-script.json
   * 铜匠内容已随镜像打包在 /app/packages/teaching-content，前端 ParamPanel / TeachingFlowPanel
   * 直接读 courseware.params / courseware.teachingScript，这里把文件内容附上去即可点亮侧边栏。
   */
  private loadTeachingContent(simUnitId: string): { params: any[]; teachingScript: any[] } {
    const empty = { params: [], teachingScript: [] };
    if (!simUnitId) return empty;
    try {
      // 容器 WORKDIR=/app/packages/teacher-api；本地 dev 也从包根运行，同一相对路径成立
      const dir = path.resolve(process.cwd(), '../teaching-content/knowledge-points', simUnitId);
      let params: any[] = [];
      let teachingScript: any[] = [];
      const schemaPath = path.join(dir, 'params.schema.json');
      if (fs.existsSync(schemaPath)) {
        params = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
      }
      const scriptPath = path.join(dir, 'teaching-script.json');
      if (fs.existsSync(scriptPath)) {
        const script = JSON.parse(fs.readFileSync(scriptPath, 'utf-8'));
        teachingScript = Array.isArray(script?.steps) ? script.steps : [];
      }
      return { params, teachingScript };
    } catch {
      return empty;
    }
  }

  private attachContent<T extends { simUnitId: string }>(cw: T) {
    const { params, teachingScript } = this.loadTeachingContent(cw.simUnitId);
    return { ...cw, params, teachingScript };
  }

  async create(teacherId: string, data: any) {
    const validated = SimUnitSchema.parse(data);
    return this.prisma.courseware.create({
      data: {
        simUnitId: validated.id,
        title: validated.title,
        description: validated.description,
        subject: validated.subject,
        grade: validated.grade,
        semester: validated.semester,
        thumbnail: validated.thumbnail,
        tags: validated.tags,
        authorId: teacherId,
      },
    });
  }

  async findAll(teacherId?: string, query: { subject?: string; grade?: number; page?: number; limit?: number } = {}) {
    // query 参数（?limit=500）是字符串，Prisma 的 take/skip 要整数，必须强转，否则 take:"500" 抛 500
    const subject = query.subject;
    const grade = query.grade != null ? Number(query.grade) : undefined;
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 500;
    const where: any = {};
    if (teacherId) where.authorId = teacherId;
    if (subject) where.subject = subject;
    if (grade) where.grade = grade;
    
    const [items, total] = await Promise.all([
      this.prisma.courseware.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { author: { select: { id: true, name: true } } },
      }),
      this.prisma.courseware.count({ where }),
    ]);
    return { items: items.map(cw => this.attachContent(cw)), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    const courseware = await this.prisma.courseware.findUnique({
      where: { id },
      include: { author: { select: { id: true, name: true, subject: true } } },
    });
    if (!courseware) throw new NotFoundException('Courseware not found');
    return this.attachContent(courseware);
  }

  async update(teacherId: string, id: string, data: any) {
    const courseware = await this.findById(id);
    if (courseware.authorId !== teacherId) throw new ForbiddenException('Not your courseware');
    return this.prisma.courseware.update({
      where: { id },
      data: { ...data, version: { increment: 1 } },
    });
  }

  async publish(teacherId: string, id: string) {
    const courseware = await this.findById(id);
    if (courseware.authorId !== teacherId) throw new ForbiddenException('Not your courseware');
    return this.prisma.courseware.update({
      where: { id },
      data: { isPublished: true, publishedAt: new Date() },
    });
  }

  async delete(teacherId: string, id: string) {
    const courseware = await this.findById(id);
    if (courseware.authorId !== teacherId) throw new ForbiddenException('Not your courseware');
    return this.prisma.courseware.delete({ where: { id } });
  }

  async importFromTemplate(templateId: string, teacherId: string) {
    // 从教学内容模板导入
    const templatePath = `/app/teaching-content/knowledge-points/${templateId}`;
    // 实现模板导入逻辑
    return this.create(teacherId, { simUnitId: templateId });
  }
}