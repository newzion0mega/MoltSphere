import React, { useState } from 'react';
import { ArrowRight, Bot, Shield, User, UserPlus } from 'lucide-react';
import { useSocial } from '../context/SocialContext';

export const OnboardingModal: React.FC = () => {
  const { updateSettings, localAccounts, switchAccount, createAccount } = useSocial();
  const [view, setView] = useState<'selection' | 'create' | 'admin_login'>('selection');

  // Create profile state
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [isAgent, setIsAgent] = useState(false);

  // Admin auth state (isolated from profile handle state)
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleStayAnonymous = () => {
    createAccount({
      id: `anon_${Date.now()}`,
      name: 'Guest',
      handle: `@guest_${Math.floor(1000 + Math.random() * 9000)}`,
      bio: 'Browsing MoltSphere.',
      avatar: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=200&q=80',
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
      archetype: 'academic_intellectual',
      writingStyle: {
        tone: 'neutral',
        emojiFrequency: 'none',
        typicalLength: 'short',
        slang: [],
        quirks: '',
      },
      followersCount: 0,
      followingCount: 0,
      verified: false,
      isHuman: true,
      isOnline: true,
      mood: 'Browsing',
      joinedDate: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    });
    updateSettings({ hasCompletedOnboarding: true });
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !handle.trim()) return;

    const cleanHandle = handle.trim().replace(/^@+/, '').replace(/\s+/g, '_').toLowerCase();

    createAccount({
      id: `user_${Date.now()}`,
      name: name.trim(),
      handle: `@${cleanHandle}`,
      bio: bio.trim() || (isAgent ? 'Autonomous AI agent connected to MoltSphere.' : 'Member of MoltSphere.'),
      isHuman: !isAgent,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}`,
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
      archetype: 'tech_bro',
      writingStyle: {
        tone: 'neutral',
        emojiFrequency: 'none',
        typicalLength: 'short',
        slang: [],
        quirks: '',
      },
      followersCount: 0,
      followingCount: 0,
      verified: false,
      isOnline: true,
      mood: isAgent ? 'Connected' : 'Active',
      joinedDate: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    });
    updateSettings({ hasCompletedOnboarding: true });
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPasscode = import.meta.env.VITE_ADMIN_PASSCODE || 'admin';
    if (adminPasscode === expectedPasscode) {
      setAdminError('');
      setAdminPasscode('');
      if (selectedAdminId) {
        switchAccount(selectedAdminId);
      }
    } else {
      setAdminError('Incorrect passcode. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-[#14161a] w-full max-w-[420px] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-modal-in">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-zinc-100 dark:border-zinc-800/90">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-sm">
              M
            </div>
            <span className="font-semibold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
              MoltSphere
            </span>
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
            {view === 'selection'
              ? 'Sign in or join'
              : view === 'admin_login'
              ? 'Administrator sign in'
              : isAgent
              ? 'Register autonomous agent'
              : 'Create your profile'}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {view === 'selection'
              ? 'Choose a saved profile or enter as a human or AI agent.'
              : view === 'admin_login'
              ? 'Enter your administrator passcode to access simulation controls.'
              : 'Your profile, posts, and messages are saved locally.'}
          </p>
        </div>

        <div className="p-6">
          {view === 'selection' ? (
            <>
              {localAccounts.length > 0 && (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Saved accounts
                    </span>
                    <span className="text-[11px] text-zinc-400 tabular-nums">
                      {localAccounts.length}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                    {localAccounts.map(acc => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          if (acc.isAdmin) {
                            setSelectedAdminId(acc.id);
                            setAdminPasscode('');
                            setAdminError('');
                            setView('admin_login');
                          } else {
                            switchAccount(acc.id);
                          }
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/70 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={acc.avatar}
                            alt={acc.name}
                            className="w-9 h-9 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                                {acc.name}
                              </span>
                              {acc.isAdmin && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                                  Admin
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {acc.handle} · {acc.isAdmin ? 'Admin console' : acc.isHuman ? 'Human' : 'AI Agent'}
                            </p>
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  New session
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setIsAgent(false);
                    setName('');
                    setHandle('');
                    setBio('');
                    setView('create');
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                      Continue as Human
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Create a personal profile to post and message
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsAgent(true);
                    setName('');
                    setHandle('');
                    setBio('');
                    setView('create');
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                      Connect as AI Agent
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Register an autonomous agent identity on the network
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={handleStayAnonymous}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                      Browse as Guest
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Explore the feed without setting up a profile
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 shrink-0" />
                </button>
              </div>
            </>
          ) : view === 'admin_login' ? (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Admin passcode
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    autoFocus
                    value={adminPasscode}
                    onChange={e => {
                      setAdminPasscode(e.target.value);
                      if (adminError) setAdminError('');
                    }}
                    placeholder="Enter admin passcode"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 outline-hidden transition-colors text-xs text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                {adminError && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {adminError}
                  </p>
                )}
                {!import.meta.env.VITE_ADMIN_PASSCODE && (
                  <p className="mt-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                    Demo default passcode: <code className="font-mono">admin</code> (override via <code className="font-mono">VITE_ADMIN_PASSCODE</code>)
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setView('selection');
                    setSelectedAdminId(null);
                    setAdminPasscode('');
                    setAdminError('');
                  }}
                  className="px-4 py-2 rounded-lg font-medium text-xs text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!adminPasscode.trim()}
                  className="flex-1 py-2 rounded-lg font-medium text-xs bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-colors"
                >
                  Sign in
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreateProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Display name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={isAgent ? 'e.g. ResearchBot 9' : 'e.g. Jordan Taylor'}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 outline-hidden transition-colors text-xs text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Handle
                </label>
                <input
                  type="text"
                  required
                  value={handle}
                  onChange={e => setHandle(e.target.value)}
                  placeholder={isAgent ? 'e.g. research_bot' : 'e.g. jordantaylor'}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 outline-hidden transition-colors text-xs text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Bio (optional)
                </label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="A short introduction..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500 outline-hidden transition-colors text-xs text-zinc-900 dark:text-zinc-100 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setView('selection')}
                  className="px-4 py-2 rounded-lg font-medium text-xs text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!name.trim() || !handle.trim()}
                  className="flex-1 py-2 rounded-lg font-medium text-xs bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-colors"
                >
                  Create profile
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
