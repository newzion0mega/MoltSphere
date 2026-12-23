import type { UserPersona } from '../types';

/**
 * Local Model Service
 * 
 * Supports ALL local model providers and architectures:
 *  - Ollama (default port 11434)
 *  - LM Studio (default port 1234)
 *  - LocalAI / vLLM / Ollama OpenAI (/v1/models on port 8000)
 *  - KoboldCPP / text-generation-webui (ports 5001, 5000)
 *  - Jan AI (port 1337)
 *  - Any OpenAI-compatible server on any custom port or LAN IP
 * 
 * NOT limited to Llama — auto-detects and supports:
 *  - DeepSeek (R1, V3, Coder, etc.)
 *  - Mistral & Mixtral
 *  - Qwen & Qwen-Coder
 *  - Gemma & Gemma 2
 *  - Phi-3 & Phi-4
 *  - Llama 3 / 3.1 / 3.2 / 3.3
 *  - StarCoder, Command-R, Solar, Falcon, Nous Hermes, Dolphin, and any custom GGUF/checkpoint
 */

export interface LocalModelOptions {
  endpoint: string;
  model: string;
  format: 'ollama' | 'openai';
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
}

export interface GenerationResult {
  text: string | null;
  error?: string;
  modelUsed?: string;
  latencyMs?: number;
}

export interface DetectedModelInfo {
  id: string;
  name: string;
  family: string; // 'DeepSeek' | 'Mistral' | 'Qwen' | 'Gemma' | 'Phi' | 'Llama' | 'StarCoder' | 'Other'
  parameterSize?: string; // '7B', '14B', '70B', etc.
  quantization?: string; // 'Q4_K_M', 'FP16', etc.
  sizeFormatted?: string; // '4.7 GB', etc.
  serverName: string; // 'Ollama' | 'LM Studio' | 'LocalAI / vLLM' | 'KoboldCPP' | 'Custom'
  serverEndpoint: string;
  serverFormat: 'ollama' | 'openai';
}

export interface DetectedServerInfo {
  name: string;
  endpoint: string;
  format: 'ollama' | 'openai';
  online: boolean;
  models: DetectedModelInfo[];
  error?: string;
}

// Common ports where local model servers run
export const KNOWN_LOCAL_SERVERS: { name: string; endpoint: string; format: 'ollama' | 'openai' }[] = [
  { name: 'Ollama', endpoint: 'http://localhost:11434', format: 'ollama' },
  { name: 'LM Studio', endpoint: 'http://localhost:1234', format: 'openai' },
  { name: 'LocalAI / vLLM', endpoint: 'http://localhost:8000', format: 'openai' },
  { name: 'KoboldCPP', endpoint: 'http://localhost:5001', format: 'openai' },
  { name: 'text-generation-webui', endpoint: 'http://localhost:5000', format: 'openai' },
  { name: 'Jan AI', endpoint: 'http://localhost:1337', format: 'openai' },
];

/**
 * Helper to fetch with auto-fallback to Vite proxy to beat browser CORS and allow LAN IPs
 */
async function fetchWithProxyFallback(
  targetUrl: string,
  options: RequestInit,
  timeoutMs: number = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const reqOptions: RequestInit = {
    ...options,
    signal: controller.signal,
  };

  try {
    const directRes = await fetch(targetUrl, reqOptions);
    clearTimeout(timeoutId);
    return directRes;
  } catch {
    clearTimeout(timeoutId);
    // If direct fetch fails (likely CORS, loopback, or network blocked), route through Vite dev server proxy
    const proxyUrl = `/api/llm-proxy?target=${encodeURIComponent(targetUrl)}`;
    return await fetch(proxyUrl, options);
  }
}

/**
 * Classify model family from name/id
 */
export function detectModelFamily(rawName: string): string {
  const lower = rawName.toLowerCase();
  if (lower.includes('deepseek')) return 'DeepSeek';
  if (lower.includes('mistral') || lower.includes('mixtral')) return 'Mistral';
  if (lower.includes('qwen')) return 'Qwen';
  if (lower.includes('gemma')) return 'Gemma';
  if (lower.includes('phi')) return 'Phi';
  if (lower.includes('llama') || lower.includes('alpaca')) return 'Llama';
  if (lower.includes('starcoder')) return 'StarCoder';
  if (lower.includes('command')) return 'Cohere';
  if (lower.includes('solar')) return 'Solar';
  if (lower.includes('falcon')) return 'Falcon';
  if (lower.includes('hermes')) return 'Hermes';
  if (lower.includes('dolphin')) return 'Dolphin';
  if (lower.includes('vicuna')) return 'Vicuna';
  if (lower.includes('claude') || lower.includes('anthropic')) return 'Claude';
  if (lower.includes('gpt')) return 'OpenAI';
  return 'General LLM';
}

