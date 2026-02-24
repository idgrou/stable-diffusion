import Anthropic from '@anthropic-ai/sdk';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { AiModel } from '../../../../packages/shared/src/types';
import { AiCompletionResult } from './openai.service';

const CLAUDE_TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'claude-3-opus-20240229': { input: 0.015, output: 0.075 },
  'claude-3-sonnet-20240229': { input: 0.003, output: 0.015 },
  'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
};

class ClaudeService {
  private client: Anthropic | null = null;

  private getClient(): Anthropic {
    if (!this.client) {
      if (!config.ai.anthropicApiKey) {
        throw new Error('Anthropic API key not configured');
      }
      this.client = new Anthropic({ apiKey: config.ai.anthropicApiKey });
    }
    return this.client;
  }

  async complete(
    prompt: string,
    model: AiModel = AiModel.CLAUDE3_SONNET,
    options: {
      maxTokens?: number;
      temperature?: number;
      systemPrompt?: string;
    } = {}
  ): Promise<AiCompletionResult> {
    const client = this.getClient();

    const response = await client.messages.create({
      model,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
      system: options.systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    });

    const inputTokens = response.usage.input_tokens;
    const outputTokens = response.usage.output_tokens;
    const costs = CLAUDE_TOKEN_COSTS[model] || { input: 0.003, output: 0.015 };
    const cost = (inputTokens * costs.input + outputTokens * costs.output) / 1000;

    const content = response.content[0];
    const text = content.type === 'text' ? content.text : '';

    logger.debug({ message: 'Claude completion', model, tokensUsed: inputTokens + outputTokens });

    return {
      content: text,
      tokensUsed: inputTokens + outputTokens,
      model,
      cost,
    };
  }

  async streamComplete(
    prompt: string,
    model: AiModel = AiModel.CLAUDE3_SONNET,
    onChunk: (chunk: string) => void,
    options: { maxTokens?: number; temperature?: number; systemPrompt?: string } = {}
  ): Promise<void> {
    const client = this.getClient();

    const stream = await client.messages.stream({
      model,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
      system: options.systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        onChunk(chunk.delta.text);
      }
    }
  }
}

export const claudeService = new ClaudeService();
