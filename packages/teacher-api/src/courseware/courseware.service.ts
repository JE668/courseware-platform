import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Inject } from '@nestjs/common';
import { SimUnitSchema } from '@courseware/core/zod';

@Injectable()
export class CoursewareService {
  constructor(@Inject('PRISMA_CLIENT') private prisma: PrismaClient) {}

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
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    const courseware = await this.prisma.courseware.findUnique({
      where: { id },
      include: { author: { select: { id: true, name: true, subject: true } } },
    });
    if (!courseware) throw new NotFoundException('Courseware not found');
    return courseware;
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