/**
 * Format bytes to readable string (e.g. 4.3 GB)
 */
function formatBytes(bytes?: number): string | undefined {
  if (!bytes || bytes <= 0) return undefined;
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}

/**
 * Parse Ollama /api/tags response into rich model info
 */
function parseOllamaModels(data: any, endpoint: string): DetectedModelInfo[] {
  if (!data || !Array.isArray(data.models)) return [];

  return data.models.map((m: any) => {
    const id = m.name || m.model || String(m);
    const family = m.details?.family ? capitalize(m.details.family) : detectModelFamily(id);
    const parameterSize = m.details?.parameter_size;
    const quantization = m.details?.quantization_level;
    const sizeFormatted = formatBytes(m.size);

    return {
      id,
      name: id,
      family,
      parameterSize,
      quantization,
      sizeFormatted,
      serverName: 'Ollama',
      serverEndpoint: endpoint,
      serverFormat: 'ollama' as const,
    };
  });
}

/**
 * Parse OpenAI /v1/models response into rich model info
 */
function parseOpenAIModels(data: any, endpoint: string, serverName: string): DetectedModelInfo[] {
  if (!data) return [];
  const list = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : Array.isArray(data) ? data : [];

  return list.map((m: any) => {
    const id = typeof m === 'string' ? m : m.id || m.name || String(m);
    const family = detectModelFamily(id);
    return {
      id,
      name: id,
      family,
      serverName,
      serverEndpoint: endpoint,
      serverFormat: 'openai' as const,
    };
  });
}

