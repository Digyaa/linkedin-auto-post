import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { TopicsModule } from './topics/topics.module';
import { AiModule } from './ai/ai.module';
import { QueueModule } from './queue/queue.module';
import { DraftsModule } from './drafts/drafts.module';

@Module({
  imports: [PrismaModule, TopicsModule, AiModule, QueueModule, DraftsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
