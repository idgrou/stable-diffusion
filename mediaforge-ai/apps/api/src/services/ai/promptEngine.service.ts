import { AiModel, ContentType, PromptRecommendation, ContentGenerationOptions } from '../../../../packages/shared/src/types';
import { openaiService } from './openai.service';
import { claudeService } from './claude.service';
import { config } from '../../config';

const SYSTEM_PROMPTS: Record<ContentType, string> = {
  [ContentType.ARTICLE]: `You are an expert content writer specializing in SEO-optimized long-form articles. 
Write comprehensive, well-researched articles with proper structure (H1, H2, H3 headings), engaging introductions, 
informative body sections, and compelling conclusions. Include relevant examples, statistics, and actionable insights.
Always aim for 2000+ words when requested. Use a natural, engaging tone that resonates with the target audience.`,

  [ContentType.SOCIAL_POST]: `You are a social media expert who creates highly engaging posts that drive engagement.
Write concise, compelling content tailored to the specific platform's style and character limits.
Use relevant hashtags, emojis when appropriate, and strong calls-to-action.
Focus on creating content that encourages likes, shares, comments, and follows.`,

  [ContentType.VIDEO_SCRIPT]: `You are a professional video scriptwriter. Create engaging, well-paced scripts with clear
scene descriptions, dialogue, and on-screen text suggestions. Structure scripts with a hook, main content, and CTA.
Include timing notes, B-roll suggestions, and music mood recommendations.`,

  [ContentType.EMAIL]: `You are an email marketing specialist. Write compelling email content with attention-grabbing
subject lines, personalized greetings, clear value propositions, and strong CTAs. Follow email best practices
for deliverability, engagement, and conversion optimization.`,

  [ContentType.AD_COPY]: `You are a direct response copywriter specializing in high-converting ad copy.
Write compelling headlines, benefit-focused body copy, and irresistible CTAs. Use proven copywriting frameworks
like AIDA, PAS, or FAB. Focus on emotional triggers and unique value propositions.`,

  [ContentType.IMAGE_PROMPT]: `You are an expert in AI image generation prompts. Create detailed, specific prompts
that produce high-quality, visually striking images. Include style descriptors, lighting, composition, colors,
and technical parameters. Optimize for the target image generation platform.`,
};

class PromptEngineService {
  async enhancePrompt(
    userPrompt: string,
    contentType: ContentType,
    options?: ContentGenerationOptions
  ): Promise<string> {
    const basePrompt = SYSTEM_PROMPTS[contentType] || '';
    let enhanced = userPrompt;

    if (options?.tone) {
      enhanced += `\n\nTone: ${options.tone}`;
    }
    if (options?.targetAudience) {
      enhanced += `\nTarget Audience: ${options.targetAudience}`;
    }
    if (options?.wordCount && contentType === ContentType.ARTICLE) {
      enhanced += `\nWord Count Target: approximately ${options.wordCount} words`;
    }
    if (options?.focusKeyword) {
      enhanced += `\nSEO Focus Keyword: "${options.focusKeyword}" (use naturally throughout the content)`;
    }
    if (options?.includeHashtags && contentType === ContentType.SOCIAL_POST) {
      enhanced += '\nInclude 5-10 relevant hashtags at the end.';
    }
    if (options?.language && options.language !== 'en') {
      enhanced += `\nWrite in: ${options.language}`;
    }

    return enhanced;
  }

  async getRecommendations(
    userPrompt: string,
    contentType: ContentType
  ): Promise<PromptRecommendation[]> {
    const hasAi = config.ai.openaiApiKey || config.ai.anthropicApiKey;
    if (!hasAi) {
      return this.getStaticRecommendations(contentType);
    }

    const analysisPrompt = `Analyze this content generation request and provide 3 specific recommendations to improve it.

Content Type: ${contentType}
User Prompt: "${userPrompt}"

Respond in JSON format with an array of objects, each having:
- type: "clarification" | "enhancement" | "optimization"
- question: (only for clarification type) a specific question to ask
- suggestion: actionable recommendation
- reasoning: why this improves the content
- exampleOutput: brief example of how the improvement looks

Focus on practical, specific improvements that will significantly enhance the output quality.`;

    try {
      const service = config.ai.openaiApiKey ? openaiService : claudeService;
      const result = await service.complete(analysisPrompt, AiModel.GPT35_TURBO, {
        maxTokens: 1000,
        temperature: 0.3,
      });

      const jsonMatch = result.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as PromptRecommendation[];
      }
    } catch {
      // fallthrough to static recommendations
    }

