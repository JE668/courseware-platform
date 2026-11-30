import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoomService } from './room.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('room')
@ApiBearerAuth()
@Controller('rooms')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoomController {
  constructor(private service: RoomService) {}

  @Post()
  @Roles('teacher')
  @ApiOperation({ summary: '创建教室' })
  async create(@CurrentUser() user: any, @Body() body: { coursewareId: string }) {
    return this.service.create(user.sub, body);
  }

  @Get()
  @Roles('teacher')
  @ApiOperation({ summary: '获取教室列表' })
  async findAll(@CurrentUser() user: any, @Query() query: any) {
    return this.service.findAll(user.sub, query);
  }

  @Get(':id')
  @Roles('teacher')
  @ApiOperation({ summary: '获取教室详情' })
  async findById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.findById(id, user.sub);
  }

  @Put(':id/params')
  @Roles('teacher')
  @ApiOperation({ summary: '更新仿真参数' })
  async updateParams(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, any>) {
    return this.service.updateParams(id, user.sub, body);
  }

  @Put(':id/camera')
  @Roles('teacher')
  @ApiOperation({ summary: '更新相机状态' })
  async updateCamera(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    return this.service.updateCamera(id, user.sub, body);
  }

  @Post(':id/annotations')
  @Roles('teacher')
  @ApiOperation({ summary: '添加标注' })
  async addAnnotation(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    return this.service.addAnnotation(id, user.sub, body);
  }

  @Post(':id/start')
  @Roles('teacher')
  @ApiOperation({ summary: '开始课堂' })
  async startSession(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.startSession(id, user.sub);
  }

  @Post(':id/end')
  @Roles('teacher')
  @ApiOperation({ summary: '结束课堂' })
  async endSession(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.endSession(id, user.sub);
  }

  @Get(':id/replay')
  @Roles('teacher')
  @ApiOperation({ summary: '获取回放数据' })
  async getReplay(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.getReplay(id, user.sub);
  }
}