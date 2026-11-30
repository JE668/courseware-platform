import { Module } from '@nestjs/common';
import { CoursewareController } from './courseware.controller.js';
import { CoursewareService } from './courseware.service.js';

@Module({
  controllers: [CoursewareController],
  providers: [CoursewareService],
  exports: [CoursewareService],
})
export class CoursewareModule {}
