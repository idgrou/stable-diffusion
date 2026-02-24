# MediaForge AI 🚀

A comprehensive SaaS platform for automated social media management and content creation powered by AI.

## Features

- **AI Content Generation** — 2000+ word articles, social posts, video scripts, email newsletters, ad copy using GPT-4 and Claude 3
- **Prompt Engineering Studio** — Professional prompt enhancement with AI-powered recommendations and clarifying questions
- **Social Account Management** — Connect and manage Twitter/X, LinkedIn, Facebook, Instagram, YouTube, TikTok accounts
- **AI Automation Agents** — 24/7 autonomous agents for affiliate marketing, news curation, community management, SEO, and traffic generation
- **Campaign Management** — AI-generated marketing strategies, automated weekly/monthly campaigns
- **Unified Inbox** — All social comments, mentions, DMs in one place with sentiment analysis and auto-reply rules
- **Content Calendar** — Schedule posts across all platforms with optimal timing
- **Analytics Dashboard** — Cross-platform metrics, engagement tracking, AI token usage
- **SEO Optimization** — Keyword tracking, meta tag generation, content optimization
- **Multi-tenant Architecture** — Organization-level isolation, role-based access control
- **Subscription Plans** — Free, Starter, Pro, Agency, Enterprise tiers

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Database**: PostgreSQL via Prisma ORM
- **Queue/Cache**: Redis + Bull
- **AI**: OpenAI GPT-4 + Anthropic Claude 3
- **Auth**: JWT with refresh token rotation

## Quick Start

### Prerequisites
- Node.js 20+
- Docker + Docker Compose (for PostgreSQL & Redis)

### 1. Clone and install dependencies

```bash
cd mediaforge-ai
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your API keys and configuration
```

### 3. Start infrastructure

```bash
docker compose up postgres redis -d
```

### 4. Initialize database

```bash
cd apps/api
npx prisma migrate dev --name init
npm run db:seed
```

### 5. Start development servers

```bash
cd ../..
npm run dev
```

The API runs on http://localhost:3001 and the web UI on http://localhost:3000.

### Default credentials (after seeding)
- Email: `admin@mediaforge.ai`
- Password: `Admin123!`

## Project Structure

```
mediaforge-ai/
├── apps/
│   ├── api/          # Express backend
│   │   └── src/
│   │       ├── config/         # Configuration
│   │       ├── middleware/     # Auth, rate limiting, error handling
│   │       ├── routes/         # API route handlers
│   │       ├── services/       # Business logic
│   │       │   ├── ai/         # OpenAI + Claude integration
│   │       │   ├── content/    # Content generation
│   │       │   ├── social/     # Social media management
│   │       │   ├── agent/      # Automation agents
│   │       │   ├── campaign/   # Campaign management
│   │       │   └── analytics/  # Analytics
│   │       ├── queues/         # Bull job queues
│   │       └── prisma/         # Database schema & seed
│   ├── web/          # React frontend
│   │   └── src/
│   │       ├── components/     # Reusable UI components
│   │       ├── pages/          # Page components
│   │       ├── services/       # API client functions
│   │       └── stores/         # Zustand state management
│   └── worker/       # Background job processors
└── packages/
    └── shared/       # Shared TypeScript types
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/auth/register | Register new user + organization |
| POST | /api/v1/auth/login | Login |
| POST | /api/v1/auth/refresh | Refresh tokens |
| GET | /api/v1/auth/me | Get current user |
| POST | /api/v1/content/generate | Generate AI content |
| GET | /api/v1/content | List content |
| POST | /api/v1/content/recommendations | Get prompt recommendations |
| GET | /api/v1/social/accounts | List social accounts |
| POST | /api/v1/social/accounts/connect | Connect social account |
| POST | /api/v1/social/posts/schedule | Schedule a post |
| GET | /api/v1/social/inbox | Unified inbox |
| POST | /api/v1/agents | Create automation agent |
| GET | /api/v1/agents | List agents |
| POST | /api/v1/agents/:id/start | Start agent |
| POST | /api/v1/campaigns | Create campaign |
| GET | /api/v1/analytics/dashboard | Dashboard metrics |
| GET | /api/v1/organization | Organization details |

## Deployment

```bash
# Build all apps
npm run build

# Docker deployment
docker compose up -d
```

## License

MIT
