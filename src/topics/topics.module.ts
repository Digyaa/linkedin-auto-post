import { Module } from '@nestjs/common';
import { TopicsController } from './topics.controller';
import { TopicsService } from './topics.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from 'src/ai/ai.module';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [PrismaModule, AiModule, QueueModule],
  controllers: [TopicsController],
  providers: [TopicsService],
})
export class TopicsModule {}