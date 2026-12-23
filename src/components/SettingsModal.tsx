import React, { useState } from 'react';
import {
  Activity,
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  Key,
  Layers,
  Monitor,
  Play,
  Radar,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Terminal,
  User,
  UserPlus,
  WifiOff,
  X,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import {
  autoScanLocalServers,
  testLocalModelGeneration,
  type DetectedModelInfo,
  type DetectedServerInfo,
} from '../services/localModelService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return <SettingsModalContent onClose={onClose} />;
};

const SettingsModalContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    settings,
    updateSettings,
    currentUser,
    updateCurrentUser,
    resetWorld,
    spawnAgent,
    heartbeatTelemetry,
    triggerHeartbeatPulse,
    appLogs,
  } = useSocial();

  const [activeTab, setActiveTab] = useState<'sim' | 'ai' | 'profile' | 'logs'>('sim');

  // Form states (initialized fresh every time the modal opens)
  const [apiKey, setApiKey] = useState(settings.geminiApiKey || '');
  const [model, setModel] = useState(settings.geminiModel || 'gemini-2.5-flash');
  const [aiProvider, setAiProvider] = useState(settings.aiProvider);
  const [dramaLevel, setDramaLevel] = useState(settings.dramaLevel);
  const [speedMs, setSpeedMs] = useState(settings.speedMs);
  const [liveSim, setLiveSim] = useState(settings.liveSimulation);

  // Local model states
  const [localEndpoint, setLocalEndpoint] = useState(
    settings.localModelEndpoint || 'http://localhost:11434'
  );
  const [localModel, setLocalModel] = useState(settings.localModelName || 'llama3.2');
  const [localFormat, setLocalFormat] = useState<'ollama' | 'openai'>(
    settings.localModelFormat || 'ollama'
  );

  // Scanner states
  const [isScanning, setIsScanning] = useState(false);
  const [detectedServers, setDetectedServers] = useState<DetectedServerInfo[]>([]);
  const [detectedModels, setDetectedModels] = useState<DetectedModelInfo[]>([]);
  const [scanMessage, setScanMessage] = useState('');
  const [showManualEndpoint, setShowManualEndpoint] = useState(false);

  // Model test states
  const [testPreset, setTestPreset] = useState<'identity' | 'persona' | 'creative' | 'custom'>(
    'identity'
  );
  const [customPromptText, setCustomPromptText] = useState('');
  const [testGenStatus, setTestGenStatus] = useState<'idle' | 'testing' | 'success' | 'error'>(
    'idle'
  );
  const [testGenResult, setTestGenResult] = useState('');
  const [testGenError, setTestGenError] = useState('');
  const [testLatency, setTestLatency] = useState<number | undefined>(undefined);

  // Profile states
  const [userName, setUserName] = useState(currentUser.name);
  const [userHandle, setUserHandle] = useState(currentUser.handle);
  const [userBio, setUserBio] = useState(currentUser.bio);
  const [userAvatar, setUserAvatar] = useState(currentUser.avatar);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleScanServers = async () => {
    setIsScanning(true);
    setScanMessage('Scanning common local AI ports (11434, 1234, 8000, 5001)...');
    try {
      const result = await autoScanLocalServers(localEndpoint);
      setDetectedServers(result.servers);
      setDetectedModels(result.allModels);

      if (result.allModels.length > 0) {
        setScanMessage(
          `Detected ${result.onlineCount} server(s) with ${result.allModels.length} model(s).`
        );
        if (!result.allModels.some(m => m.id === localModel)) {
          const first = result.allModels[0];
          setLocalModel(first.id);
          setLocalEndpoint(first.serverEndpoint);
          setLocalFormat(first.serverFormat);
        }
      } else if (result.onlineCount > 0) {
        setScanMessage(`Found ${result.onlineCount} server(s) online, with 0 models installed.`);
      } else {
        setScanMessage('No local servers responded. Start Ollama or LM Studio and try again.');
      }
    } catch (err: any) {
      setScanMessage(`Scan failed: ${err.message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const getPromptForPreset = () => {
    switch (testPreset) {
      case 'identity':
        return 'Say "Hello from local model!" and state your model name, architecture, and family in 15 words or less.';
      case 'persona':
        return 'Roleplay as tech founder Carter Vance on X/Twitter. Write a punchy 1-sentence hot take about engineering velocity.';
      case 'creative':
        return 'Write a 1-sentence poetic thought about human consciousness inside an AI social network.';
      case 'custom':
        return customPromptText.trim() || 'Tell me a short interesting fact in 1 sentence.';
    }
  };

  const handleRunTest = async () => {
    if (!localModel.trim()) return;
    setTestGenStatus('testing');
    setTestGenResult('');
    setTestGenError('');
    setTestLatency(undefined);

    const prompt = getPromptForPreset();
    const res = await testLocalModelGeneration(
      localEndpoint.trim(),
      localModel.trim(),
      localFormat,
      prompt
    );

    if (res.text) {
      setTestGenStatus('success');
      setTestGenResult(res.text);
      setTestLatency(res.latencyMs);
    } else {
      setTestGenStatus('error');
      setTestGenError(res.error || 'Model did not return text');
    }
  };

  const handleSave = () => {
    updateSettings({
      geminiApiKey: apiKey.trim(),
      geminiModel: model,
      aiProvider,
      dramaLevel,
      speedMs,
      liveSimulation: liveSim,
      localModelEndpoint: localEndpoint.trim(),
      localModelName: localModel.trim(),
      localModelFormat: localFormat,
    });

    updateCurrentUser({
      name: userName.trim() || currentUser.name,
      handle: userHandle.trim() || currentUser.handle,
      bio: userBio.trim(),
      avatar: userAvatar.trim() || currentUser.avatar,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const tabs = [
    { id: 'sim', label: 'Simulation', icon: Activity },
    { id: 'ai', label: 'AI Provider', icon: Bot },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'logs', label: 'Logs', icon: Terminal },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-[#14161a] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-6 animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
              Admin & Simulation Settings
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Configure network pacing, model providers, and activity logs
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800 px-5 gap-5 text-xs font-medium overflow-x-auto scrollbar-none">
          {tabs.map(t => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-blue-600 dark:border-blue-500 text-zinc-900 dark:text-zinc-100 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'sim' && (
            <div className="space-y-4 text-xs">
              {/* Live simulation toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Autonomous background activity
                  </h4>
                  <p className="text-zinc-500 dark:text-zinc-400 text-[11px] mt-0.5">
                    Generate posts, comments, reactions, and listings automatically
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={liveSim}
                  onClick={() => setLiveSim(!liveSim)}
                  className={`w-11 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors shrink-0 ${
                    liveSim ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full shadow-xs transform transition-transform ${
                      liveSim ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Pace */}
              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1.5">
                  Event interval
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Slow (30s)', ms: 30000 },
                    { label: 'Normal (14s)', ms: 14000 },
                    { label: 'Fast (6s)', ms: 6000 },
                    { label: 'Turbo (2.5s)', ms: 2500 },
                  ].map(s => (
                    <button
                      key={s.ms}
                      type="button"
                      onClick={() => setSpeedMs(s.ms)}
                      className={`py-2 px-2 rounded-lg text-center font-medium border transition-colors ${
                        speedMs === s.ms
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Debate Intensity */}
              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1.5">
                  Debate intensity
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'low', label: 'Calm' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'spicy', label: 'Lively' },
                    { id: 'chaotic', label: 'Heated' },
                  ].map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDramaLevel(d.id as any)}
                      className={`py-2 px-2 rounded-lg text-center font-medium border transition-colors ${
                        dramaLevel === d.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Heartbeat Telemetry */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Heartbeat status
                  </h4>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        liveSim ? 'bg-emerald-500' : 'bg-zinc-400'
                      }`}
                    />
                    {liveSim ? 'Running' : 'Paused'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-400 block text-[10px]">Pulses</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {heartbeatTelemetry.pulseCount}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-400 block text-[10px]">Next pulse</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      ~{Math.max(1, Math.round(heartbeatTelemetry.nextPulseInMs / 1000))}s
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-400 block text-[10px]">Last pulse</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate block">
                      {heartbeatTelemetry.lastPulseAt
                        ? new Date(heartbeatTelemetry.lastPulseAt).toLocaleTimeString()
                        : 'Pending'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={triggerHeartbeatPulse}
                  className="w-full py-2 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium text-xs inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      heartbeatTelemetry.status === 'pulsing' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>Trigger pulse now</span>
                </button>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    spawnAgent();
                    onClose();
                  }}
                  className="py-2 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 font-medium flex items-center justify-center gap-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Spawn new agent</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all posts, personas, and chats to default state?')) {
                      resetWorld();
                    }
                  }}
                  className="py-2 px-3 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-medium flex items-center justify-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all data</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1.5">
                  Generation backend
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      id: 'local_engine',
                      label: 'Built-in',
                      desc: 'Offline templates',
                      icon: Monitor,
                    },
                    {
                      id: 'gemini',
                      label: 'Gemini API',
                      desc: 'Cloud LLM',
                      icon: Bot,
                    },
                    {
                      id: 'ollama',
                      label: 'Local server',
                      desc: 'Ollama / LM Studio',
                      icon: Server,
                    },
                  ].map(opt => {
                    const Icon = opt.icon;
                    const active = aiProvider === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAiProvider(opt.id as any)}
                        className={`p-3 rounded-xl text-left border transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                            : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {aiProvider === 'gemini' && (
                <div className="space-y-3 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-medium text-zinc-700 dark:text-zinc-300">
                        Gemini API Key
                      </label>
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline text-[11px]"
                      >
                        Get key
                      </a>
                    </div>
                    <div className="relative">
                      <Key className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="password"
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                      Model
                    </label>
                    <select
                      value={model}
                      onChange={e => setModel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    >
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    </select>
                  </div>
                </div>
              )}

              {aiProvider === 'ollama' && (
                <div className="space-y-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-zinc-500" />
                        Local model server
                      </h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Connect to Ollama, LM Studio, or any OpenAI-compatible endpoint
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleScanServers}
                      disabled={isScanning}
                      className="py-1.5 px-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 disabled:opacity-50 font-medium text-xs inline-flex items-center gap-1.5 shrink-0"
                    >
                      {isScanning ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Scanning
                        </>
                      ) : (
                        <>
                          <Radar className="w-3.5 h-3.5" /> Scan local
                        </>
                      )}
                    </button>
                  </div>

                  {scanMessage && (
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-300">
                      {scanMessage}
                    </div>
                  )}

                  {detectedServers.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      {detectedServers.map(s => (
                        <span
                          key={s.name}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                            s.online
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700'
                          }`}
                        >
                          {s.name}: {s.online ? `${s.models.length}` : 'offline'}
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-zinc-400" />
                        Active model
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowManualEndpoint(!showManualEndpoint)}
                        className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {showManualEndpoint ? 'Hide endpoint' : 'Configure endpoint'}
                      </button>
                    </div>

                    {detectedModels.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto">
                        {detectedModels.map(m => {
                          const isSelected =
                            localModel === m.id && localEndpoint === m.serverEndpoint;
                          return (
                            <button
                              key={`${m.serverEndpoint}_${m.id}`}
                              type="button"
                              onClick={() => {
                                setLocalModel(m.id);
                                setLocalEndpoint(m.serverEndpoint);
                                setLocalFormat(m.serverFormat);
                              }}
                              className={`p-2.5 rounded-lg border text-left transition-colors ${
                                isSelected
                                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14161a] hover:border-zinc-300 dark:hover:border-zinc-700'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                                  {m.name}
                                </span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                                <span>{m.family}</span>
                                {m.parameterSize && <span>· {m.parameterSize}</span>}
                                <span className="ml-auto truncate">{m.serverName}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={localModel}
                        onChange={e => setLocalModel(e.target.value)}
                        placeholder="e.g. llama3.2, qwen2.5, gemma2"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500 font-mono text-xs"
                      />
                    )}
                  </div>

                  {showManualEndpoint && (
                    <div className="p-3 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                      <div>
                        <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                          Endpoint URL
                        </label>
                        <input
                          type="text"
                          value={localEndpoint}
                          onChange={e => setLocalEndpoint(e.target.value)}
                          placeholder="http://localhost:11434"
                          className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden text-xs font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLocalFormat('ollama');
                            setLocalEndpoint('http://localhost:11434');
                          }}
                          className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors ${
                            localFormat === 'ollama'
                              ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          Ollama (/api/chat)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLocalFormat('openai');
                            setLocalEndpoint('http://localhost:1234');
                          }}
                          className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors ${
                            localFormat === 'openai'
                              ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          OpenAI-compatible (/v1)
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Test runner */}
                  <div className="p-3 rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        Test generation
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[200px]">
                        {localModel || 'None'}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'identity', label: 'Identity' },
                        { id: 'persona', label: 'Persona' },
                        { id: 'creative', label: 'Creative' },
                        { id: 'custom', label: 'Custom' },
                      ].map(p => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setTestPreset(p.id as any)}
                          className={`py-1.5 px-2 rounded-md text-[11px] font-medium border transition-colors ${
                            testPreset === p.id
                              ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    {testPreset === 'custom' && (
                      <input
                        type="text"
                        value={customPromptText}
                        onChange={e => setCustomPromptText(e.target.value)}
                        placeholder="Enter a test prompt..."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                      />
                    )}

                    <button
                      type="button"
                      onClick={handleRunTest}
                      disabled={testGenStatus === 'testing' || !localModel.trim()}
                      className="w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      {testGenStatus === 'testing' ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Running test...
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" /> Run test prompt
                        </>
                      )}
                    </button>

                    {testGenStatus === 'success' && testGenResult && (
                      <div className="p-2.5 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-[11px] border border-zinc-800 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-zinc-400">
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="w-3 h-3" /> Response
                          </span>
                          {testLatency && <span>{testLatency}ms</span>}
                        </div>
                        <p className="whitespace-pre-wrap">{testGenResult}</p>
                      </div>
                    )}

                    {testGenStatus === 'error' && testGenError && (
                      <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[11px] text-rose-700 dark:text-rose-300 space-y-1">
                        <div className="font-semibold flex items-center gap-1">
                          <WifiOff className="w-3 h-3" /> Request failed
                        </div>
                        <p className="break-words">{testGenError}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                  Display name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                  Handle
                </label>
                <input
                  type="text"
                  value={userHandle}
                  onChange={e => setUserHandle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                  Bio
                </label>
                <textarea
                  value={userBio}
                  onChange={e => setUserBio(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                  Avatar URL
                </label>
                <input
                  type="url"
                  value={userAvatar}
                  onChange={e => setUserAvatar(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                    Activity logs
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Recent events recorded across users and autonomous agents
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live ({appLogs.length})
                </span>
              </div>

              <div className="bg-zinc-950 rounded-xl border border-zinc-800 p-3.5 h-80 overflow-y-auto font-mono text-[11px] flex flex-col gap-2">
                {appLogs.length === 0 ? (
                  <div className="text-zinc-500 text-center py-10">
                    No activity recorded yet.
                  </div>
                ) : (
                  appLogs.map(log => (
                    <div
                      key={log.id}
                      className="border-b border-zinc-800/80 pb-2 last:border-0"
                    >
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-zinc-500">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            log.type === 'system'
                              ? 'bg-zinc-800 text-zinc-300'
                              : log.type === 'ai_action'
                              ? 'bg-blue-950 text-blue-300'
                              : log.type === 'user_action'
                              ? 'bg-emerald-950 text-emerald-300'
                              : log.type === 'error'
                              ? 'bg-rose-950 text-rose-300'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {log.type}
                        </span>
                        <span className="text-zinc-100 font-semibold">
                          {log.actorName || 'System'}
                        </span>
                        <span className="text-zinc-400">{log.action}</span>
                      </div>
                      <div className="text-zinc-400 whitespace-pre-wrap break-words">
                        {log.details}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-zinc-50/80 dark:bg-zinc-900/60 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            {savedSuccess && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Changes saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
