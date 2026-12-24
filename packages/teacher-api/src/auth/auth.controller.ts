import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { AuthService } from './auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('setup-status')
  @ApiOperation({ summary: '查询是否需要初始化（是否还没有任何教师账号）' })
  @ApiResponse({ status: 200, description: '返回是否需要首次设置' })
  async setupStatus() {
    return { needed: await this.authService.isSetupNeeded() };
  }

  @Post('setup-first')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '首次运行：创建初始管理员（仅当还没有教师账号时生效）' })
  @ApiResponse({ status: 200, description: '创建成功并返回 token' })
  @ApiResponse({ status: 409, description: '已完成初始化，不允许重复创建' })
  async setupFirst(
    @Body()
    body: {
      email: string;
      password: string;
      name: string;
      subject?: string;
      grade?: number;
    }
  ) {
    return this.authService.setupFirstAdmin(body);
  }

  @Post('register')
  @ApiOperation({ summary: '注册账号' })
  @ApiResponse({ status: 201, description: '注册成功' })
  @ApiResponse({ status: 409, description: '邮箱已注册' })
  async register(
    @Body()
    body: {
      email: string;
      password: string;
      name: string;
      role: 'teacher' | 'student';
      subject?: string;
      grade?: number;
    }
  ) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  @ApiResponse({ status: 401, description: '凭证无效' })
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新Access Token' })
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refresh(body.refreshToken);
  }
}
