import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Info,
  Link2,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Repeat,
  Share2,
  ThumbsUp,
  Trash2,
  User,
} from 'lucide-react';
import { getPersonaById } from '../data/personas';
import { useSocial } from '../context/SocialContext';
import type { Post, ReactionType } from '../types';
import { timeAgo } from '../utils/timeAgo';
import { CommentItem } from './CommentItem';
import { VerifiedBadge } from './VerifiedBadge';

interface PostCardProps {
  post: Post;
}

const REACTION_EMOJIS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like' },
  { type: 'love', emoji: '❤️', label: 'Love' },
  { type: 'haha', emoji: '😂', label: 'Haha' },
  { type: 'wow', emoji: '😮', label: 'Wow' },
  { type: 'sad', emoji: '😢', label: 'Sad' },
  { type: 'angry', emoji: '😡', label: 'Angry' },
];

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const {
    reactToPost,
    toggleRepost,
    toggleBookmark,
    votePoll,
    addComment,
    deletePost,
    openProfile,
    currentUser,
    typingPersonas,
    updateSettings,
  } = useSocial();

  const [showComments, setShowComments] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const author = getPersonaById(post.authorId);
  const canDelete = post.authorId === currentUser.id || Boolean(currentUser.isAdmin);

  const totalReactions = Object.values(post.reactions).reduce((a, b) => a + b, 0);

  const topReactions = Object.entries(post.reactions)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([type]) => REACTION_EMOJIS.find(r => r.type === type)?.emoji || '👍');

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    await addComment(post.id, commentText.trim());
    setCommentText('');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  // Find AI typing status scoped specifically to this post
  const activeTyping = Object.values(typingPersonas).find(item => item.postId === post.id);

  // Count all comments including nested replies
  const countComments = (list: typeof post.comments): number =>
    list.reduce((acc, c) => acc + 1 + (c.replies ? countComments(c.replies) : 0), 0);
  const totalComments = countComments(post.comments);

  return (
    <article className="rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90 transition-colors overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => openProfile(author.id)}
            className="relative shrink-0 focus:outline-hidden"
          >
            <img
              src={author.avatar}
              alt={author.name}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
            />
            {author.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => openProfile(author.id)}
                className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 hover:underline truncate"
              >
                {author.name}
              </button>

              {author.isAdmin ? (
                <VerifiedBadge type="admin" size="xs" />
              ) : author.verified ? (
                <VerifiedBadge type={author.verifiedType || 'blue'} size="xs" />
              ) : null}

              <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {author.handle}
              </span>

              {post.generationSource === 'local_llm' && (
                <span
                  className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  title={`Generated by local model: ${post.generationModel}`}
                >
                  {post.generationModel || 'Local model'}
                </span>
              )}
              {post.generationSource === 'gemini' && (
                <span
                  className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  title="Generated by Gemini"
                >
                  Gemini
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-0.5 text-xs text-zinc-400 dark:text-zinc-500 flex-wrap">
              <span>{timeAgo(post.createdAt)}</span>
              {post.location && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="w-3 h-3" />
                    {post.location}
                  </span>
                </>
              )}
              {post.feeling && (
                <>
                  <span>·</span>
                  <span>
                    {post.feeling.emoji} {post.feeling.text}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* More Menu */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="More options"
            aria-label="More options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMoreMenu && (
            <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#14161a] rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 py-1 z-30 animate-modal-in">
              <button
                type="button"
                onClick={() => {
                  openProfile(author.id);
                  setShowMoreMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-zinc-400" />
                <span>View profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleShare();
                  setShowMoreMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
              >
                <Link2 className="w-3.5 h-3.5 text-zinc-400" />
                <span>Copy link</span>
              </button>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => {
                    deletePost(post.id);
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body Content */}
      <div className="px-4 py-2 text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-line">
        {post.content.split(/(\s+)/).map((segment, idx) => {
          const match = segment.match(/^(#[a-zA-Z0-9_]+)(.*)$/);
          if (match) {
            const [, tag, trailing] = match;
            return (
              <React.Fragment key={idx}>
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ activeFeedTab: 'for_you', activeTagFilter: tag })
                  }
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium inline"
                >
                  {tag}
                </button>
                {trailing}
              </React.Fragment>
            );
          }
          return <React.Fragment key={idx}>{segment}</React.Fragment>;
        })}
      </div>

      {/* Image Attachment */}
      {post.image && (
        <div className="mt-2 relative bg-zinc-100 dark:bg-zinc-900 border-y border-zinc-200/80 dark:border-zinc-800">
          <img
            src={post.image}
            alt={post.imageCaption || 'Post attachment'}
            className="w-full max-h-[480px] object-cover"
          />
          {post.imageCaption && (
            <div className="px-4 py-2 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900/90 border-t border-zinc-200/70 dark:border-zinc-800">
              {post.imageCaption}
            </div>
          )}
        </div>
      )}

      {/* Community Context Note */}
      {post.communityNote && (
        <div className="mx-4 my-2.5 px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-zinc-500 dark:text-zinc-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 mb-0.5">
                Readers added context
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {post.communityNote.content}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Poll */}
      {post.poll && (
        <div className="mx-4 my-2.5 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
          <p className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 mb-2.5">
            {post.poll.question}
          </p>
          <div className="space-y-1.5">
            {post.poll.options.map(opt => {
              const total = post.poll!.totalVotes || 1;
              const percentage = Math.round((opt.votes / total) * 100);
              const isSelected = post.poll!.userVotedOptionId === opt.id;
              const hasVoted = Boolean(post.poll!.userVotedOptionId);

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={hasVoted}
                  onClick={() => votePoll(post.id, opt.id)}
                  className={`w-full relative overflow-hidden rounded-lg px-3 py-2 text-left text-xs font-medium border transition-colors ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500 text-blue-700 dark:text-blue-300'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14161a] text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {hasVoted && (
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                        isSelected
                          ? 'bg-blue-500/15 dark:bg-blue-500/20'
                          : 'bg-zinc-200/70 dark:bg-zinc-800/80'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between">
                    <span>{opt.text}</span>
                    {hasVoted && (
                      <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {percentage}%
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
            <span className="tabular-nums">{post.poll.totalVotes} votes</span>
            <span>{post.poll.expiresIn || 'Active'}</span>
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="px-4 py-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-1.5">
          {topReactions.length > 0 && (
            <div className="flex -space-x-0.5">
              {topReactions.map((emoji, i) => (
                <span key={i} className="text-xs leading-none">
                  {emoji}
                </span>
              ))}
            </div>
          )}
          <span className="tabular-nums">
            {totalReactions > 0 ? totalReactions : 'No reactions yet'}
          </span>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <button
            type="button"
            onClick={() => setShowComments(!showComments)}
            className="hover:underline"
          >
            {totalComments} {totalComments === 1 ? 'comment' : 'comments'}
          </button>
          <span>{post.reposts} reposts</span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-2 py-1 flex items-center justify-between text-zinc-600 dark:text-zinc-400 text-xs font-medium">
        <div
          className="relative flex-1"
          onMouseEnter={() => setShowReactionPicker(true)}
          onMouseLeave={() => setShowReactionPicker(false)}
        >
          {showReactionPicker && (
            <div className="absolute -top-12 left-1 bg-white dark:bg-[#1c1f24] shadow-lg rounded-full px-1.5 py-1 flex items-center gap-0.5 border border-zinc-200 dark:border-zinc-700 z-30 animate-fade-in">
              {REACTION_EMOJIS.map(r => (
                <button
                  key={r.type}
                  type="button"
                  onClick={() => {
                    reactToPost(post.id, r.type);
                    setShowReactionPicker(false);
                  }}
                  className="hover:scale-125 transition-transform p-1 text-base rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  title={r.label}
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => reactToPost(post.id, post.userReaction || 'like')}
            className={`w-full py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors ${
              post.userReaction ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''
            }`}
          >
            {post.userReaction ? (
              <span className="text-sm leading-none">
                {REACTION_EMOJIS.find(r => r.type === post.userReaction)?.emoji || '👍'}
              </span>
            ) : (
              <ThumbsUp className="w-4 h-4" />
            )}
            <span>
              {post.userReaction
                ? REACTION_EMOJIS.find(r => r.type === post.userReaction)?.label
                : 'Like'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          className="flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={() => toggleRepost(post.id)}
          className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors ${
            post.isUserReposted ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''
          }`}
        >
          <Repeat className="w-4 h-4" />
          <span>Repost</span>
        </button>

        <button
          type="button"
          onClick={() => toggleBookmark(post.id)}
          className={`p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors ${
            post.isUserBookmarked ? 'text-blue-600 dark:text-blue-400' : ''
          }`}
          title={post.isUserBookmarked ? 'Remove bookmark' : 'Bookmark'}
          aria-label="Bookmark"
        >
          <Bookmark className={`w-4 h-4 ${post.isUserBookmarked ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors relative"
          title="Copy link"
          aria-label="Copy link"
        >
          <Share2 className="w-4 h-4" />
          {copiedLink && (
            <span className="absolute -top-7 right-0 text-[11px] bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-2 py-0.5 rounded-md whitespace-nowrap shadow-sm">
              Copied
            </span>
          )}
        </button>
      </div>

      {/* Comments Thread */}
      {showComments && (
        <div className="px-4 py-3 bg-zinc-50/70 dark:bg-zinc-900/40 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3">
          {activeTyping && (
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 px-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span>{activeTyping.text}</span>
            </div>
          )}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-zinc-200 dark:ring-zinc-700"
            />
            <input
              type="text"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder={`Write a comment as ${currentUser.name.split(' ')[0]}...`}
              className="flex-1 text-xs bg-white dark:bg-[#14161a] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              Reply
            </button>
          </form>

          {post.comments.length > 0 && (
            <div className="space-y-1 pt-0.5">
              {post.comments.map(c => (
                <CommentItem key={c.id} comment={c} postId={post.id} />
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
