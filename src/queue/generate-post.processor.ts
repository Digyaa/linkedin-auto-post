import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { Logger } from '@nestjs/common';

export interface GeneratePostJobData {
  topicId: number;
}

@Processor('generate-post')
export class GeneratePostProcessor extends WorkerHost {
  private readonly logger = new Logger(GeneratePostProcessor.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {
    super();
  }

  async process(job: Job<GeneratePostJobData>) {
    if (job.name === 'generate-draft') {
      return this.handleGenerateDraft(job);
    }
  }

  private async handleGenerateDraft(job: Job<GeneratePostJobData>) {
    const { topicId } = job.data;
    this.logger.log(`Starting AI draft generation for topic ID: ${topicId}`);

    try {
      // Step 1: Fetch topic from database
      const topic = await this.prisma.topic.findUnique({
        where: { id: topicId },
      });

      if (!topic) {
        this.logger.error(`Topic not found for ID: ${topicId}`);
        throw new Error(`Topic not found for ID: ${topicId}`);
      }

      this.logger.log(`Found topic: ${topic.title}`);

      // Step 2: Create initial draft record with GENERATING status
      const draft = await this.prisma.draft.create({
        data: {
          topicId,
          status: 'GENERATING',
        },
      });

      this.logger.log(`Created draft record with ID: ${draft.id}`);

      // Step 3: Generate AI content
      this.logger.log('Calling AI service to generate content...');
      const aiStartTime = Date.now();
      
      const generatedContent = await this.aiService.generateLinkedinPost(
        topic.title,
        topic.details as string[],
      );

      const aiEndTime = Date.now();
      const aiResponseTime = aiEndTime - aiStartTime;

      this.logger.log(`AI generation completed. Content length: ${generatedContent.length}, Time taken: ${aiResponseTime}ms`);

      // Step 4: Update draft with generated content and response time
      await this.prisma.draft.update({
        where: { id: draft.id },
        data: {
          content: generatedContent,
          status: 'COMPLETED',
          aiResponseTime: aiResponseTime,
        },
      });

      this.logger.log(`Draft generation completed successfully for topic ID: ${topicId}`);
      
      return {
        draftId: draft.id,
        topicId,
        status: 'COMPLETED',
      };

    } catch (error) {
      this.logger.error(`Failed to generate draft for topic ID: ${topicId}`, error);
      
      // Try to update any existing draft to FAILED status
      try {
        await this.prisma.draft.updateMany({
          where: { 
            topicId,
            status: 'GENERATING',
          },
          data: { status: 'FAILED' },
        });
      } catch (updateError) {
        this.logger.error('Failed to update draft status to FAILED', updateError);
      }

      throw error;
    }
  }
}
