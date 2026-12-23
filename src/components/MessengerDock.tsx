import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Send, X } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { getPersonaById } from '../data/personas';
import type { UserPersona } from '../types';
import { timeAgo } from '../utils/timeAgo';
import { VerifiedBadge } from './VerifiedBadge';

export const MessengerDock: React.FC<{ participant: UserPersona }> = ({ participant }) => {
  const { closeChat, chats, sendDirectMessage, currentUser, openProfile } = useSocial();

  const [inputMessage, setInputMessage] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversation = chats.find(c => c.participantId === participant.id);
  const messages = conversation?.messages || [];
  const isTyping = conversation?.isTyping || false;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const text = inputMessage.trim();
    setInputMessage('');
    await sendDirectMessage(participant.id, text);
  };

  return (
    <div className="w-80 sm:w-[340px] bg-white dark:bg-[#14161a] rounded-t-xl shadow-xl border-t border-x border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-3 py-2.5 bg-white dark:bg-[#14161a] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between select-none">
        <button
          type="button"
          className="flex items-center gap-2.5 min-w-0 text-left flex-1"
          onClick={() => setIsMinimized(!isMinimized)}
        >
          <div className="relative shrink-0">
            <img
              src={participant.avatar}
              alt={participant.name}
              className="w-8 h-8 rounded-full object-cover"
            />
            {participant.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                {participant.name}
              </span>
              {participant.verified && (
                <VerifiedBadge type={participant.verifiedType || 'blue'} size="xs" />
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              {isTyping ? 'Typing...' : participant.mood}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-0.5 text-zinc-400 shrink-0 ml-2">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
            title={isMinimized ? 'Expand' : 'Minimize'}
            aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
          >
            {isMinimized ? (
              <Maximize2 className="w-3.5 h-3.5" />
            ) : (
              <Minimize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => closeChat(participant.id)}
            className="p-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
            title="Close chat"
            aria-label="Close chat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="p-3.5 h-72 overflow-y-auto space-y-2.5 bg-zinc-50/70 dark:bg-[#0f1115]">
            <div className="text-center py-2.5 border-b border-zinc-200/70 dark:border-zinc-800/70">
              <img
                src={participant.avatar}
                alt={participant.name}
                onClick={() => openProfile(participant.id)}
                className="w-12 h-12 rounded-full object-cover mx-auto ring-1 ring-zinc-200 dark:ring-zinc-700 cursor-pointer"
              />
              <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 mt-1.5">
                {participant.name}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-[230px] mx-auto line-clamp-2 mt-0.5">
                {participant.bio}
              </p>
            </div>

            {messages.map(msg => {
              const isMe = msg.senderId === currentUser.id;
              const sender = isMe ? currentUser : getPersonaById(msg.senderId);

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {!isMe && sender && (
                    <img
                      src={sender.avatar}
                      alt={sender.name}
                      className="w-6 h-6 rounded-full object-cover shrink-0 mt-1"
                    />
                  )}
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
                    <div
                      className={`rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                        isMe
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : 'bg-white dark:bg-[#1a1d24] text-zinc-800 dark:text-zinc-200 rounded-bl-sm border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-zinc-400 mt-0.5 px-1">
                      {timeAgo(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-1 px-3 py-2 rounded-2xl bg-white dark:bg-[#1a1d24] border border-zinc-200 dark:border-zinc-800 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse"
                  style={{ animationDelay: '0.3s' }}
                />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Replies */}
          <div className="px-2.5 py-1.5 bg-white dark:bg-[#14161a] border-t border-zinc-100 dark:border-zinc-800/80 flex gap-1.5 overflow-x-auto scrollbar-none">
            {['What are you working on?', 'Tell me about yourself', 'How is the feed looking?'].map(
              prompt => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendDirectMessage(participant.id, prompt)}
                  className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors"
                >
                  {prompt}
                </button>
              )
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-2.5 bg-white dark:bg-[#14161a] border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={e => setInputMessage(e.target.value)}
              placeholder={`Message ${participant.name.split(' ')[0]}...`}
              className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition-colors"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}
    </div>
  );
};
