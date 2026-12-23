import React, { useState } from 'react';
import {
  Calendar,
  Flame,
  Home,
  SearchX,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { EventsFeed } from './components/EventsFeed';
import { GroupDetailFeed } from './components/GroupDetailFeed';
import { GroupsFeed } from './components/GroupsFeed';
import { MarketplaceFeed } from './components/MarketplaceFeed';
import { MessengerDock } from './components/MessengerDock';
import { Navbar } from './components/Navbar';
import { OnboardingModal } from './components/OnboardingModal';
import { PostCard } from './components/PostCard';
import { PostComposer } from './components/PostComposer';
import { SettingsModal } from './components/SettingsModal';
import { SidebarLeft } from './components/SidebarLeft';
import { SidebarRight } from './components/SidebarRight';
import { StoriesBar } from './components/StoriesBar';
import { StoryViewerModal } from './components/StoryViewerModal';
import { UserProfileModal } from './components/UserProfileModal';
import { SocialProvider, useSocial } from './context/SocialContext';
import { getPersonaById } from './data/personas';

const MainFeed: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
  const {
    posts,
    settings,
    updateSettings,
    searchQuery,
    setSearchQuery,
    activeChatParticipants,
    followingIds,
    currentUser,
  } = useSocial();

  const isSpecializedTab = ['groups', 'marketplace', 'events', 'group_detail'].includes(
    settings.activeFeedTab
  );

  // Filtering logic
  const filteredPosts = posts.filter(post => {
    if (settings.activeFeedTab === 'group_detail') {
      return post.groupId === settings.activeGroupId;
    } else if (post.groupId) {
      return false;
    }

    // Tag filter
    if (settings.activeTagFilter) {
      const target = settings.activeTagFilter.toLowerCase();
      const match =
        post.tags?.some(t => t.toLowerCase() === target) ||
        post.content.toLowerCase().includes(target);
      if (!match) return false;
    }

    // Search query filter (matches content, tags, author name, and author handle)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const author = getPersonaById(post.authorId);
      const matchContent = post.content.toLowerCase().includes(q);
      const matchTag = post.tags?.some(t => t.toLowerCase().includes(q));
      const matchAuthor =
        author.name.toLowerCase().includes(q) || author.handle.toLowerCase().includes(q);
      if (!matchContent && !matchTag && !matchAuthor) return false;
    }

    // Tab filter
    switch (settings.activeFeedTab) {
      case 'debates':
        return (
          post.comments.length >= 2 ||
          post.tags?.some(t => t.toLowerCase().includes('debate') || t.toLowerCase().includes('glitch'))
        );
      case 'media':
        return Boolean(post.image);
      case 'polls':
        return Boolean(post.poll);
      case 'following':
        return followingIds.includes(post.authorId) || post.authorId === currentUser.id;
      default:
        return true;
    }
  });

  const mobileTabs = [
    { id: 'for_you', label: 'Home', icon: Home },
    { id: 'following', label: 'Following', icon: UserCheck },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'marketplace', label: 'Market', icon: Store },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'debates', label: 'Debates', icon: Flame },
  ] as const;

  return (
    <div className="min-h-screen bg-[#f7f8fa] dark:bg-[#0d0e11] text-zinc-900 dark:text-zinc-100 transition-colors">
      <Navbar onOpenSettings={onOpenSettings} />

      <main className="max-w-[1280px] mx-auto px-3 sm:px-5 lg:px-6 py-5 flex gap-6">
        {/* Left Navigation Rail */}
        <SidebarLeft />

        {/* Center Main Column */}
        <section className="flex-1 min-w-0 max-w-[640px] mx-auto">
          {/* Mobile Tab Bar */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-3 scrollbar-none mb-2">
            {mobileTabs.map(t => {
              const Icon = t.icon;
              const isActive = settings.activeFeedTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => updateSettings({ activeFeedTab: t.id, activeTagFilter: null })}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'bg-white dark:bg-[#14161a] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Topic Filter Banner */}
          {settings.activeTagFilter && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs animate-fade-in">
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <span>Filtered by topic</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {settings.activeTagFilter}
                </span>
              </div>
              <button
                onClick={() => updateSettings({ activeTagFilter: null })}
                className="flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Active Search Banner */}
          {searchQuery && !isSpecializedTab && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs animate-fade-in">
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <span>Search results for</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  "{searchQuery}"
                </span>
                <span className="text-zinc-400">({filteredPosts.length})</span>
              </div>
              <button
                onClick={() => setSearchQuery('')}
                className="flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Stories & Composer (shown on main feed views) */}
          {!isSpecializedTab && <StoriesBar />}
          {!isSpecializedTab && <PostComposer />}

          {/* Feed Stream or Section View */}
          <div className="space-y-3.5">
            {settings.activeFeedTab === 'groups' && <GroupsFeed />}
            {settings.activeFeedTab === 'group_detail' && <GroupDetailFeed />}
            {settings.activeFeedTab === 'marketplace' && <MarketplaceFeed />}
            {settings.activeFeedTab === 'events' && <EventsFeed />}

            {!isSpecializedTab &&
              (filteredPosts.length === 0 ? (
                <div className="py-12 px-6 text-center rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 flex items-center justify-center mx-auto">
                    <SearchX className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                      No posts match this view
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto mt-1">
                      Clear your filter or search query, or publish a new post to start a conversation.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      updateSettings({ activeTagFilter: null, activeFeedTab: 'for_you' });
                      setSearchQuery('');
                    }}
                    className="px-4 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity"
                  >
                    Reset feed
                  </button>
                </div>
              ) : (
                filteredPosts.map(post => <PostCard key={post.id} post={post} />)
              ))}
          </div>
        </section>

        {/* Right Context Rail */}
        <SidebarRight />
      </main>

      {/* Modals */}
      {!settings.hasCompletedOnboarding && <OnboardingModal />}
      <StoryViewerModal />
      <UserProfileModal />

      {/* Multi-Chat Messenger Docks */}
      <div className="fixed bottom-0 right-4 sm:right-6 z-40 flex items-end gap-3 pointer-events-none">
        {activeChatParticipants.map(participant => (
          <div key={participant.id} className="pointer-events-auto">
            <MessengerDock participant={participant} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <SocialProvider>
      <MainFeed onOpenSettings={() => setIsSettingsOpen(true)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </SocialProvider>
  );
}
