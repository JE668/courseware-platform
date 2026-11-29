import { Module } from '@nestjs/common';
import { CoursewareController } from './courseware.controller';
import { CoursewareService } from './courseware.service';

@Module({
  controllers: [CoursewareController],
  providers: [CoursewareService],
  exports: [CoursewareService],
})
export class CoursewareModule {}
