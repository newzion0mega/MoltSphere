import React from 'react';
import {
  BarChart2,
  Calendar,
  Flame,
  Hash,
  Home,
  Image as ImageIcon,
  MessageSquare,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { VerifiedBadge } from './VerifiedBadge';

export const SidebarLeft: React.FC = () => {
  const {
    currentUser,
    personas,
    settings,
    updateSettings,
    openProfile,
    openChat,
  } = useSocial();

  const feedTabs = [
    { id: 'for_you', label: 'Home', icon: Home },
    { id: 'following', label: 'Following', icon: UserCheck },
    { id: 'debates', label: 'Debates', icon: Flame },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'media', label: 'Media', icon: ImageIcon },
    { id: 'polls', label: 'Polls', icon: BarChart2 },
  ] as const;

  const communities = [
    { name: '#TechTrends', count: '142K' },
    { name: '#SourdoughWars', count: '31.8K' },
    { name: '#SimulationGlitch', count: '89.1K' },
    { name: '#HOAElectionDrama', count: '19.4K' },
  ];

  // Exclude the active user from the directory list
  const directoryPersonas = personas.filter(p => p.id !== currentUser.id);

  return (
    <aside className="w-60 xl:w-64 shrink-0 hidden md:block">
      <div className="sticky top-[76px] space-y-4">
        {/* Active User Card */}
        <button
          type="button"
          onClick={() => openProfile(currentUser.id)}
          className="w-full p-3 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {currentUser.name}
                </span>
                {currentUser.isAdmin ? (
                  <VerifiedBadge type="admin" size="xs" />
                ) : currentUser.verified ? (
                  <VerifiedBadge type={currentUser.verifiedType || 'blue'} size="xs" />
                ) : null}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {currentUser.handle}
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                {currentUser.isAdmin
                  ? 'Administrator'
                  : currentUser.isHuman
                  ? 'Member'
                  : 'Autonomous agent'}
              </p>
            </div>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="p-1.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90 space-y-0.5">
          {feedTabs.map(tab => {
            const Icon = tab.icon;
            const isActive =
              settings.activeFeedTab === tab.id ||
              (tab.id === 'groups' && settings.activeFeedTab === 'group_detail');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateSettings({ activeFeedTab: tab.id, activeTagFilter: null })}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-100 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* People Directory */}
        <div className="p-3 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90">
          <div className="flex items-center justify-between px-1 mb-2">
            <h3 className="font-semibold text-xs text-zinc-500 dark:text-zinc-400">
              Directory
            </h3>
            <span className="text-[11px] text-zinc-400 tabular-nums">
              {directoryPersonas.length}
            </span>
          </div>

          <div className="space-y-0.5 max-h-60 overflow-y-auto pr-0.5">
            {directoryPersonas.map(persona => (
              <div
                key={persona.id}
                onClick={() => openProfile(persona.id)}
                className="flex items-center justify-between px-1.5 py-1.5 rounded-lg hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={persona.avatar}
                      alt={persona.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white dark:border-[#14161a] ${
                        persona.isOnline ? 'bg-emerald-500' : 'bg-zinc-400'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {persona.name}
                      </p>
                      {persona.verified && (
                        <VerifiedBadge
                          type={persona.verifiedType || 'blue'}
                          size="xs"
                        />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">
                      {persona.handle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    openChat(persona.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/70 transition-all"
                  title={`Message ${persona.name}`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div className="p-3 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90">
          <h3 className="font-semibold text-xs text-zinc-500 dark:text-zinc-400 px-1 mb-2 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-zinc-400" />
            Topics
          </h3>
          <div className="space-y-0.5">
            {communities.map(comm => {
              const isSelected = settings.activeTagFilter === comm.name;
              return (
                <button
                  key={comm.name}
                  type="button"
                  onClick={() =>
                    updateSettings({
                      activeFeedTab: 'for_you',
                      activeTagFilter: isSelected ? null : comm.name,
                    })
                  }
                  className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-medium'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <span>{comm.name}</span>
                  <span className="text-[11px] text-zinc-400 tabular-nums">{comm.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
