import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { GeminiClient } from './gemini.client';
import { MediaModule } from '../media/media.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';

@Module({
  imports: [MediaModule, WorkspacesModule],
  controllers: [AiController],
  providers: [AiService, GeminiClient],
})
export class AiModule {}
