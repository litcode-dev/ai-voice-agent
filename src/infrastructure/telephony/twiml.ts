import twilio from "twilio";
import { env } from "../config/env.js";

export function voiceStreamTwiml(conversationId: string): string {
  const response = new twilio.twiml.VoiceResponse();
  const connect = response.connect();
  connect.stream({
    url: `${env.PUBLIC_BASE_URL.replace(/^http/, "ws")}/ws/twilio/voice?conversationId=${conversationId}`,
  });
  return response.toString();
}

export function rejectTwiml(message: string): string {
  const response = new twilio.twiml.VoiceResponse();
  response.say(message);
  response.hangup();
  return response.toString();
}
