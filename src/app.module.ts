import { Module } from '@nestjs/common'
import { HealthModule } from './health/health.module.js'
import { SecurityModule } from './security/security.module.js'
import { AdminModule } from './admin/admin.module.js'
import { BlogModule } from './blog/blog.module.js'

@Module({
  imports: [HealthModule, SecurityModule, AdminModule, BlogModule],
})
export class AppModule {}
