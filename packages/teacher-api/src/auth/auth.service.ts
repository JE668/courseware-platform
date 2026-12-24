import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    private jwtService: JwtService
  ) {}

  async register(data: {
    email: string;
    password: string;
    name: string;
    role: 'teacher' | 'student';
    subject?: string;
    grade?: number;
  }) {
    const existing =
      (await this.prisma.teacher.findUnique({ where: { email: data.email } })) ||
      (await this.prisma.student.findUnique({ where: { email: data.email } }));
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, 12);

    if (data.role === 'teacher') {
      const teacher = await this.prisma.teacher.create({
        data: {
          email: data.email,
          passwordHash,
          name: data.name,
          subject: data.subject,
          grade: data.grade,
        },
      });
      return this.generateTokens(
        teacher.id,
        'teacher',
        teacher.name,
        teacher.subject ?? undefined,
        teacher.grade ?? undefined
      );
    } else {
      const student = await this.prisma.student.create({
        data: { email: data.email, passwordHash, name: data.name, grade: data.grade },
      });
      return this.generateTokens(
        student.id,
        'student',
        student.name,
        undefined,
        student.grade ?? undefined
      );
    }
  }

  async login(email: string, password: string) {
    let user: any = await this.prisma.teacher.findUnique({ where: { email } });
    let role: 'teacher' | 'student' = 'teacher';
    if (!user) {
      user = await this.prisma.student.findUnique({ where: { email } });
      role = 'student';
    }
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const subject = role === 'teacher' ? (user as any).subject : undefined;
    const grade = user.grade;
    return this.generateTokens(user.id, role, user.name, subject, grade ?? undefined);
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, { secret: process.env.JWT_SECRET });
      if (payload.type !== 'refresh') throw new Error();

      let user: any;
      if (payload.role === 'teacher') {
        user = await this.prisma.teacher.findUnique({ where: { id: payload.sub } });
      } else {
        user = await this.prisma.student.findUnique({ where: { id: payload.sub } });
      }
      if (!user) throw new UnauthorizedException('User not found');

      const subject = payload.role === 'teacher' ? (user as any).subject : undefined;
      const grade = user.grade;
      return this.generateTokens(
        user.id,
        payload.role as 'teacher' | 'student',
        user.name,
        subject,
        grade ?? undefined
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateUser(userId: string, role: string) {
    if (role === 'teacher') {
      return this.prisma.teacher.findUnique({ where: { id: userId } });
    }
    return this.prisma.student.findUnique({ where: { id: userId } });
  }

  /** 首次运行：是否还没有任何教师/管理员账号（决定是否显示初始化设置页）。 */
  async isSetupNeeded(): Promise<boolean> {
    const count = await this.prisma.teacher.count();
    return count === 0;
  }

  /**
   * 首次运行：创建初始管理员。仅在数据库中没有任何教师时允许，
   * 一旦第一个管理员存在，此入口即永久关闭（公网环境安全）。
   */
  async setupFirstAdmin(data: {
    email: string;
    password: string;
    name: string;
    subject?: string;
    grade?: number;
  }) {
    const count = await this.prisma.teacher.count();
    if (count > 0) throw new ConflictException('Setup already completed');

    const passwordHash = await bcrypt.hash(data.password, 12);
    const teacher = await this.prisma.teacher.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        subject: data.subject,
        grade: data.grade,
        role: 'admin',
      },
    });
    return this.generateTokens(
      teacher.id,
      'teacher',
      teacher.name,
      teacher.subject ?? undefined,
      teacher.grade ?? undefined
    );
  }

  private generateTokens(
    userId: string,
    role: 'teacher' | 'student',
    name: string,
    subject?: string,
    grade?: number
  ) {
    const payload = { sub: userId, role, name, subject, grade };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(
      { ...payload, type: 'refresh' },
      { expiresIn: '30d' }
    );
    return { accessToken, refreshToken, user: { id: userId, role, name, subject, grade } };
  }
}
