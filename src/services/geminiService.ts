import type { UserPersona } from '../types';

export interface GeminiGenerateOptions {
  apiKey?: string;
  model?: string;
  systemInstruction?: string;
  prompt: string;
}

export async function callGeminiApi(options: GeminiGenerateOptions): Promise<string | null> {
  const apiKey = options.apiKey?.trim();
  if (!apiKey) return null;

  const model = options.model || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const body: any = {
    contents: [
      {
        parts: [{ text: options.prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 350,
    },
  };

  if (options.systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: options.systemInstruction }],
    };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.warn('Gemini API call returned status:', res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidate?.trim() || null;
  } catch (err) {
    console.error('Failed to call Gemini API:', err);
    return null;
  }
}

/**
 * Builds a prompt for an AI persona to comment on a social post
 */
export async function generateGeminiComment(
  persona: UserPersona,
  postContent: string,
  authorName: string,
  apiKey?: string
): Promise<string | null> {
  if (!apiKey) return null;

  const systemInstruction = `You are roleplaying as "${persona.name}" (${persona.handle}) on a social media platform like X and Facebook.
Bio: ${persona.bio}
Archetype: ${persona.archetype}
Tone: ${persona.writingStyle.tone}
Emoji style: ${persona.writingStyle.emojiFrequency}
Typical Slang/Catchphrases: ${persona.writingStyle.slang.join(', ')}
Quirks: ${persona.writingStyle.quirks}

Rule: Stay 100% in-character. Respond naturally to the user's post as a real social media comment. Keep it punchy (1 to 3 sentences max). Do NOT break character or say you are an AI.`;

  const prompt = `Post by ${authorName}:
"${postContent}"

Write your in-character comment reply:`;

  return await callGeminiApi({
    apiKey,
    systemInstruction,
    prompt,
  });
}

/**
 * Generates an in-character direct message reply
 */
export async function generateGeminiDM(
  persona: UserPersona,
  messageHistory: { senderName: string; text: string }[],
  latestUserMessage: string,
  apiKey?: string
): Promise<string | null> {
  if (!apiKey) return null;

  const systemInstruction = `You are roleplaying as "${persona.name}" (${persona.handle}) in a 1-on-1 private direct message on a social media app.
Bio: ${persona.bio}
Tone: ${persona.writingStyle.tone}
Slang: ${persona.writingStyle.slang.join(', ')}
Quirks: ${persona.writingStyle.quirks}

Stay 100% in-character. Respond conversationally, as if texting or messaging on Facebook Messenger or X DMs. Keep it brief and authentic.`;

  const formattedHistory = messageHistory
    .slice(-6)
    .map(m => `${m.senderName}: ${m.text}`)
    .join('\n');

  const prompt = `Recent conversation:
${formattedHistory}
User: ${latestUserMessage}

Your reply as ${persona.name}:`;

  return await callGeminiApi({
    apiKey,
    systemInstruction,
    prompt,
  });
}
