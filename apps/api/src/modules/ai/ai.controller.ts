import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { GenerateTextDto } from './dto/generate-text.dto';
import type { GenerateTextOutput } from '@app/types';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate')
  async generate(@Body() dto: GenerateTextDto): Promise<GenerateTextOutput> {
    const result = await this.aiService.generate(dto);
    return { result };
  }
}
