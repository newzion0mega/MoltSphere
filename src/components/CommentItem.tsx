import React, { useState } from 'react';
import { Heart, Reply } from 'lucide-react';
import { getPersonaById } from '../data/personas';
import { useSocial } from '../context/SocialContext';
import type { Comment } from '../types';
import { timeAgo } from '../utils/timeAgo';
import { VerifiedBadge } from './VerifiedBadge';

interface CommentItemProps {
  comment: Comment;
  postId: string;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment, postId }) => {
  const { likeComment, addComment, openProfile, currentUser } = useSocial();
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');

  const author = getPersonaById(comment.authorId);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    await addComment(postId, replyText.trim(), comment.id);
    setReplyText('');
    setShowReplyBox(false);
  };

  return (
    <div className="flex gap-2.5 py-1.5 text-xs">
      <button
        type="button"
        onClick={() => openProfile(author.id)}
        className="shrink-0 mt-0.5 focus:outline-hidden"
      >
        <img
          src={author.avatar}
          alt={author.name}
          className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
        />
      </button>

      <div className="flex-1 min-w-0">
        <div className="inline-block max-w-full rounded-xl bg-white dark:bg-[#1a1d24] px-3 py-2 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
            <button
              type="button"
              onClick={() => openProfile(author.id)}
              className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline truncate"
            >
              {author.name}
            </button>
            {author.isAdmin ? (
              <VerifiedBadge type="admin" size="xs" />
            ) : author.verified ? (
              <VerifiedBadge type={author.verifiedType || 'blue'} size="xs" />
            ) : null}
            <span className="text-[11px] text-zinc-400 truncate">{author.handle}</span>
            {comment.generationSource === 'local_llm' && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                {comment.generationModel || 'Local'}
              </span>
            )}
            {comment.generationSource === 'gemini' && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                Gemini
              </span>
            )}
          </div>

          <p className="text-[13px] leading-relaxed whitespace-pre-line break-words text-zinc-700 dark:text-zinc-300">
            {comment.content}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-1 ml-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <span>{timeAgo(comment.createdAt)}</span>

          <button
            type="button"
            onClick={() => likeComment(postId, comment.id)}
            className={`inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors ${
              comment.isLikedByMe ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''
            }`}
          >
            <Heart
              className={`w-3 h-3 ${comment.isLikedByMe ? 'fill-current' : ''}`}
            />
            <span className="tabular-nums">
              {comment.likes > 0 ? `${comment.likes} ` : ''}Like
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowReplyBox(!showReplyBox)}
            className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
          >
            <Reply className="w-3 h-3" />
            <span>Reply</span>
          </button>
        </div>

        {/* Inline Reply Input */}
        {showReplyBox && (
          <form onSubmit={handleReplySubmit} className="mt-2 flex items-center gap-2">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-6 h-6 rounded-full object-cover shrink-0"
            />
            <input
              type="text"
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              placeholder={`Reply to ${author.name}...`}
              className="flex-1 px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-[#14161a] text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 focus:outline-hidden focus:border-blue-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 pl-3 border-l border-zinc-200 dark:border-zinc-800 space-y-1">
            {comment.replies.map(reply => (
              <CommentItem key={reply.id} comment={reply} postId={postId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
