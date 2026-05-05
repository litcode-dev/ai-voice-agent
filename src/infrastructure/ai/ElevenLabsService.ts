import { env } from "../config/env.js";

export class ElevenLabsService {
  async synthesizeToMulaw(text: string, voiceId: string): Promise<Buffer> {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=ulaw_8000`, {
      method: "POST",
      headers: {
        "xi-api-key": env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: env.ELEVENLABS_MODEL,
        optimize_streaming_latency: 3,
        voice_settings: { stability: 0.45, similarity_boost: 0.75 },
      }),
    });

    if (!response.ok) throw new Error(`ElevenLabs synthesis failed: ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
}
