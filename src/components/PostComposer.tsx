import React, { useState } from 'react';
import {
  BarChart2,
  Hash,
  Image as ImageIcon,
  Smile,
  X,
} from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import type { Feeling } from '../types';

const CURATED_IMAGE_PRESETS = [
  {
    name: 'Workspace',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80',
  },
  {
    name: 'Terminal',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80',
  },
  {
    name: 'Sourdough',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  },
  {
    name: 'Street Food',
    url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1000&q=80',
  },
  {
    name: 'Sunset',
    url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1000&q=80',
  },
  {
    name: 'Fitness',
    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
  },
];

const FEELING_OPTIONS: Feeling[] = [
  { emoji: '⚡', text: 'focused' },
  { emoji: '☕', text: 'having coffee' },
  { emoji: '🤔', text: 'thinking' },
  { emoji: '✨', text: 'inspired' },
  { emoji: '💪', text: 'working out' },
  { emoji: '🍜', text: 'grabbing food' },
  { emoji: '👀', text: 'observing' },
];

export const PostComposer: React.FC = () => {
  const { currentUser, createPost, settings, openProfile } = useSocial();

  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [selectedFeeling, setSelectedFeeling] = useState<Feeling | null>(null);
  const [showFeelings, setShowFeelings] = useState(false);

  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handlePollOptionChange = (index: number, val: string) => {
    const updated = [...pollOptions];
    updated[index] = val;
    setPollOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl && !pollQuestion.trim()) return;

    setIsSubmitting(true);

    const tagMatches = content.match(/#[a-zA-Z0-9_]+/g) || [];
    const validPollOptions = pollOptions.filter(o => o.trim().length > 0);
    const pollData =
      showPollCreator && pollQuestion.trim() && validPollOptions.length >= 2
        ? {
            question: pollQuestion.trim(),
            options: validPollOptions,
          }
        : undefined;

    await createPost({
      content: content.trim(),
      image: imageUrl.trim() || undefined,
      feeling: selectedFeeling || undefined,
      poll: pollData,
      tags: tagMatches,
      groupId:
        settings.activeFeedTab === 'group_detail' && settings.activeGroupId
          ? settings.activeGroupId
          : undefined,
    });

    setContent('');
    setImageUrl('');
    setShowImagePicker(false);
    setSelectedFeeling(null);
    setShowFeelings(false);
    setShowPollCreator(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    setIsSubmitting(false);
  };

  const canSubmit = Boolean(content.trim() || imageUrl.trim() || pollQuestion.trim());

  return (
    <div className="mb-4 rounded-xl bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800/90 transition-colors">
      <form onSubmit={handleSubmit} className="p-4">
        <div className="flex items-start gap-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            onClick={() => openProfile(currentUser.id)}
            className="w-9 h-9 rounded-full object-cover shrink-0 cursor-pointer ring-1 ring-zinc-200 dark:ring-zinc-700"
          />

          <div className="flex-1 min-w-0">
            {selectedFeeling && (
              <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium">
                <span>{selectedFeeling.emoji}</span>
                <span>{selectedFeeling.text}</span>
                <button
                  type="button"
                  onClick={() => setSelectedFeeling(null)}
                  className="ml-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={`Share an update, ${currentUser.name.split(' ')[0]}...`}
              rows={content.length > 80 || imageUrl || showPollCreator ? 3 : 2}
              className="w-full resize-none text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 bg-transparent border-none focus:outline-hidden focus:ring-0 p-0 leading-relaxed"
            />

            {/* Attached Image Preview */}
            {imageUrl && (
              <div className="relative mt-3 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 max-h-64">
                <img
                  src={imageUrl}
                  alt="Post preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/65 hover:bg-black/85 text-white transition-colors"
                  title="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Image Picker Drawer */}
            {showImagePicker && (
              <div className="mt-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-2.5 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Attach photo
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowImagePicker(false)}
                    className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="url"
                  placeholder="Paste an image URL..."
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {CURATED_IMAGE_PRESETS.map(preset => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.url);
                        setShowImagePicker(false);
                      }}
                      className="group relative rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 h-12 hover:border-blue-500 transition-colors"
                      title={preset.name}
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute inset-0 bg-black/45 group-hover:bg-black/25 flex items-center justify-center text-[10px] font-medium text-white px-1 transition-colors">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Poll Creator Drawer */}
            {showPollCreator && (
              <div className="mt-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Create poll
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPollCreator(false)}
                    className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Ask a question..."
                  value={pollQuestion}
                  onChange={e => setPollQuestion(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />

                <div className="space-y-1.5">
                  {pollOptions.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={e => handlePollOptionChange(idx, e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                    />
                  ))}
                </div>

                {pollOptions.length < 4 && (
                  <button
                    type="button"
                    onClick={handleAddPollOption}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    + Add option
                  </button>
                )}
              </div>
            )}

            {/* Feelings Picker */}
            {showFeelings && (
              <div className="mt-3 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-1.5 animate-fade-in">
                {FEELING_OPTIONS.map(f => (
                  <button
                    key={f.text}
                    type="button"
                    onClick={() => {
                      setSelectedFeeling(f);
                      setShowFeelings(false);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#14161a] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 transition-colors"
                  >
                    <span>{f.emoji}</span>
                    <span>{f.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setShowImagePicker(!showImagePicker);
                setShowFeelings(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showImagePicker
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Add photo"
            >
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Photo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowFeelings(!showFeelings);
                setShowImagePicker(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showFeelings
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Add status"
            >
              <Smile className="w-4 h-4" />
              <span className="hidden sm:inline">Status</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPollCreator(!showPollCreator)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showPollCreator
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Add poll"
            >
              <BarChart2 className="w-4 h-4" />
              <span className="hidden sm:inline">Poll</span>
            </button>

            <button
              type="button"
              onClick={() => setContent(prev => (prev ? `${prev} #TechTrends ` : '#TechTrends '))}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
              title="Insert hashtag"
            >
              <Hash className="w-4 h-4" />
              <span>Tag</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !canSubmit}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
};
