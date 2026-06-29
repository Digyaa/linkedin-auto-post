import { Module } from '@nestjs/common';
import { DraftsController } from './drafts.controller';
import { DraftStatusController } from './draft-status.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DraftsController, DraftStatusController],
})
export class DraftsModule {}
