import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  Flame,
  Home,
  LogOut,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Store,
  Sun,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { getPersonaById } from '../data/personas';
import { timeAgo } from '../utils/timeAgo';
import { NotificationsDropdown } from './NotificationsDropdown';

interface NavbarProps {
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  const {
    currentUser,
    notifications,
    chats,
    personas,
    settings,
    updateSettings,
    searchQuery,
    setSearchQuery,
    openProfile,
    openChat,
  } = useSocial();

  const [openMenu, setOpenMenu] = useState<'none' | 'notifications' | 'messages' | 'account'>('none');
  const navRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRightRef.current && !navRightRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unreadNotifsCount = notifications.filter(n => !n.read).length;
  const unreadChatsCount = chats.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  const toggleDarkMode = () => {
    updateSettings({ darkMode: !settings.darkMode });
  };

  const navTabs = [
    { id: 'for_you', label: 'Home', icon: Home },
    { id: 'following', label: 'Following', icon: UserCheck },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'marketplace', label: 'Market', icon: Store },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'debates', label: 'Debates', icon: Flame },
  ] as const;

  const sortedChats = [...chats].sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#14161a]/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/90 transition-colors">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left: Wordmark + Search */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              updateSettings({ activeFeedTab: 'for_you', activeTagFilter: null });
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 cursor-pointer select-none group focus:outline-hidden"
            title="MoltSphere Home"
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-sm tracking-tight transition-opacity group-hover:opacity-90">
              M
            </div>
            <span className="hidden sm:inline font-semibold text-[15px] tracking-tight text-zinc-900 dark:text-zinc-100">
              MoltSphere
            </span>
          </button>

          <div className="relative w-40 sm:w-56 md:w-60 lg:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                if (['groups', 'marketplace', 'events', 'group_detail'].includes(settings.activeFeedTab)) {
                  updateSettings({ activeFeedTab: 'for_you' });
                }
              }}
              placeholder="Search posts, people, #tags"
              className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 focus:bg-white dark:focus:bg-[#1a1d24] focus:outline-hidden transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="hidden md:flex items-center justify-center gap-1 flex-1 max-w-md h-full">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            const isActive =
              settings.activeFeedTab === tab.id ||
              (tab.id === 'groups' && settings.activeFeedTab === 'group_detail');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateSettings({ activeFeedTab: tab.id, activeTagFilter: null })}
                className={`relative flex items-center justify-center flex-1 h-full max-w-[76px] transition-colors ${
                  isActive
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200'
                }`}
                title={tab.label}
                aria-label={tab.label}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.75} />
                {isActive && (
                  <span className="absolute bottom-0 inset-x-3 h-[2px] bg-blue-600 dark:bg-blue-500 rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Messages, Notifications, Theme, Account Menu */}
        <div ref={navRightRef} className="flex items-center gap-1.5 shrink-0">
          {/* Messages Inbox Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'messages' ? 'none' : 'messages')}
              className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                openMenu === 'messages'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
              }`}
              title="Messages"
              aria-label="Messages"
            >
              <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.8} />
              {unreadChatsCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-blue-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                  {unreadChatsCount}
                </span>
              )}
            </button>

            {openMenu === 'messages' && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#14161a] rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden animate-modal-in">
                <div className="px-3.5 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                    Messages
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    {sortedChats.length} threads
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {sortedChats.map(chat => {
                    const person = getPersonaById(chat.participantId);
                    const lastMsg = chat.messages[chat.messages.length - 1];
                    return (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => {
                          openChat(chat.participantId);
                          setOpenMenu('none');
                        }}
                        className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-left transition-colors"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={person.avatar}
                            alt={person.name}
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          {person.isOnline && (
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                              {person.name}
                            </span>
                            <span className="text-[10px] text-zinc-400 shrink-0">
                              {timeAgo(chat.lastMessageAt)}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {lastMsg ? lastMsg.text : 'Start a conversation'}
                          </p>
                        </div>
                        {chat.unreadCount > 0 && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="px-3.5 py-2 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40">
                  <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Start new chat
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                    {personas
                      .filter(p => p.id !== currentUser.id)
                      .slice(0, 8)
                      .map(p => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            openChat(p.id);
                            setOpenMenu('none');
                          }}
                          className="shrink-0 group"
                          title={`Message ${p.name}`}
                        >
                          <img
                            src={p.avatar}
                            alt={p.name}
                            className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700 group-hover:ring-blue-500 transition-all"
                          />
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'notifications' ? 'none' : 'notifications')}
              className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                openMenu === 'notifications'
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
              }`}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-rose-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {openMenu === 'notifications' && (
              <NotificationsDropdown onClose={() => setOpenMenu('none')} />
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 flex items-center justify-center transition-colors"
            title={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {settings.darkMode ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.8} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
            )}
          </button>

          {/* Divider */}
          <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-0.5 hidden sm:block" />

          {/* Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'account' ? 'none' : 'account')}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
              title={`${currentUser.name} (${currentUser.handle})`}
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
              />
              <span className="hidden lg:inline text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[90px] truncate">
                {currentUser.name.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
            </button>

            {openMenu === 'account' && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#14161a] rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 py-1.5 z-50 animate-modal-in">
                <div className="px-3.5 py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {currentUser.handle}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      openProfile(currentUser.id);
                      setOpenMenu('none');
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 flex items-center gap-2.5 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    <span>View profile</span>
                  </button>

                  {currentUser.isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSettings();
                        setOpenMenu('none');
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 flex items-center gap-2.5 transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Admin & simulation settings</span>
                    </button>
                  )}
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu('none');
                      updateSettings({ hasCompletedOnboarding: false });
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Switch account</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
