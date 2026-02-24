import { PrismaClient, ContentType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding database...');

  const org = await prisma.organization.upsert({
    where: { slug: 'demo-organization' },
    update: {},
    create: {
      name: 'Demo Organization',
      slug: 'demo-organization',
      plan: 'PRO',
      settings: {
        defaultTimezone: 'UTC',
        contentApprovalRequired: false,
        autonomousActionsEnabled: true,
        maxMonthlyAiTokens: 2000000,
      },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@mediaforge.ai' },
    update: {},
    create: {
      email: 'admin@mediaforge.ai',
      passwordHash: await bcrypt.hash('Admin123!', 12),
      name: 'Admin User',
      role: 'ORG_ADMIN',
      organizationId: org.id,
    },
  });

  const promptTemplates = [
    {
      name: 'SEO Blog Article',
      description: 'Generate a comprehensive SEO-optimized blog article with proper structure',
      category: ContentType.ARTICLE,
      template: 'Write a comprehensive, SEO-optimized blog article about {{topic}} for {{targetAudience}}. Include an engaging introduction, 5-7 main sections with H2 headings, relevant examples, statistics, and a compelling conclusion with a call-to-action. Focus on the keyword "{{focusKeyword}}" and aim for {{wordCount}} words.',
      variables: [
        { name: 'topic', description: 'The main topic of the article', type: 'text', required: true },
        { name: 'targetAudience', description: 'Who the article is for', type: 'text', required: true },
        { name: 'focusKeyword', description: 'Primary SEO keyword', type: 'text', required: true },
        { name: 'wordCount', description: 'Target word count', type: 'number', required: false, defaultValue: '2000' },
      ],
      aiModel: 'gpt-4-turbo-preview',
      maxTokens: 6000,
      temperature: 0.7,
      isPublic: true,
    },
    {
      name: 'LinkedIn Thought Leadership',
      description: 'Create engaging LinkedIn posts for thought leadership',
      category: ContentType.SOCIAL_POST,
      template: 'Write a LinkedIn thought leadership post about {{insight}} in the {{industry}} industry. Include a personal story or observation, 3-5 key takeaways, and end with an engaging question. Use professional tone, add 3-5 relevant hashtags.',
      variables: [
        { name: 'insight', description: 'The key insight or lesson', type: 'text', required: true },
        { name: 'industry', description: 'Your industry', type: 'text', required: true },
      ],
      aiModel: 'gpt-3.5-turbo',
      maxTokens: 500,
      temperature: 0.8,
      isPublic: true,
    },
    {
      name: 'YouTube Video Script',
      description: 'Create engaging YouTube video scripts with hooks and CTAs',
      category: ContentType.VIDEO_SCRIPT,
      template: 'Create a {{duration}}-minute YouTube video script about {{topic}} targeting {{audience}}. Include: 1) A powerful 15-second hook, 2) Channel intro (30 sec), 3) Main content with 3-5 sections, 4) Engagement prompts (like/subscribe), 5) Strong CTA. Add [VISUAL] notes for B-roll.',
      variables: [
        { name: 'topic', description: 'Video topic', type: 'text', required: true },
        { name: 'audience', description: 'Target audience', type: 'text', required: true },
        { name: 'duration', description: 'Video duration in minutes', type: 'number', required: false, defaultValue: '10' },
      ],
      aiModel: 'gpt-4-turbo-preview',
      maxTokens: 4000,
      temperature: 0.7,
      isPublic: true,
    },
  ];

  for (const template of promptTemplates) {
    await prisma.promptTemplate.upsert({
      where: {
        id: `public-${template.name.toLowerCase().replace(/\s+/g, '-')}`,
      },
      update: {},
      create: {
        id: `public-${template.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...template,
        variables: template.variables,
      },
    });
  }

  console.log(`Seeded: org=${org.id}, admin=${admin.id}`);
  console.log('Database seeding complete!');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
