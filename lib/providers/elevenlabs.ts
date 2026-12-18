/**
 * ElevenLabs is a voice-synthesis provider, not an LLM. We expose a
 * lightweight helper here so the orchestrator can optionally render an
 * MP3 from a script. The MVP returns a status object indicating
 * whether keys are configured; actual binary streaming is left as a
 * later integration step.
 */

export type ElevenLabsStatus = {
  configured: boolean;
  voiceId?: string;
  reason?: string;
};

export function getElevenLabsStatus(): ElevenLabsStatus {
  const key = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!key) {
    return { configured: false, reason: "ELEVENLABS_API_KEY not set" };
  }
  if (!voiceId) {
    return {
      configured: false,
      reason: "ELEVENLABS_VOICE_ID not set",
    };
  }
  return { configured: true, voiceId };
}

/**
 * Synthesize a script to an MP3 buffer. Returns null when not configured
 * so callers can fall back to text-only output gracefully.
 */
export async function synthesizeVoice(
  script: string,
): Promise<ArrayBuffer | null> {
  const status = getElevenLabsStatus();
  if (!status.configured) return null;

  const apiKey = process.env.ELEVENLABS_API_KEY!;
  const voiceId = status.voiceId!;

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: script,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.4, similarity_boost: 0.75 },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `ElevenLabs synthesis failed: ${response.status} ${response.statusText}`,
    );
  }
  return await response.arrayBuffer();
}
