import { BadRequestException, Injectable } from '@nestjs/common';
import { PLATFORM_LABELS, type AiAction } from '@app/types';
import { GeminiClient, type InlineImage } from './gemini.client';
import type { GenerateTextDto } from './dto/generate-text.dto';

@Injectable()
export class AiService {
  constructor(private readonly gemini: GeminiClient) {}

  async generate(dto: GenerateTextDto): Promise<string> {
    if (dto.action === 'ANALYZE_MEDIA') {
      if (!dto.mediaUrl) {
        throw new BadRequestException('mediaUrl is required for the ANALYZE_MEDIA action');
      }
      const image = await this.fetchImageAsInlineData(dto.mediaUrl);
      const prompt = buildAnalyzeMediaPrompt(dto.text);
      return this.gemini.generateText(prompt, image);
    }

    if (dto.action === 'OPTIMIZE_FOR_PLATFORM' && !dto.platform) {
      throw new BadRequestException('platform is required for the OPTIMIZE_FOR_PLATFORM action');
    }

    if (dto.action !== 'GENERATE_IDEAS' && !dto.text) {
      throw new BadRequestException(`text is required for the ${dto.action} action`);
    }

    const prompt = buildPrompt(dto.action, dto);
    return this.gemini.generateText(prompt);
  }

  private async fetchImageAsInlineData(url: string): Promise<InlineImage> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new BadRequestException(`Could not fetch media at ${url}`);
    }

    const mimeType = response.headers.get('content-type') ?? 'image/jpeg';
    const buffer = Buffer.from(await response.arrayBuffer());
    return { mimeType, data: buffer.toString('base64') };
  }
}

const RESPONSE_FORMAT_INSTRUCTION =
  'Réponds uniquement avec le résultat demandé, en français, sans guillemets ni explication autour.';

function buildPrompt(action: Exclude<AiAction, 'ANALYZE_MEDIA'>, dto: GenerateTextDto): string {
  switch (action) {
    case 'GENERATE_CAPTION':
      return `Tu es un expert en réseaux sociaux. Génère une légende engageante pour une publication à partir de ce contexte : "${dto.text ?? dto.topic}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'ADD_HASHTAGS':
      return `Ajoute une liste de 5 à 10 hashtags pertinents à la fin de cette légende, sans modifier le reste du texte : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'REWRITE':
      return `Réécris cette légende en gardant le même sens mais avec une formulation différente : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'OPTIMIZE_FOR_PLATFORM':
      return `Adapte cette légende pour ${PLATFORM_LABELS[dto.platform!]}, en respectant le ton et les codes typiques de ce réseau : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'GENERATE_IDEAS':
      return `Génère 5 idées de publications originales sur le thème suivant : "${dto.topic ?? dto.text}". Présente-les sous forme de liste à puces courtes, en français.`;
    case 'TONE_FUNNIER':
      return `Réécris cette légende avec un ton plus drôle et léger, sans perdre le message principal : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'TONE_PROFESSIONAL':
      return `Réécris cette légende avec un ton plus professionnel et soigné : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
    case 'SHORTEN':
      return `Raccourcis cette légende en gardant l'essentiel du message, en 1 à 2 phrases maximum : "${dto.text}". ${RESPONSE_FORMAT_INSTRUCTION}`;
  }
}

function buildAnalyzeMediaPrompt(extraInstruction?: string): string {
  const base =
    'Analyse cette image et propose une légende pertinente et engageante pour une publication sur les réseaux sociaux.';
  const extra = extraInstruction ? ` Contexte additionnel : "${extraInstruction}".` : '';
  return `${base}${extra} ${RESPONSE_FORMAT_INSTRUCTION}`;
}