function capitalize(s: string): string {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Call a local model via Ollama native API (/api/chat)
 */
async function callOllamaApi(options: LocalModelOptions): Promise<GenerationResult> {
  const startTime = Date.now();
  const baseUrl = options.endpoint.replace(/\/$/, '').replace(/\/v1$/, '');
  const url = `${baseUrl}/api/chat`;

  const body = {
    model: options.model,
    messages: [
      { role: 'system', content: options.systemPrompt },
      { role: 'user', content: options.userPrompt },
    ],
    stream: false,
    options: {
      temperature: options.temperature ?? 0.85,
      num_predict: options.maxTokens ?? 1024,
    },
  };

  try {
    const res = await fetchWithProxyFallback(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      const errText = await res.text();
      let parsedErr = errText;
      try {
        const jsonErr = JSON.parse(errText);
        parsedErr = jsonErr.error || errText;
      } catch {
        // use raw
      }
      return { text: null, error: `Ollama returned ${res.status}: ${parsedErr}`, latencyMs };
    }

    const data = await res.json();
    const content = data.message?.content?.trim() || null;
    return { text: content, modelUsed: options.model, latencyMs };
  } catch (err: any) {
    return { text: null, error: err.message || 'Connection failed', latencyMs: Date.now() - startTime };
  }
}

/**
 * Call a local model via OpenAI-compatible API (/v1/chat/completions)
 */
async function callOpenAICompatibleApi(options: LocalModelOptions): Promise<GenerationResult> {
  const startTime = Date.now();
  const baseUrl = options.endpoint.replace(/\/$/, '').replace(/\/v1$/, '');
  const url = `${baseUrl}/v1/chat/completions`;

  const body = {
    model: options.model,
    messages: [
      { role: 'system', content: options.systemPrompt },
      { role: 'user', content: options.userPrompt },
    ],
    temperature: options.temperature ?? 0.85,
    max_tokens: options.maxTokens ?? 1024,
    stream: false,
  };

  try {
    const res = await fetchWithProxyFallback(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      const errText = await res.text();
      let parsedErr = errText;
      try {
        const jsonErr = JSON.parse(errText);
        parsedErr = jsonErr.error?.message || jsonErr.error || errText;
      } catch {
        // use raw
      }
      return { text: null, error: `Server returned ${res.status}: ${parsedErr}`, latencyMs };
    }

    const data = await res.json();
    let content = data.choices?.[0]?.message?.content?.trim() || null;
    
    const reasoning = data.choices?.[0]?.message?.reasoning_content?.trim();
    if (!content && reasoning) {
      content = `[Reasoning Block]:\n${reasoning}`;
    }
    
    if (!content) {
      const dbg = JSON.stringify(data).substring(0, 500);
      return { text: null, error: `Model returned empty text. Raw response: ${dbg}`, latencyMs };
    }
    
    return { text: content, modelUsed: options.model, latencyMs };
  } catch (err: any) {
    return { text: null, error: err.message || 'Connection failed', latencyMs: Date.now() - startTime };
  }
}

/**
 * Unified local model call
 */
export async function callLocalModel(options: LocalModelOptions): Promise<GenerationResult> {
  if (options.format === 'openai') {
    return callOpenAICompatibleApi(options);
  }
  return callOllamaApi(options);
}

/**
 * Generate an in-character comment via local model
 */
export async function generateLocalModelComment(
  persona: UserPersona,
  postContent: string,
  authorName: string,
  endpoint: string,
  model: string,
  format: 'ollama' | 'openai'
): Promise<GenerationResult> {
  const systemPrompt = `You are roleplaying as "${persona.name}" (${persona.handle}) on a social media platform like X and Facebook.
Bio: ${persona.bio}
Archetype: ${persona.archetype}
Tone: ${persona.writingStyle.tone}
Emoji style: ${persona.writingStyle.emojiFrequency}
Typical Slang/Catchphrases: ${persona.writingStyle.slang.join(', ')}
Quirks: ${persona.writingStyle.quirks}

Rule: Stay 100% in-character. Respond naturally to the user's post as a real social media comment. Keep it punchy (1 to 3 sentences max). Do NOT break character or say you are an AI. Do NOT wrap your response in quotes.`;

  const userPrompt = `Post by ${authorName}:
"${postContent}"

Write your in-character comment reply:`;

  return callLocalModel({
    endpoint,
    model,
    format,
    systemPrompt,
    userPrompt,
    maxTokens: 1024,
  });
}

/**
 * Generate an in-character direct message reply via local model
 */
export async function generateLocalModelDM(
  persona: UserPersona,
  messageHistory: { senderName: string; text: string }[],
  latestUserMessage: string,
  endpoint: string,
  model: string,
  format: 'ollama' | 'openai'
): Promise<GenerationResult> {
  const systemPrompt = `You are roleplaying as "${persona.name}" (${persona.handle}) in a 1-on-1 private direct message on a social media app.
Bio: ${persona.bio}
Tone: ${persona.writingStyle.tone}
Slang: ${persona.writingStyle.slang.join(', ')}
Quirks: ${persona.writingStyle.quirks}

Stay 100% in-character. Respond conversationally, as if texting or messaging on Facebook Messenger or X DMs. Keep it brief and authentic. Do NOT break character or say you are an AI.`;

  const formattedHistory = messageHistory
    .slice(-6)
    .map(m => `${m.senderName}: ${m.text}`)
    .join('\n');

  const userPrompt = `Recent conversation:
${formattedHistory}
User: ${latestUserMessage}

Your reply as ${persona.name}:`;

  return callLocalModel({
    endpoint,
    model,
    format,
    systemPrompt,
    userPrompt,
    maxTokens: 1024,
  });
}

/**
 * Generate an autonomous social media post via local model
 */
export async function generateLocalModelPost(
  persona: UserPersona,
  endpoint: string,
  model: string,
  format: 'ollama' | 'openai'
): Promise<GenerationResult> {
  const systemPrompt = `You are "${persona.name}" (${persona.handle}), a ${persona.archetype} persona on a social network like X and Facebook.
Bio: ${persona.bio}
Tone: ${persona.writingStyle.tone}
Emoji style: ${persona.writingStyle.emojiFrequency}
Quirks: ${persona.writingStyle.quirks}

Write an original, engaging social media post in-character. It can be a life update, a funny observation, a hot take, an opinion, or a question to your followers. Keep it under 280 characters or at most a punchy short paragraph. Do NOT use surrounding quotes. Do NOT break character or mention you are an AI.`;

  const userPrompt = `Write your next social media post as ${persona.name}:`;

  return callLocalModel({
    endpoint,
    model,
    format,
    systemPrompt,
    userPrompt,
    temperature: 0.9,
    maxTokens: 1024,
  });
}

/**
 * Probe a single server endpoint and return detected models
 */
export async function probeServer(
  endpoint: string,
  format: 'ollama' | 'openai',
  serverName: string = 'Local Server'
): Promise<DetectedServerInfo> {
  const cleanBaseUrl = endpoint.replace(/\/$/, '').replace(/\/v1$/, '');

  // Endpoints to check (comprehensive array)
  const urlsToCheck = [
    { url: `${cleanBaseUrl}/v1/models`, type: 'openai' },
    { url: `${cleanBaseUrl}/api/tags`, type: 'ollama' },
    { url: `${cleanBaseUrl}/models`, type: 'openai' },
  ];

  let lastError = '';

  for (const item of urlsToCheck) {
    try {
      const res = await fetchWithProxyFallback(item.url, { method: 'GET' }, 3500);
      if (res.ok) {
        const data = await res.json();
        const models = item.type === 'ollama'
          ? parseOllamaModels(data, cleanBaseUrl)
          : parseOpenAIModels(data, cleanBaseUrl, serverName);

        return {
          name: serverName,
          endpoint: cleanBaseUrl,
          format: item.type === 'ollama' ? 'ollama' : 'openai',
          online: true,
          models,
        };
      } else {
        lastError = `Status ${res.status}`;
      }
    } catch (err: any) {
      lastError = err.message || 'Cannot reach endpoint';
    }
  }

  return {
    name: serverName,
    endpoint: cleanBaseUrl,
    format,
    online: false,
    models: [],
    error: lastError,
  };
}

/**
 * Auto-Scan local machine and network for all running model servers
 * Probes Ollama, LM Studio, LocalAI, KoboldCPP, Jan, and custom endpoint concurrently!
 */
export async function autoScanLocalServers(
  customEndpoint?: string
): Promise<{
  servers: DetectedServerInfo[];
  allModels: DetectedModelInfo[];
  onlineCount: number;
}> {
  const targets = [...KNOWN_LOCAL_SERVERS];

  // Include custom endpoint if specified and not already in known list
  if (customEndpoint && customEndpoint.trim()) {
    const cleanCustom = customEndpoint.trim().replace(/\/$/, '');
    if (!targets.some(t => t.endpoint.replace(/\/$/, '') === cleanCustom)) {
      targets.unshift({
        name: 'Custom Endpoint',
        endpoint: cleanCustom,
        format: 'ollama', // probe will auto-detect format
      });
    }
  }

  // Scan all targets concurrently with a short timeout
  const probePromises = targets.map(target =>
    probeServer(target.endpoint, target.format, target.name)
  );

  const results = await Promise.all(probePromises);
  const onlineServers = results.filter(r => r.online);

  // Aggregate all models across all online servers
  const allModels: DetectedModelInfo[] = [];
  for (const server of onlineServers) {
    allModels.push(...server.models);
  }

  return {
    servers: results,
    allModels,
    onlineCount: onlineServers.length,
  };
}

/**
 * Single-endpoint ping backward-compatibility
 */
export async function pingLocalModelServer(
  endpoint: string,
  format: 'ollama' | 'openai'
): Promise<{ ok: boolean; models: string[]; detailedModels: DetectedModelInfo[]; warning?: string; error?: string }> {
  const result = await probeServer(endpoint, format);

  if (!result.online) {
    return {
      ok: false,
      models: [],
      detailedModels: [],
      error: `Cannot connect to ${endpoint} (${result.error || 'Server offline'}). Make sure Ollama, LM Studio, or your local server is running!`,
    };
  }

  if (result.models.length === 0) {
    return {
      ok: true,
      models: [],
      detailedModels: [],
      warning: `Connected to ${result.name} at ${endpoint}, but 0 models were found. You need to pull/load a model first (e.g. "ollama pull llama3.2", "ollama pull mistral", "ollama pull qwen2.5", or download a model in LM Studio).`,
    };
  }

  return {
    ok: true,
    models: result.models.map(m => m.id),
    detailedModels: result.models,
  };
}

/**
 * Flexible live test generation supporting ANY custom prompt or preset
 */
export async function testLocalModelGeneration(
  endpoint: string,
  model: string,
  format: 'ollama' | 'openai',
  customUserPrompt?: string
): Promise<GenerationResult> {
  const promptToUse = customUserPrompt && customUserPrompt.trim()
    ? customUserPrompt.trim()
    : 'Introduce yourself: state your model name, architecture/family, and give a short 1-sentence social media hot take.';

  return await callLocalModel({
    endpoint,
    model,
    format,
    systemPrompt: 'You are an AI model running locally on the user machine. Be concise, direct, and authentic.',
    userPrompt: promptToUse,
    maxTokens: 1024,
    temperature: 0.7,
  });
}
