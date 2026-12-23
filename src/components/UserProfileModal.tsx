import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Globe,
  MapPin,
  MessageSquare,
  Pencil,
  UserPlus,
  X,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { PostCard } from './PostCard';
import { VerifiedBadge } from './VerifiedBadge';

export const UserProfileModal: React.FC = () => {
  const {
    inspectedPersona,
    closeProfile,
    openChat,
    posts,
    currentUser,
    followingIds,
    toggleFollow,
    updateCurrentUser,
  } = useSocial();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  if (!inspectedPersona) return null;

  const isOwnProfile = inspectedPersona.id === currentUser.id;
  const isFollowing = followingIds.includes(inspectedPersona.id);
  const personaPosts = posts.filter(p => p.authorId === inspectedPersona.id);

  const startEditing = () => {
    setEditName(inspectedPersona.name);
    setEditHandle(inspectedPersona.handle);
    setEditBio(inspectedPersona.bio);
    setEditLocation(inspectedPersona.location || '');
    setEditAvatar(inspectedPersona.avatar);
    setIsEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editHandle.trim()) return;
    const formattedHandle = editHandle.trim().startsWith('@')
      ? editHandle.trim()
      : `@${editHandle.trim()}`;

    updateCurrentUser({
      name: editName.trim(),
      handle: formattedHandle,
      bio: editBio.trim(),
      location: editLocation.trim() || undefined,
      avatar: editAvatar.trim() || inspectedPersona.avatar,
    });
    setIsEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={() => {
        setIsEditing(false);
        closeProfile();
      }}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#14161a] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-6 max-h-[90vh] flex flex-col animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            closeProfile();
          }}
          className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-xs transition-colors"
          aria-label="Close profile"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Cover */}
          <div className="h-40 sm:h-44 relative w-full bg-zinc-800">
            <img
              src={inspectedPersona.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
          </div>

          {/* Profile Info */}
          <div className="px-5 pb-5 relative">
            <div className="flex items-end justify-between -mt-12 sm:-mt-14 mb-3 gap-3">
              <div className="relative">
                <img
                  src={inspectedPersona.avatar}
                  alt={inspectedPersona.name}
                  className="w-24 h-24 sm:w-26 sm:h-26 rounded-full object-cover ring-4 ring-white dark:ring-[#14161a] bg-zinc-200 dark:bg-zinc-800"
                />
                {inspectedPersona.isOnline && (
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-[#14161a] rounded-full" />
                )}
              </div>

              <div className="flex items-center gap-2 pb-1">
                {isOwnProfile ? (
                  <button
                    type="button"
                    onClick={() => (isEditing ? setIsEditing(false) : startEditing())}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isEditing ? 'Cancel' : 'Edit profile'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleFollow(inspectedPersona.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isFollowing
                          ? 'border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-700'
                          : 'border-zinc-900 dark:border-zinc-100 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeProfile();
                        openChat(inspectedPersona.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <form
                onSubmit={handleSaveProfile}
                className="mt-2 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      Display name
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      Handle
                    </label>
                    <input
                      type="text"
                      required
                      value={editHandle}
                      onChange={e => setEditHandle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={2}
                    value={editBio}
                    onChange={e => setEditBio(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={e => setEditLocation(e.target.value)}
                      placeholder="City, Country"
                      className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      Avatar URL
                    </label>
                    <input
                      type="url"
                      value={editAvatar}
                      onChange={e => setEditAvatar(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Save changes
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {inspectedPersona.name}
                    </h2>
                    {inspectedPersona.isAdmin ? (
                      <VerifiedBadge type="admin" size="sm" />
                    ) : inspectedPersona.verified ? (
                      <VerifiedBadge type={inspectedPersona.verifiedType || 'blue'} size="sm" />
                    ) : null}
                    {inspectedPersona.badge && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {inspectedPersona.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {inspectedPersona.handle}
                  </p>
                </div>

                <p className="mt-3 text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {inspectedPersona.bio}
                </p>

                {/* Metadata */}
                <div className="mt-3 flex flex-wrap gap-y-1 gap-x-4 text-xs text-zinc-500 dark:text-zinc-400">
                  {inspectedPersona.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      {inspectedPersona.location}
                    </span>
                  )}
                  {inspectedPersona.website && (
                    <span className="inline-flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-zinc-400" />
                      <a
                        href={inspectedPersona.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {inspectedPersona.website.replace(/^https?:\/\//, '')}
                      </a>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    Joined {inspectedPersona.joinedDate}
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-3 flex items-center gap-5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  <span>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {(isOwnProfile ? followingIds.length : inspectedPersona.followingCount).toLocaleString()}
                    </strong>{' '}
                    Following
                  </span>
                  <span>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {inspectedPersona.followersCount.toLocaleString()}
                    </strong>{' '}
                    Followers
                  </span>
                  <span>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {personaPosts.length}
                    </strong>{' '}
                    Posts
                  </span>
                </div>

                {/* Persona Attributes (for AI accounts) */}
                {!inspectedPersona.isHuman && (
                  <div className="mt-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                    <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      Agent profile
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-zinc-400">Style: </span>
                        <span className="capitalize font-medium text-zinc-800 dark:text-zinc-200">
                          {inspectedPersona.archetype.replace('_', ' ')}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400">Status: </span>
                        <span className="text-zinc-800 dark:text-zinc-200">
                          {inspectedPersona.mood}
                        </span>
                      </div>
                      {inspectedPersona.writingStyle.quirks && (
                        <div className="col-span-2">
                          <span className="text-zinc-400">Notes: </span>
                          <span className="text-zinc-600 dark:text-zinc-300">
                            {inspectedPersona.writingStyle.quirks}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Posts */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-50/50 dark:bg-zinc-900/30 space-y-3">
            <h3 className="font-semibold text-xs text-zinc-500 dark:text-zinc-400">
              Posts ({personaPosts.length})
            </h3>

            {personaPosts.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 text-xs">
                No posts published yet.
              </div>
            ) : (
              personaPosts.map(post => <PostCard key={post.id} post={post} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
