import { apiFetch } from '@/lib/api-client';
import type { GenerateTextInput, GenerateTextOutput } from '@app/types';

export function generateAiText(input: GenerateTextInput): Promise<GenerateTextOutput> {
  return apiFetch<GenerateTextOutput>('/api/ai/generate', { method: 'POST', body: input });
}
