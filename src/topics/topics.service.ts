import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { AiService } from 'src/ai/ai.service';

@Injectable()
export class TopicsService {

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async create(dto: CreateTopicDto) {

    return this.prisma.topic.create({
      data: {
        title: dto.title,
        details: dto.details,
      },
    });
  }

  async findAll() {
    return this.prisma.topic.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
  async generateDraft(id: number) {
  console.log('Topics Service: Starting draft generation for topic ID:', id);

  const topic = await this.prisma.topic.findUnique({
    where: { id },
  });

  if (!topic) {
    console.error('Topics Service: Topic not found for ID:', id);
    throw new Error('Topic not found');
  }

  console.log('Topics Service: Found topic:', topic.title);
  console.log('Topics Service: Topic details:', topic.details);

  try {
    const result = await this.aiService.generateLinkedinPost(
      topic.title,
      topic.details as string[],
    );
    console.log('Topics Service: Successfully generated draft for topic ID:', id);
    return result;
  } catch (error) {
    console.error('Topics Service: Error generating draft for topic ID:', id, error);
    throw error;
  }
}
}