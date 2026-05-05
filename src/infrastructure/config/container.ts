import { redis } from "../cache/redis.js";
import { AiService } from "../ai/AiService.js";
import { DeepgramService } from "../ai/DeepgramService.js";
import { ElevenLabsService } from "../ai/ElevenLabsService.js";
import { TwilioService } from "../telephony/TwilioService.js";
import { PrismaAgentRepository } from "../repositories/PrismaAgentRepository.js";
import { PrismaAuthRepository } from "../repositories/PrismaAuthRepository.js";
import { PrismaConversationRepository } from "../repositories/PrismaConversationRepository.js";
import { PrismaLeadRepository } from "../repositories/PrismaLeadRepository.js";
import { PrismaPhoneNumberRepository } from "../repositories/PrismaPhoneNumberRepository.js";
import { AuthService } from "../../application/services/AuthService.js";
import { AgentService } from "../../application/services/AgentService.js";
import { SessionManager } from "../../application/services/SessionManager.js";
import { ConversationEngine } from "../../application/services/ConversationEngine.js";
import { LeadExtractionService } from "../../application/services/LeadExtractionService.js";

const authRepository = new PrismaAuthRepository();
const agentRepository = new PrismaAgentRepository();
const conversationRepository = new PrismaConversationRepository();
const leadRepository = new PrismaLeadRepository();
const phoneNumberRepository = new PrismaPhoneNumberRepository();

const ai = new AiService();

export const container = {
  repositories: {
    auth: authRepository,
    agents: agentRepository,
    conversations: conversationRepository,
    leads: leadRepository,
    numbers: phoneNumberRepository,
  },
  services: {
    auth: new AuthService(authRepository),
    agents: new AgentService(agentRepository),
    sessions: new SessionManager(redis),
    engine: new ConversationEngine(conversationRepository, ai),
    leadExtraction: new LeadExtractionService(conversationRepository, leadRepository, ai),
    ai,
    deepgram: new DeepgramService(),
    elevenLabs: new ElevenLabsService(),
    twilio: new TwilioService(),
  },
};
