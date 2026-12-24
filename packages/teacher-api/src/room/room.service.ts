import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { PrismaClient } from '@prisma/client';

@Injectable()
export class RoomService {
  constructor(@Inject('PRISMA_CLIENT') private prisma: PrismaClient) {}

  /**
   * 学生免登录入房：校验教室存在且未结束，签发短时（30 分钟）student JWT。
   * 该 JWT 仅用于连接 /ws 同步与查询课件，不含任何教师会话信息。
   */
  async studentJoin(roomId: string, jwtService: JwtService) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { courseware: true },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.status === 'ended' || room.endedAt) {
      throw new ForbiddenException('Room has ended');
    }

    const expiresIn = 30 * 60; // 30 分钟（秒）
    const token = jwtService.sign(
      {
        sub: 'anon-' + roomId.slice(0, 8),
        role: 'student',
        name: '学生',
        roomId,
      },
      { expiresIn }
    );

    return {
      room: {
        id: room.id,
        status: room.status,
        coursewareId: room.coursewareId,
        currentParams: room.currentParams,
        cameraState: room.cameraState,
        annotations: room.annotations,
      },
      courseware: room.courseware,
      token,
      expiresIn,
    };
  }
  async create(teacherId: string, data: { coursewareId: string }) {
    const courseware = await this.prisma.courseware.findUnique({
      where: { id: data.coursewareId },
    });
    if (!courseware) throw new NotFoundException('Courseware not found');

    return this.prisma.room.create({
      data: {
        coursewareId: data.coursewareId,
        teacherId,
        currentParams: {},
        annotations: [],
      },
    });
  }

  async findAll(
    teacherId?: string,
    query: { status?: string; page?: number; limit?: number } = {}
  ) {
    const { status, page = 1, limit = 20 } = query;
    const where: any = {};
    if (teacherId) where.teacherId = teacherId;
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.room.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { courseware: true, teacher: { select: { id: true, name: true } } },
      }),
      this.prisma.room.count({ where }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string, userId?: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: { courseware: true, teacher: true },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (userId && room.teacherId !== userId) {
      throw new ForbiddenException('Not a participant of this room');
    }
    return room;
  }

  async updateParams(roomId: string, teacherId: string, params: Record<string, any>) {
    const room = await this.findById(roomId, teacherId);
    if (room.teacherId !== teacherId)
      throw new ForbiddenException('Only teacher can update params');

    return this.prisma.room.update({
      where: { id: roomId },
      data: { currentParams: params },
    });
  }

  async updateCamera(roomId: string, userId: string, camera: any) {
    await this.findById(roomId, userId);
    return this.prisma.room.update({ where: { id: roomId }, data: { cameraState: camera } });
  }

  async addAnnotation(roomId: string, userId: string, annotation: any) {
    const room = await this.findById(roomId, userId);
    const annotations = [
      ...(room.annotations as any[]),
      { ...annotation, userId, timestamp: Date.now() },
    ];
    return this.prisma.room.update({ where: { id: roomId }, data: { annotations } });
  }

  async startSession(roomId: string, teacherId: string) {
    const room = await this.findById(roomId, teacherId);
    if (room.teacherId !== teacherId) throw new ForbiddenException('Only teacher can start');

    const session = await this.prisma.session.create({
      data: { roomId, teacherId },
    });
    return session;
  }

  async endSession(roomId: string, teacherId: string) {
    const room = await this.findById(roomId, teacherId);
    if (room.teacherId !== teacherId) throw new ForbiddenException('Only teacher can end');

    await this.prisma.room.update({ where: { id: roomId }, data: { endedAt: new Date() } });
    const session = await this.prisma.session.findFirst({ where: { roomId, endedAt: null } });
    if (session) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: { endedAt: new Date(), replayData: room.annotations as any },
      });
    }
    return { ended: true };
  }

  async getReplay(roomId: string, userId: string) {
    const room = await this.findById(roomId, userId);
    const session = await this.prisma.session.findFirst({
      where: { roomId },
      orderBy: { startedAt: 'desc' },
    });
    return session?.replayData || room.annotations;
  }
}
