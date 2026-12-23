import React, { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { getPersonaById } from '../data/personas';
import { useSocial } from '../context/SocialContext';
import { timeAgo } from '../utils/timeAgo';

export const StoryViewerModal: React.FC = () => {
  const { activeStory } = useSocial();
  if (!activeStory) return null;
  return <StoryViewerModalContent key={activeStory.id} />;
};

const StoryViewerModalContent: React.FC = () => {
  const { activeStory, closeStory, openChat, sendDirectMessage, currentUser } = useSocial();
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [sentReaction, setSentReaction] = useState(false);

  useEffect(() => {
    if (!activeStory || isPaused) return;

    const interval = setInterval(() => {
      setProgress(prev => Math.min(100, prev + 1.5));
    }, 100);

    return () => clearInterval(interval);
  }, [activeStory, isPaused]);

  useEffect(() => {
    if (progress >= 100) {
      closeStory();
    }
  }, [progress, closeStory]);

  if (!activeStory) return null;

  const author = getPersonaById(activeStory.authorId);
  const isOwnStory = author.id === currentUser.id;

  const handleSendReply = (emoji?: string) => {
    if (isOwnStory) return;
    const textToSend = emoji || replyText.trim();
    if (!textToSend) return;

    sendDirectMessage(author.id, `Replied to your story: ${textToSend}`);
    setSentReaction(true);
    setReplyText('');
    setTimeout(() => {
      closeStory();
      openChat(author.id);
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in"
      onClick={closeStory}
    >
      <div
        className="relative w-full max-w-sm h-[78vh] max-h-[680px] rounded-2xl overflow-hidden bg-zinc-900 shadow-2xl flex flex-col justify-between animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Progress bar */}
        <div className="absolute top-3 inset-x-3 z-20 flex gap-1">
          <div className="h-[3px] flex-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Header */}
        <div className="relative z-20 p-4 pt-6 flex items-center justify-between bg-gradient-to-b from-black/65 to-transparent">
          <div className="flex items-center gap-2.5">
            <img
              src={author.avatar}
              alt={author.name}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-white/70"
            />
            <div>
              <p className="text-white text-xs font-semibold leading-tight">{author.name}</p>
              <p className="text-white/70 text-[11px]">{timeAgo(activeStory.createdAt)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeStory}
            className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/65 transition-colors"
            aria-label="Close story"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Media Background */}
        <div className="absolute inset-0 z-0">
          <img
            src={activeStory.mediaUrl}
            alt="Story content"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
        </div>

        {/* Footer */}
        <div className="relative z-20 p-4 pb-5 space-y-3">
          {activeStory.caption && (
            <p className="text-white text-sm font-medium drop-shadow-sm leading-relaxed text-center px-2">
              {activeStory.caption}
            </p>
          )}

          {isOwnStory ? (
            <p className="text-center text-xs text-white/70">Your story</p>
          ) : (
            <>
              <div className="flex justify-center gap-2">
                {['❤️', '🔥', '😂', '😮', '👏'].map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleSendReply(emoji)}
                    className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/30 hover:scale-110 transition-all text-base flex items-center justify-center"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendReply()}
                  placeholder={`Reply to ${author.name}...`}
                  className="flex-1 bg-white/15 backdrop-blur-md text-white placeholder-white/60 text-xs px-3.5 py-2 rounded-full border border-white/20 focus:outline-hidden focus:border-white/70"
                />
                <button
                  type="button"
                  onClick={() => handleSendReply()}
                  disabled={!replyText.trim()}
                  className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors"
                  aria-label="Send story reply"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {sentReaction && (
                <p className="text-xs text-emerald-400 text-center font-medium">
                  Sent reply to {author.name}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
