import React from 'react';
import { CheckCheck, Heart, MessageSquare, Repeat, UserPlus, X } from 'lucide-react';
import { getPersonaById } from '../data/personas';
import { useSocial } from '../context/SocialContext';
import { timeAgo } from '../utils/timeAgo';

interface NotificationsDropdownProps {
  onClose: () => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({ onClose }) => {
  const { notifications, markNotificationsAsRead, openProfile } = useSocial();

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />;
      case 'comment':
        return <MessageSquare className="w-3 h-3 text-blue-500" />;
      case 'repost':
        return <Repeat className="w-3 h-3 text-emerald-500" />;
      case 'follow':
        return <UserPlus className="w-3 h-3 text-zinc-600 dark:text-zinc-300" />;
      default:
        return <Heart className="w-3 h-3 text-zinc-500" />;
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#14161a] rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden animate-modal-in">
      <div className="px-3.5 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
            Notifications
          </h3>
          <span className="text-[11px] text-zinc-400 tabular-nums">{notifications.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={markNotificationsAsRead}
            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="max-h-[360px] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/70">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 text-xs">
            No notifications yet.
          </div>
        ) : (
          notifications.map(notif => {
            const actor = getPersonaById(notif.actorId);
            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => {
                  openProfile(actor.id);
                  onClose();
                }}
                className={`w-full px-3.5 py-3 flex items-start gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-left transition-colors ${
                  !notif.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={actor.avatar}
                    alt={actor.name}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                    {getIcon(notif.type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-snug">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {actor.name}
                    </span>{' '}
                    {notif.content}
                  </p>
                  <span className="text-[11px] text-zinc-400 mt-1 block">
                    {timeAgo(notif.createdAt)}
                  </span>
                </div>

                {!notif.read && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
