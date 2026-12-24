import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { CoursewareService } from './courseware.service.js';

@ApiTags('courseware')
@ApiBearerAuth()
@Controller('courseware')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoursewareController {
  constructor(private service: CoursewareService) {}

  @Post()
  @Roles('teacher')
  @ApiOperation({ summary: '创建课件' })
  async create(@CurrentUser() user: any, @Body() body: any) {
    return this.service.create(user.sub, body);
  }

  @Get()
  @Roles('teacher', 'student')
  @ApiOperation({ summary: '获取课件列表' })
  async findAll(@CurrentUser() user: any, @Query() query: any) {
    return this.service.findAll(user.role === 'teacher' ? user.sub : undefined, query);
  }

  @Get(':id')
  @Roles('teacher', 'student')
  @ApiOperation({ summary: '获取课件详情' })
  async findById(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @Roles('teacher')
  @ApiOperation({ summary: '更新课件' })
  async update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    return this.service.update(user.sub, id, body);
  }

  @Post(':id/publish')
  @Roles('teacher')
  @ApiOperation({ summary: '发布课件' })
  async publish(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.publish(user.sub, id);
  }

  @Delete(':id')
  @Roles('teacher')
  @ApiOperation({ summary: '删除课件' })
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.delete(user.sub, id);
  }

  @Post('import/:templateId')
  @Roles('teacher')
  @ApiOperation({ summary: '从模板导入课件' })
  async importFromTemplate(@CurrentUser() user: any, @Param('templateId') templateId: string) {
    return this.service.importFromTemplate(templateId, user.sub);
  }
}
