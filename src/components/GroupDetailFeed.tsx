import React from 'react';
import { Check, ChevronLeft, Lock, Unlock, Users } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from './PostCard';
import { PostComposer } from './PostComposer';

export const GroupDetailFeed: React.FC = () => {
  const { groups, posts, settings, updateSettings, currentUser, toggleJoinGroup } = useSocial();

  const group = groups.find(g => g.id === settings.activeGroupId);

  if (!group) {
    return (
      <div className="p-8 text-center rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs space-y-3">
        <p>Group not found.</p>
        <button
          type="button"
          onClick={() => updateSettings({ activeFeedTab: 'groups', activeGroupId: null })}
          className="px-3.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium"
        >
          Back to groups
        </button>
      </div>
    );
  }

  const groupPosts = posts.filter(post => post.groupId === group.id);
  const isMember = group.memberIds.includes(currentUser.id);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => updateSettings({ activeFeedTab: 'groups', activeGroupId: null })}
        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>All groups</span>
      </button>

      {/* Group Header */}
      <div className="bg-white dark:bg-[#14161a] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800/90">
        <div className="h-44 w-full relative">
          <img src={group.coverImage} alt={group.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div>
              <h1 className="text-white font-semibold text-xl leading-tight mb-1">
                {group.name}
              </h1>
              <div className="flex items-center gap-3 text-xs text-white/80">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Users className="w-3.5 h-3.5" /> {group.memberIds.length} members
                </span>
                <span className="inline-flex items-center gap-1">
                  {group.isPrivate ? (
                    <>
                      <Lock className="w-3 h-3" /> Private
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" /> Public
                    </>
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleJoinGroup(group.id)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                isMember
                  ? 'bg-white/15 backdrop-blur-xs text-white border border-white/25 hover:bg-white/25'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isMember ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Joined
                </>
              ) : (
                'Join group'
              )}
            </button>
          </div>
        </div>
        <div className="px-4 py-3 border-t border-zinc-100 dark:border-zinc-800/80">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {group.description}
          </p>
        </div>
      </div>

      {/* Group Composer */}
      <PostComposer />

      {/* Group Posts */}
      <div className="space-y-3.5">
        {groupPosts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#14161a] rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs">
            No posts in this group yet. Start the conversation above.
          </div>
        ) : (
          groupPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};