    return this.getStaticRecommendations(contentType);
  }

  private getStaticRecommendations(contentType: ContentType): PromptRecommendation[] {
    const recommendations: Record<ContentType, PromptRecommendation[]> = {
      [ContentType.ARTICLE]: [
        {
          type: 'clarification',
          question: 'Who is your target audience for this article?',
          suggestion: 'Define your target audience to tailor the content appropriately',
          reasoning: 'Knowing the audience helps adjust tone, vocabulary, and depth of explanation',
        },
        {
          type: 'enhancement',
          suggestion: 'Add a specific word count target (e.g., 2500 words) for better SEO performance',
          reasoning: 'Longer articles with 2000+ words tend to rank better in search engines',
        },
        {
          type: 'optimization',
          suggestion: 'Specify a focus keyword to optimize the article for search engines',
          reasoning: 'SEO-focused content with a primary keyword drives organic traffic',
        },
      ],
      [ContentType.SOCIAL_POST]: [
        {
          type: 'clarification',
          question: 'What specific platform is this post for (Twitter, LinkedIn, Instagram)?',
          suggestion: 'Specify the target platform for optimal formatting and character limits',
          reasoning: 'Each platform has different best practices for engagement',
        },
        {
          type: 'enhancement',
          suggestion: 'Include a clear call-to-action (CTA) like "Link in bio" or "Comment below"',
          reasoning: 'Posts with CTAs see 89% more engagement on average',
        },
        {
          type: 'optimization',
          suggestion: 'Request trending hashtags related to your niche for better discoverability',
          reasoning: 'Relevant hashtags can increase post reach by 12-50%',
        },
      ],
      [ContentType.VIDEO_SCRIPT]: [
        {
          type: 'clarification',
          question: 'What is the target video length (1 min, 5 min, 10 min)?',
          suggestion: 'Define video length to properly structure the script pacing',
          reasoning: 'Different lengths require different storytelling approaches',
        },
        {
          type: 'enhancement',
          suggestion: 'Include viewer persona details to personalize the script',
          reasoning: 'Personalized scripts have higher viewer retention rates',
        },
        {
          type: 'optimization',
          suggestion: 'Specify the platform (YouTube, TikTok, Instagram Reels) for format optimization',
          reasoning: 'Platform-specific scripts perform significantly better in algorithm recommendations',
        },
      ],
      [ContentType.EMAIL]: [
        {
          type: 'clarification',
          question: 'What is the primary goal of this email (nurture, convert, announce)?',
          suggestion: 'Define the email goal to optimize subject line and CTA placement',
          reasoning: 'Goal-aligned emails see 3x better conversion rates',
        },
        {
          type: 'enhancement',
          suggestion: 'Add personalization tokens and segment-specific messaging',
          reasoning: 'Personalized emails deliver 6x higher transaction rates',
        },
        {
          type: 'optimization',
          suggestion: 'Request A/B test variants for the subject line',
          reasoning: 'Testing subject lines can improve open rates by 20-30%',
        },
      ],
      [ContentType.AD_COPY]: [
        {
          type: 'clarification',
          question: 'What is the primary pain point or desire you want to address?',
          suggestion: 'Focus on a single pain point or benefit for maximum impact',
          reasoning: 'Focused messaging outperforms broad messaging by 40% in CTR',
        },
        {
          type: 'enhancement',
          suggestion: 'Include social proof elements (numbers, testimonials, results)',
          reasoning: 'Social proof increases conversion rates by up to 270%',
        },
        {
          type: 'optimization',
          suggestion: 'Specify the ad platform (Facebook, Google, LinkedIn) for format compliance',
          reasoning: 'Platform-optimized ads see better Quality Scores and lower CPCs',
        },
      ],
      [ContentType.IMAGE_PROMPT]: [
        {
          type: 'clarification',
          question: 'What art style are you going for (photorealistic, illustration, 3D render)?',
          suggestion: 'Define the visual style for consistent, on-brand imagery',
          reasoning: 'Style specification significantly impacts image quality and brand consistency',
        },
        {
          type: 'enhancement',
          suggestion: 'Add lighting and mood descriptors (golden hour, dramatic, moody)',
          reasoning: 'Lighting descriptions dramatically improve image quality and atmosphere',
        },
        {
          type: 'optimization',
          suggestion: 'Include aspect ratio and resolution requirements for the target platform',
          reasoning: 'Proper dimensions ensure images display correctly across all platforms',
        },
      ],
    };

    return recommendations[contentType] || [];
  }

  getSystemPrompt(contentType: ContentType): string {
    return SYSTEM_PROMPTS[contentType] || '';
  }

  async complete(
    prompt: string,
    model: AiModel,
    options: {
      maxTokens?: number;
      temperature?: number;
      systemPrompt?: string;
    } = {}
  ) {
    const isClaude = model.startsWith('claude');
    const hasOpenAi = !!config.ai.openaiApiKey;
    const hasClaude = !!config.ai.anthropicApiKey;

    if (isClaude && hasClaude) {
      return claudeService.complete(prompt, model, options);
    }
    if (!isClaude && hasOpenAi) {
      return openaiService.complete(prompt, model, options);
    }
    if (hasOpenAi) {
      return openaiService.complete(prompt, AiModel.GPT4_TURBO, options);
    }
    if (hasClaude) {
      return claudeService.complete(prompt, AiModel.CLAUDE3_SONNET, options);
    }

    return {
      content: `[DEMO MODE] Generated content for: "${prompt.slice(0, 100)}..."\n\nThis is a demonstration response. Configure your OpenAI or Anthropic API keys to generate real content.`,
      tokensUsed: 0,
      model: 'demo',
      cost: 0,
    };
  }
}

export const promptEngineService = new PromptEngineService();
