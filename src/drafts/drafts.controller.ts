import { Controller, Get, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('drafts')
export class DraftsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.draft.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const draft = await this.prisma.draft.findUnique({
      where: { id: Number(id) },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
            details: true,
          },
        },
      },
    });

    if (!draft) {
      throw new Error('Draft not found');
    }

    return draft;
  }

  @Get('topic/:topicId')
  async findByTopic(@Param('topicId') topicId: string) {
    return this.prisma.draft.findMany({
      where: { topicId: Number(topicId) },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }
}
