import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  PUBLIC_BASE_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).default("postgresql://postgres:postgres@localhost:5432/voice_agents"),
  REDIS_URL: z.string().min(1).default("redis://localhost:6379"),
  JWT_SECRET: z.string().min(32).default("development-only-secret-change-before-production"),
  JWT_EXPIRES_IN_SECONDS: z.coerce.number().default(604800),
  BCRYPT_ROUNDS: z.coerce.number().default(12),
  TWILIO_ACCOUNT_SID: z.string().default(""),
  TWILIO_AUTH_TOKEN: z.string().default(""),
  TWILIO_WEBHOOK_VALIDATE: z.coerce.boolean().default(true),
  OPENAI_API_KEY: z.string().default(""),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_LEAD_MODEL: z.string().default("gpt-4o-mini"),
  DEEPGRAM_API_KEY: z.string().default(""),
  DEEPGRAM_MODEL: z.string().default("nova-2-phonecall"),
  ELEVENLABS_API_KEY: z.string().default(""),
  ELEVENLABS_MODEL: z.string().default("eleven_turbo_v2_5"),
});

export const env = envSchema.parse(process.env);
