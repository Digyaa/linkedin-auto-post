import { Controller, Get, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('draft-status')
export class DraftStatusController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('topic/:topicId/latest')
  async getLatestDraftStatus(@Param('topicId') topicId: string) {
    const latestDraft = await this.prisma.draft.findFirst({
      where: { topicId: Number(topicId) },
      orderBy: { createdAt: 'desc' },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!latestDraft) {
      return {
        topicId: Number(topicId),
        status: 'NO_DRAFT',
        message: 'No draft found for this topic',
        isCompleted: false,
        data: null,
      };
    }

    const response = {
      topicId: Number(topicId),
      draftId: latestDraft.id,
      status: latestDraft.status,
      message: this.getStatusMessage(latestDraft.status),
      isCompleted: latestDraft.status === 'COMPLETED',
      hasFailed: latestDraft.status === 'FAILED',
      isGenerating: latestDraft.status === 'GENERATING',
      createdAt: latestDraft.createdAt,
      updatedAt: latestDraft.updatedAt,
      aiResponseTime: latestDraft.aiResponseTime, // Time in milliseconds
      data: null as any,
    };

    if (latestDraft.status === 'COMPLETED' && latestDraft.content) {
      response.data = {
        content: latestDraft.content,
        contentLength: latestDraft.content.length,
        preview: latestDraft.content.substring(0, 200) + (latestDraft.content.length > 200 ? '...' : ''),
      };
    }

    return response;
  }

  @Get(':draftId')
  async getDraftStatus(@Param('draftId') draftId: string) {
    const draft = await this.prisma.draft.findUnique({
      where: { id: Number(draftId) },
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
      return {
        draftId: Number(draftId),
        status: 'NOT_FOUND',
        message: 'Draft not found',
        isCompleted: false,
        data: null,
      };
    }

    const response = {
      draftId: Number(draftId),
      topicId: draft.topicId,
      status: draft.status,
      message: this.getStatusMessage(draft.status),
      isCompleted: draft.status === 'COMPLETED',
      hasFailed: draft.status === 'FAILED',
      isGenerating: draft.status === 'GENERATING',
      createdAt: draft.createdAt,
      updatedAt: draft.updatedAt,
      topic: draft.topic,
      aiResponseTime: draft.aiResponseTime, // Time in milliseconds
      data: null as any,
    };

    if (draft.status === 'COMPLETED' && draft.content) {
      response.data = {
        content: draft.content,
        contentLength: draft.content.length,
        preview: draft.content.substring(0, 200) + (draft.content.length > 200 ? '...' : ''),
      };
    }

    return response;
  }

  private getStatusMessage(status: string): string {
    switch (status) {
      case 'GENERATING':
        return 'AI is currently generating your draft...';
      case 'COMPLETED':
        return 'Draft generation completed successfully!';
      case 'FAILED':
        return 'Draft generation failed. Please try again.';
      default:
        return 'Unknown status';
    }
  }
}
