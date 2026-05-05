import { env } from "../config/env.js";

export class DeepgramService {
  async transcribeMulawAudio(payloadBase64: string): Promise<string> {
    const audio = Buffer.from(payloadBase64, "base64");
    const response = await fetch(`https://api.deepgram.com/v1/listen?model=${env.DEEPGRAM_MODEL}&encoding=mulaw&sample_rate=8000&channels=1&smart_format=true`, {
      method: "POST",
      headers: {
        Authorization: `Token ${env.DEEPGRAM_API_KEY}`,
        "Content-Type": "audio/mulaw",
      },
      body: audio,
    });

    if (!response.ok) throw new Error(`Deepgram transcription failed: ${response.status}`);
    const data = await response.json() as { results?: { channels?: Array<{ alternatives?: Array<{ transcript?: string }> }> } };
    return data.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ?? "";
  }
}
