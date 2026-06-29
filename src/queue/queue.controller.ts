import { Controller, Get, Inject } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Worker } from 'bullmq';

@Controller('queue')
export class QueueController {
  constructor(
    @Inject('GENERATE_POST_QUEUE') private generatePostQueue: Queue,
  ) {}

  @Get('status')
  async getQueueStatus() {
    const waiting = await this.generatePostQueue.getWaiting();
    const active = await this.generatePostQueue.getActive();
    const completed = await this.generatePostQueue.getCompleted();
    const failed = await this.generatePostQueue.getFailed();

    return {
      queue: 'generate-post',
      counts: {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
      },
      jobs: {
        waiting: waiting.map(job => ({
          id: job.id,
          data: job.data,
          addedOn: new Date(job.timestamp).toISOString(),
        })),
        active: active.map(job => ({
          id: job.id,
          data: job.data,
          startedOn: job.processedOn ? new Date(job.processedOn).toISOString() : null,
        })),
        completed: completed.slice(-10).map(job => ({
          id: job.id,
          data: job.data,
          finishedOn: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
        })),
        failed: failed.slice(-10).map(job => ({
          id: job.id,
          data: job.data,
          failedOn: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
          error: job.failedReason,
        })),
      },
    };
  }

  @Get('job/:jobId')
  async getJobStatus(@Inject('GENERATE_POST_QUEUE') queue: Queue, jobId: string) {
    const job = await queue.getJob(jobId);
    
    if (!job) {
      return { error: 'Job not found' };
    }

    return {
      id: job.id,
      name: job.name,
      data: job.data,
      status: await job.getState(),
      progress: job.progress,
      createdOn: new Date(job.timestamp).toISOString(),
      processedOn: job.processedOn ? new Date(job.processedOn).toISOString() : null,
      finishedOn: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
      failedReason: job.failedReason,
    };
  }
}
