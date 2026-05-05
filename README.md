# AI Voice Agent — SaaS Backend

A multi-tenant SaaS backend that powers AI-driven voice agents over phone calls. Businesses can create customisable agents, assign Twilio phone numbers to them, and have real-time conversations transcribed by Deepgram, reasoned by OpenAI, and spoken back by ElevenLabs — all with automatic lead extraction after every call.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [API Reference](#api-reference)
- [WebSocket Protocol](#websocket-protocol)
- [Docker](#docker)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)

---

## Features

- 🏢 **Multi-tenant** — organisations, users, and agents are fully isolated
- 📞 **Real-time voice calls** — Twilio Media Streams over WebSocket
- 🎙️ **Speech-to-text** — Deepgram Nova-2 streaming transcription
- 🤖 **AI reasoning** — OpenAI GPT-4o (configurable model) with conversation context
- 🔊 **Text-to-speech** — ElevenLabs Turbo streaming synthesis
- 🧲 **Lead extraction** — async BullMQ job extracts name, phone, intent & urgency from every call
- 🔐 **JWT authentication** — secure, organisation-scoped access tokens
- 🛡️ **Twilio webhook validation** — cryptographic signature verification
- ⚡ **Rate limiting** — per-route Redis-backed limits
- 📊 **Usage tracking** — token and duration events per conversation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ (ESM) |
| Framework | [Hono](https://hono.dev/) + `@hono/node-server` |
| Language | TypeScript 5 |
| Database | PostgreSQL via [Prisma](https://www.prisma.io/) |
| Cache / Queue | Redis via [ioredis](https://github.com/redis/ioredis) + [BullMQ](https://bullmq.io/) |
| Telephony | [Twilio](https://www.twilio.com/) (Voice, Media Streams) |
| STT | [Deepgram](https://deepgram.com/) Nova-2 |
| LLM | [OpenAI](https://platform.openai.com/) GPT-4o |
| TTS | [ElevenLabs](https://elevenlabs.io/) Turbo v2.5 |
| Auth | JWT via [jose](https://github.com/panva/jose) + bcrypt |
| Logging | [Pino](https://getpino.io/) |
| Testing | [Vitest](https://vitest.dev/) |

---

## Architecture

The codebase follows **Clean Architecture** principles with three clear layers:

```
src/
├── domain/          # Interfaces & repository contracts (no dependencies)
├── application/     # Use-case services (depend only on domain)
├── infrastructure/  # Concrete implementations (DB, AI, queue, …)
└── interfaces/      # HTTP routes, WebSocket handlers, middleware
```

### Call Flow

```
Twilio PSTN call
      │
      ▼
POST /webhooks/twilio/voice          ← Twilio webhook (TwiML response)
      │  (Connect to Media Stream)
      ▼
WS  /ws/twilio/voice                 ← WebSocket upgrade
      │
      ├─► Deepgram (STT)  ─► ConversationEngine ─► OpenAI (LLM)
      │                                               │
      └─◄──────── ElevenLabs (TTS) ◄─────────────────┘
                       │
                  Audio → Twilio → caller
                       │
              [call ends] → BullMQ job → LeadExtractionService
```

---

## Prerequisites

- Node.js ≥ 20
- PostgreSQL ≥ 15
- Redis ≥ 7
- Twilio account with a purchased phone number
- OpenAI API key
- Deepgram API key
- ElevenLabs API key

---

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/litcode-dev/ai-voice-agent.git
cd ai-voice-agent
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and fill in all required values
```

### 3. Set up the database

```bash
npm run prisma:migrate     # run migrations
npm run prisma:generate    # generate Prisma client
```

### 4. Start the dev server

```bash
npm run dev
```

The server starts on `http://localhost:3000` (or the `PORT` you set).

To expose your local server to Twilio webhooks during development, use [ngrok](https://ngrok.com/) or [Twilio Dev Phone](https://www.twilio.com/docs/labs/dev-phone):

```bash
ngrok http 3000
```

Set `PUBLIC_BASE_URL` to the generated HTTPS URL and configure it as your Twilio voice webhook.

---

## Environment Variables

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` \| `production` |
| `PORT` | HTTP server port (default `3000`) |
| `PUBLIC_BASE_URL` | Publicly accessible base URL (used in TwiML) |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | 64-byte random secret for signing JWTs |
| `JWT_EXPIRES_IN_SECONDS` | Token lifetime in seconds (default `604800` = 7 days) |
| `BCRYPT_ROUNDS` | bcrypt cost factor (default `12`) |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID (`ACxxx…`) |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token |
| `TWILIO_WEBHOOK_VALIDATE` | `true` to enforce signature validation |
| `OPENAI_API_KEY` | OpenAI API key |
| `OPENAI_MODEL` | Chat model (e.g. `gpt-4o-mini`) |
| `OPENAI_LEAD_MODEL` | Model used for lead extraction |
| `DEEPGRAM_API_KEY` | Deepgram API key |
| `DEEPGRAM_MODEL` | Deepgram model (e.g. `nova-2-phonecall`) |
| `ELEVENLABS_API_KEY` | ElevenLabs API key |
| `ELEVENLABS_MODEL` | ElevenLabs model (e.g. `eleven_turbo_v2_5`) |

See [`.env.example`](.env.example) for the full template.

---

## Database

Prisma manages all migrations. Key models:

| Model | Description |
|---|---|
| `Organization` | Tenant root — owns all other resources |
| `User` | Member of an organisation |
| `Agent` | Voice agent configuration (prompt, voice, goals, tone) |
| `PhoneNumber` | Twilio number linked to an agent |
| `Conversation` | A single call session with metrics |
| `ConversationMessage` | Individual turns in the conversation |
| `Lead` | Extracted lead data from a completed call |
| `UsageEvent` | Token / duration billing events |

```bash
npm run prisma:migrate   # apply pending migrations
npm run prisma:generate  # regenerate Prisma client after schema changes
```

---

## API Reference

All endpoints (except `/health`, `/docs/*`, `/auth/*`, and `/webhooks/*`) require a `Bearer` token in the `Authorization` header.

**Interactive Documentation:** Swagger UI is available at `/docs`.

### Auth

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new organisation + admin user |
| `POST` | `/auth/login` | Obtain a JWT |

### Agents

| Method | Path | Description |
|---|---|---|
| `GET` | `/agents` | List all agents for the organisation |
| `POST` | `/agents` | Create a new agent |
| `GET` | `/agents/:id` | Get agent details |
| `PATCH` | `/agents/:id` | Update an agent |
| `DELETE` | `/agents/:id` | Delete an agent |

### Resources

| Method | Path | Description |
|---|---|---|
| `GET` | `/conversations` | List conversations |
| `GET` | `/conversations/:id` | Get conversation + messages |
| `GET` | `/leads` | List extracted leads |
| `GET` | `/numbers` | List phone numbers |

### Webhooks

| Method | Path | Description |
|---|---|---|
| `POST` | `/webhooks/twilio/voice` | Twilio voice webhook (TwiML) |
| `POST` | `/webhooks/twilio/status` | Twilio call status callback |

### Health

```
GET /health  →  { "ok": true, "service": "ai-voice-agent-saas-backend" }
```

---

## WebSocket Protocol

Twilio connects to `wss://<PUBLIC_BASE_URL>/ws/twilio/voice` and streams bidirectional audio.

The server:
1. Pipes inbound µ-law audio to Deepgram for streaming transcription
2. On utterance end, sends the transcript to `ConversationEngine` → OpenAI
3. Streams the LLM reply to ElevenLabs for synthesis
4. Sends the resulting audio back to Twilio in real time

---

## Docker

The project ships with a multi-stage `Dockerfile` and two Compose files:

| File | Purpose |
|---|---|
| `Dockerfile` | Multi-stage build (`builder` → `production`) using `node:20-slim` |
| `docker-compose.yml` | Local development with hot-reload, PostgreSQL 16 & Redis 7 |
| `docker-compose.prod.yml` | Production — slim image, no DB ports exposed externally |
| `.dockerignore` | Keeps the build context lean |

> **Note:** The `Dockerfile` installs `openssl` via `apt-get` in both stages. This is required by Prisma on `node:20-slim`, which ships without OpenSSL by default.

### Local development

```bash
# 1. Build the image
docker compose build

# 2. Start app + PostgreSQL + Redis
docker compose up -d

# 3. Run DB migrations (first time, or after schema changes)
docker compose exec app pnpm run prisma:migrate

# Tail logs
docker compose logs -f app

# Stop and remove containers
docker compose down
```

The `src/` directory is bind-mounted so `tsx watch` picks up file changes without rebuilding the image.

### Production

```bash
# Build & start production containers
docker compose -f docker-compose.prod.yml up -d --build

# Apply migrations (run once after first deploy, or after schema changes)
docker compose -f docker-compose.prod.yml exec app \
  pnpm run prisma:migrate

# Tear down
docker compose -f docker-compose.prod.yml down
```

### Build the image standalone

```bash
# Development image
docker build --target builder -t ai-voice-agent:dev .

# Production image
docker build --target production -t ai-voice-agent:latest .
```

---

## Running Tests

```bash
pnpm test           # run once
pnpm run test:watch # watch mode
```

Unit tests live in `tests/unit/` and cover `ConversationEngine` and `PromptBuilder`.

---

## Project Structure

```
ai-voice-agent/
├── prisma/
│   └── schema.prisma              # Database schema
├── src/
│   ├── app.ts                     # Hono app factory
│   ├── server.ts                  # Entry point (HTTP + WS server)
│   ├── domain/
│   │   └── repositories/          # Repository interfaces
│   ├── application/
│   │   ├── dto/                   # Zod request schemas
│   │   └── services/              # Use-case services
│   │       ├── AgentService.ts
│   │       ├── AuthService.ts
│   │       ├── ConversationEngine.ts
│   │       ├── LeadExtractionService.ts
│   │       ├── PromptBuilder.ts
│   │       └── SessionManager.ts
│   ├── infrastructure/
│   │   ├── ai/                    # OpenAI, Deepgram, ElevenLabs clients
│   │   ├── cache/                 # Redis client
│   │   ├── config/                # env validation, DI container
│   │   ├── db/                    # Prisma client singleton
│   │   ├── queue/                 # BullMQ queues & workers
│   │   ├── repositories/          # Prisma repository implementations
│   │   ├── security/              # JWT, bcrypt, Twilio signature
│   │   └── telephony/             # Twilio client & TwiML helpers
│   ├── interfaces/
│   │   ├── http/
│   │   │   ├── middleware/        # Auth, error handler, rate limit
│   │   │   ├── routes/            # HTTP route handlers
│   │   │   └── webhooks/          # Twilio webhook handlers
│   │   └── ws/
│   │       └── twilioVoiceSocket.ts  # Real-time voice WebSocket
│   └── shared/
│       ├── errors/                # AppError base class
│       └── utils/                 # Logger
└── tests/
    └── unit/
```

---

## License

MIT © [Litcode](https://litcode.dev)
