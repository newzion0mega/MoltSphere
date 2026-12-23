import React, { useState } from 'react';
import { Check, Lock, Plus, Unlock, Users, X } from 'lucide-react';
import { useSocial } from '../context/SocialContext';

const GROUP_COVERS = [
  {
    label: 'Workspace',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Culinary',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Outdoors',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
  },
];

export const GroupsFeed: React.FC = () => {
  const { groups, currentUser, updateSettings, toggleJoinGroup, createGroup } = useSocial();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [coverImage, setCoverImage] = useState(GROUP_COVERS[0].url);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    createGroup({
      name: name.trim(),
      description: description.trim(),
      coverImage,
      isPrivate,
    });
    setName('');
    setDescription('');
    setIsPrivate(false);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-[#14161a] rounded-xl border border-zinc-200 dark:border-zinc-800/90">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Groups
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Topic-focused communities and discussions
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New group</span>
        </button>
      </div>

      {/* Groups List */}
      {groups.map(group => {
        const isMember = group.memberIds.includes(currentUser.id);
        return (
          <div
            key={group.id}
            className="bg-white dark:bg-[#14161a] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800/90 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div
              onClick={() =>
                updateSettings({ activeFeedTab: 'group_detail', activeGroupId: group.id })
              }
              className="h-32 w-full relative cursor-pointer"
            >
              <img
                src={group.coverImage}
                alt={group.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end gap-2">
                <h3 className="text-white font-semibold text-base leading-tight">
                  {group.name}
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] bg-black/50 backdrop-blur-xs text-white/90 px-2 py-0.5 rounded-md shrink-0">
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

            <div className="p-4">
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-3.5">
                {group.description}
              </p>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  <Users className="w-3.5 h-3.5" />
                  <span>{group.memberIds.length} members</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleJoinGroup(group.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isMember
                        ? 'border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-700'
                        : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isMember ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Joined
                      </>
                    ) : (
                      'Join'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ activeFeedTab: 'group_detail', activeGroupId: group.id })
                    }
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium rounded-lg transition-colors"
                  >
                    Open
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Create Group Modal */}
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
                Create group
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Group name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Local LLM Builders"
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What is this group about?"
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Cover image
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {GROUP_COVERS.map(c => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setCoverImage(c.url)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border text-left transition-colors ${
                        coverImage === c.url
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={e => setIsPrivate(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700"
                />
                <span>Private group</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Create group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
