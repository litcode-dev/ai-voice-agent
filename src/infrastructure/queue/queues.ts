import { Queue, Worker } from "bullmq";
import { redis } from "../cache/redis.js";
import { logger } from "../../shared/utils/logger.js";
import type { LeadExtractionService } from "../../application/services/LeadExtractionService.js";

export const leadExtractionQueue = new Queue<{ conversationId: string; organizationId: string }>("lead-extraction", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 2_000 },
    removeOnComplete: 500,
    removeOnFail: 1000,
  },
});

export function startWorkers(leadExtraction: LeadExtractionService) {
  const worker = new Worker(
    "lead-extraction",
    async (job) => leadExtraction.extractForConversation(job.data.conversationId, job.data.organizationId),
    { connection: redis, concurrency: 5 },
  );

  worker.on("failed", (job, error) => logger.error({ jobId: job?.id, error }, "Lead extraction job failed"));
  return [worker];
}
