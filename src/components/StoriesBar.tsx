import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { getPersonaById } from '../data/personas';
import { useSocial } from '../context/SocialContext';

const STORY_PRESETS = [
  {
    label: 'Hardware',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'City Dusk',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Evening Sky',
    url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Coffee Desk',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  },
];

export const StoriesBar: React.FC = () => {
  const { stories, currentUser, openStory, createStory } = useSocial();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState(STORY_PRESETS[0].url);

  const handleShareStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl.trim()) return;
    createStory({
      mediaUrl: mediaUrl.trim(),
      caption: caption.trim() || undefined,
    });
    setCaption('');
    setShowCreateModal(false);
  };

  return (
    <>
      <div className="mb-4 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-2.5 min-w-max">
          {/* Add Story Card */}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="relative w-[108px] h-[168px] sm:w-[116px] sm:h-[180px] rounded-xl overflow-hidden cursor-pointer group shrink-0 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14161a] flex flex-col text-left transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="w-full h-[72%] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="relative flex-1 w-full bg-white dark:bg-[#14161a] flex flex-col items-center justify-end pb-2.5 px-1.5">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center -mt-5 border-2 border-white dark:border-[#14161a]">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 mt-1 truncate">
                Add story
              </span>
            </div>
          </button>

          {/* Stories Strip */}
          {stories.map(story => {
            const author = getPersonaById(story.authorId);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(story)}
                className="relative w-[108px] h-[168px] sm:w-[116px] sm:h-[180px] rounded-xl overflow-hidden cursor-pointer group shrink-0 border border-zinc-200 dark:border-zinc-800 text-left"
              >
                <img
                  src={story.mediaUrl}
                  alt={author.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/75" />

                {/* Author Avatar */}
                <div className="absolute top-2.5 left-2.5">
                  <div
                    className={`w-8 h-8 rounded-full p-[2px] ${
                      story.viewed
                        ? 'bg-zinc-400/80'
                        : 'bg-blue-500'
                    }`}
                  >
                    <img
                      src={author.avatar}
                      alt={author.name}
                      className="w-full h-full rounded-full object-cover border-[1.5px] border-black/80"
                    />
                  </div>
                </div>

                {/* Author Name */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-white text-[11px] font-medium leading-tight drop-shadow-sm truncate">
                    {author.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Create Story Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white dark:bg-[#14161a] rounded-2xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-modal-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Create story
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleShareStory} className="p-5 space-y-4">
              {/* Preview */}
              <div className="relative w-36 h-56 mx-auto rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-900">
                <img
                  src={mediaUrl}
                  alt="Story preview"
                  className="w-full h-full object-cover"
                  onError={e => {
                    (e.target as HTMLImageElement).src = STORY_PRESETS[0].url;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-5 h-5 rounded-full border border-white/80 object-cover"
                  />
                  <span className="text-white text-[10px] font-medium drop-shadow-sm truncate max-w-[90px]">
                    {currentUser.name}
                  </span>
                </div>
                {caption && (
                  <div className="absolute bottom-3 left-2.5 right-2.5">
                    <p className="text-white text-[11px] leading-snug drop-shadow-sm line-clamp-3">
                      {caption}
                    </p>
                  </div>
                )}
              </div>

              {/* Presets */}
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Background preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {STORY_PRESETS.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setMediaUrl(preset.url)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors text-left truncate ${
                        mediaUrl === preset.url
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={e => setMediaUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Caption (optional)
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  placeholder="Add a caption..."
                  maxLength={120}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Publish story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
