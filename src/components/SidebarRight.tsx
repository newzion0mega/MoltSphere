import React from 'react';
import {
  Flame,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { VerifiedBadge } from './VerifiedBadge';

export const SidebarRight: React.FC = () => {
  const {
    trendingTopics,
    personas,
    currentUser,
    settings,
    updateSettings,
    triggerSimulatedWave,
    triggerHeatedDebate,
    triggerHeartbeatPulse,
    heartbeatTelemetry,
    openChat,
    resetWorld,
  } = useSocial();

  const onlinePersonas = personas
    .filter(p => p.isOnline && p.id !== currentUser.id)
    .slice(0, 6);

  return (
    <aside className="w-72 xl:w-[300px] shrink-0 hidden lg:block">
      <div className="sticky top-[76px] space-y-4">
        {/* Simulation Controls */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.liveSimulation ? 'bg-emerald-500' : 'bg-zinc-400'
                }`}
              />
              <h3 className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                Network Activity
              </h3>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ liveSimulation: !settings.liveSimulation })}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 transition-colors"
            >
              {settings.liveSimulation ? (
                <>
                  <Pause className="w-3 h-3" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" /> Resume
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-3 truncate" title={heartbeatTelemetry.lastAction}>
            {heartbeatTelemetry.status === 'pulsing'
              ? 'Generating network activity...'
              : heartbeatTelemetry.lastAction}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={triggerSimulatedWave}
              className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-zinc-500" />
              <span>New posts</span>
            </button>

            <button
              type="button"
              onClick={triggerHeatedDebate}
              className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Flame className="w-3.5 h-3.5 text-zinc-500" />
              <span>Start debate</span>
            </button>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={triggerHeartbeatPulse}
              className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
            >
              <RefreshCw
                className={`w-3 h-3 ${heartbeatTelemetry.status === 'pulsing' ? 'animate-spin' : ''}`}
              />
              <span>Pulse now ({heartbeatTelemetry.pulseCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all posts, chats, and settings to defaults?')) {
                  resetWorld();
                }
              }}
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Trending */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90">
          <h3 className="font-semibold text-xs text-zinc-500 dark:text-zinc-400 mb-3">
            Trending
          </h3>

          <div className="space-y-3">
            {trendingTopics.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateSettings({ activeFeedTab: 'for_you', activeTagFilter: item.tag })}
                className="w-full text-left group block"
              >
                <div className="flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
                  <span>{item.category}</span>
                  <span className="tabular-nums">{item.postsCount}</span>
                </div>
                <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-0.5">
                  {item.tag}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                  {item.summary}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Active Contacts */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-semibold text-xs text-zinc-500 dark:text-zinc-400">
              Contacts
            </h3>
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {onlinePersonas.length} online
            </span>
          </div>

          <div className="space-y-0.5">
            {onlinePersonas.map(persona => (
              <button
                key={persona.id}
                type="button"
                onClick={() => openChat(persona.id)}
                className="w-full flex items-center justify-between p-1.5 rounded-lg hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 transition-colors group text-left"
                title={`Message ${persona.name}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={persona.avatar}
                      alt={persona.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {persona.name}
                      </p>
                      {persona.verified && (
                        <VerifiedBadge type={persona.verifiedType || 'blue'} size="xs" />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">
                      {persona.mood}
                    </p>
                  </div>
                </div>

                <MessageSquare className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
