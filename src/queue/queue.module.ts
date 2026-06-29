import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { GeneratePostProcessor } from './generate-post.processor';
import { QueueController } from './queue.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    BullModule.registerQueue({
      name: 'generate-post',
    }),
    PrismaModule,
    AiModule,
  ],
  controllers: [QueueController],
  providers: [
    GeneratePostProcessor,
    {
      provide: 'GENERATE_POST_QUEUE',
      useFactory: () => new Queue('generate-post', {
        connection: new Redis({
          host: 'localhost',
          port: 6379,
        }),
        defaultJobOptions: {
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
    },
  ],
  exports: ['GENERATE_POST_QUEUE'],
})
export class QueueModule {}
