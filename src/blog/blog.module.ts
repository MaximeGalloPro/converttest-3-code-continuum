import { Module } from '@nestjs/common'
import { BlogController } from './blog.controller.js'
import { PrismaService } from '../common/prisma.service.js'

@Module({
  controllers: [BlogController],
  providers: [PrismaService],
})
export class BlogModule {}
