import OpenAI from 'openai';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { AiModel } from '../../../../packages/shared/src/types';

export interface AiCompletionResult {
  content: string;
  tokensUsed: number;
  model: string;
  cost: number;
}

const TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'gpt-4': { input: 0.03, output: 0.06 },
  'gpt-4-turbo-preview': { input: 0.01, output: 0.03 },
  'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
};

class OpenAIService {
  private client: OpenAI | null = null;

  private getClient(): OpenAI {
    if (!this.client) {
      if (!config.ai.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }
      this.client = new OpenAI({ apiKey: config.ai.openaiApiKey });
    }
    return this.client;
  }

  async complete(
    prompt: string,
    model: AiModel = AiModel.GPT4_TURBO,
    options: {
      maxTokens?: number;
      temperature?: number;
      systemPrompt?: string;
    } = {}
  ): Promise<AiCompletionResult> {
    const client = this.getClient();
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (options.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const openaiModel = model.startsWith('claude') ? AiModel.GPT4_TURBO : model;

    const response = await client.chat.completions.create({
      model: openaiModel,
      messages,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
    });

    const usage = response.usage;
    const inputTokens = usage?.prompt_tokens || 0;
    const outputTokens = usage?.completion_tokens || 0;
    const costs = TOKEN_COSTS[openaiModel] || { input: 0.01, output: 0.03 };
    const cost = (inputTokens * costs.input + outputTokens * costs.output) / 1000;

    logger.debug({ message: 'OpenAI completion', model: openaiModel, tokensUsed: usage?.total_tokens });

    return {
      content: response.choices[0]?.message?.content || '',
      tokensUsed: usage?.total_tokens || 0,
      model: openaiModel,
      cost,
    };
  }

  async streamComplete(
    prompt: string,
    model: AiModel = AiModel.GPT4_TURBO,
    onChunk: (chunk: string) => void,
    options: { maxTokens?: number; temperature?: number; systemPrompt?: string } = {}
  ): Promise<void> {
    const client = this.getClient();
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (options.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const stream = await client.chat.completions.create({
      model,
      messages,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) onChunk(delta);
    }
  }
}

export const openaiService = new OpenAIService();
