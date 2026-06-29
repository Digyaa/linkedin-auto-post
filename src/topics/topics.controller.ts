import { Body, Controller, Get, Param, Post, Inject } from '@nestjs/common';
import { TopicsService } from './topics.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { Queue } from 'bullmq';

@Controller('topics')
export class TopicsController {

  constructor(
    private readonly topicsService: TopicsService,
    @Inject('GENERATE_POST_QUEUE') private generatePostQueue: Queue,
  ) { }

  @Post()
  create(@Body() dto: CreateTopicDto) {
    return this.topicsService.create(dto);
  }

  @Get()
  findAll() {
    return this.topicsService.findAll();
  }

  @Post(':id/generate')
  async generate(@Param('id') id: string) {
    try {
      console.log(`Enqueuing draft generation for topic ID: ${id}`);
      
      // Enqueue job for background processing
      const job = await this.generatePostQueue.add('generate-draft', {
        topicId: Number(id),
      });

      console.log(`Job enqueued with ID: ${job.id} for topic ID: ${id}`);
      
      // Return immediately - no blocking!
      return {
        message: 'Draft generation queued',
        jobId: job.id,
        topicId: Number(id),
      };
    } catch (error) {
      console.error(`Error enqueuing draft generation for topic ID ${id}:`, error);
      throw error;
    }
  }
}