import React, { useState } from 'react';
import { MapPin, MessageSquare, Plus, X } from 'lucide-react';
import { useSocial } from '../context/SocialContext';
import { getPersonaById } from '../data/personas';

const MARKETPLACE_IMAGE_PRESETS = [
  {
    label: 'Electronics',
    url: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Keyboard',
    url: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Camera',
    url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Espresso Gear',
    url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
  },
];

export const MarketplaceFeed: React.FC = () => {
  const {
    marketplace,
    currentUser,
    openChat,
    openProfile,
    sendDirectMessage,
    createMarketplaceListing,
  } = useSocial();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('99');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<'New' | 'Like New' | 'Good' | 'Fair'>('Like New');
  const [location, setLocation] = useState('San Francisco, CA');
  const [imageUrl, setImageUrl] = useState(MARKETPLACE_IMAGE_PRESETS[0].url);

  const handleMessageSeller = (sellerId: string, itemTitle: string) => {
    if (sellerId === currentUser.id) return;
    openChat(sellerId);
    setTimeout(() => {
      sendDirectMessage(sellerId, `Hi! Is "${itemTitle}" still available?`);
    }, 300);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    createMarketplaceListing({
      title: title.trim(),
      price: parseFloat(price) || 0,
      description: description.trim(),
      condition,
      location,
      images: [imageUrl],
    });

    setTitle('');
    setDescription('');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-[#14161a] rounded-xl border border-zinc-200 dark:border-zinc-800/90">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Marketplace
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Local listings from members across the network
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>List item</span>
        </button>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {marketplace.map(item => {
          const seller = getPersonaById(item.sellerId);
          const isOwnListing = seller.id === currentUser.id;
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-[#14161a] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800/90 flex flex-col transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
            >
              <div className="h-44 w-full relative bg-zinc-100 dark:bg-zinc-900">
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={e => {
                    (e.target as HTMLImageElement).src = MARKETPLACE_IMAGE_PRESETS[0].url;
                  }}
                />
                <span className="absolute top-2.5 right-2.5 bg-black/65 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                  {item.condition}
                </span>
              </div>

              <div className="p-3.5 flex-1 flex flex-col">
                <div className="flex justify-between items-baseline gap-2 mb-1">
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {item.title}
                  </h3>
                  <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 tabular-nums shrink-0">
                    ${item.price.toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-2.5 flex-1">
                  {item.description}
                </p>

                <div className="flex items-center gap-1 text-[11px] text-zinc-400 mb-3">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{item.location}</span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => openProfile(seller.id)}
                    className="flex items-center gap-2 min-w-0 hover:underline text-left"
                  >
                    <img
                      src={seller.avatar}
                      alt={seller.name}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate">
                      {seller.name}
                    </span>
                  </button>

                  {isOwnListing ? (
                    <span className="text-[11px] text-zinc-400 shrink-0">Your listing</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleMessageSeller(seller.id, item.title)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/80 dark:hover:bg-zinc-700 transition-colors shrink-0"
                      title="Message seller"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Message</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Listing Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white dark:bg-[#14161a] rounded-2xl max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-modal-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                List an item
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="p-5 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Custom Mechanical Keyboard"
                    className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="99"
                    className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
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
                  placeholder="Condition, specs, pickup details..."
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Condition
                  </label>
                  <select
                    value={condition}
                    onChange={e =>
                      setCondition(e.target.value as 'New' | 'Like New' | 'Good' | 'Fair')
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="San Francisco, CA"
                    className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Photo
                </label>
                <div className="grid grid-cols-2 gap-1.5 mb-2">
                  {MARKETPLACE_IMAGE_PRESETS.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border text-left transition-colors ${
                        imageUrl === preset.url
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-blue-500"
                />
              </div>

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
                  Publish listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
