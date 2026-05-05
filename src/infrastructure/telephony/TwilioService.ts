import twilio from "twilio";
import { env } from "../config/env.js";

export class TwilioService {
  private readonly client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);

  async sendWhatsAppMessage(input: { from: string; to: string; body: string }) {
    return this.client.messages.create({
      from: input.from.startsWith("whatsapp:") ? input.from : `whatsapp:${input.from}`,
      to: input.to.startsWith("whatsapp:") ? input.to : `whatsapp:${input.to}`,
      body: input.body,
    });
  }
}
