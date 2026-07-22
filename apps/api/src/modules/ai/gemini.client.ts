import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GoogleGenAI } from '@google/genai';

export interface InlineImage {
  mimeType: string;
  data: string; // base64
}

@Injectable()
export class GeminiClient {
  private readonly apiKey: string;
  private readonly model: string;
  private clientPromise: Promise<GoogleGenAI> | null = null;

  constructor(config: ConfigService) {
    this.apiKey = config.get<string>('gemini.apiKey', '');
    this.model = config.get<string>('gemini.model', 'gemini-2.5-flash');
  }

  async generateText(prompt: string, image?: InlineImage): Promise<string> {
    const client = await this.getClient();

    const parts: Array<{ text: string } | { inlineData: InlineImage }> = [{ text: prompt }];
    if (image) {
      parts.push({ inlineData: image });
    }

    const response = await client.models.generateContent({
      model: this.model,
      contents: [{ role: 'user', parts }],
    });

    const text = response.text;
    if (!text) {
      throw new ServiceUnavailableException('Gemini returned an empty response');
    }

    return text.trim();
  }

  // Lazy + dynamic import: @google/genai is an ESM package whose CJS interop
  // trips up on a transitive dependency (zod) under pnpm's strict linking —
  // a native dynamic import() resolves it correctly where require() can't.
  // This also means the app boots fine with no Gemini key configured at all.
  private async getClient(): Promise<GoogleGenAI> {
    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'GOOGLE_GEMINI_API_KEY is not configured — get a key at https://aistudio.google.com/apikey',
      );
    }

    this.clientPromise ??= import('@google/genai').then(
      ({ GoogleGenAI }) => new GoogleGenAI({ apiKey: this.apiKey }),
    );
    return this.clientPromise;
  }
}
