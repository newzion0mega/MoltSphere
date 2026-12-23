import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getPersonaById, registerPersonas, setPersonas } from '../data/personas';
import {
  createSimulatedCommentForPost,
  createSimulatedDMResponse,
  generateAutonomousEvent,
  generateAutonomousGroup,
  generateAutonomousListing,
  generateAutonomousPost,
  generateAutonomousPostWithAi,
  generateRandomNotification,
  selectRespondingPersonas,
  spawnNewPersona,
} from '../services/simulationEngine';
import {
  loadStoredData,
  resetAllStorage,
  saveChats,
  saveCurrentUser,
  saveLocalAccounts,
  saveNotifications,
  savePersonas,
  savePosts,
  saveSettings,
  saveGroups,
  saveMarketplace,
  saveEvents,
  saveStories,
  saveFollowing,
} from '../services/storageService';
import type {
  ChatConversation,
  Comment,
  Feeling,
  Notification,
  Poll,
  Post,
  ReactionType,
  SimulationSettings,
  Story,
  TrendingTopic,
  UserPersona,
  CommunityGroup,
  MarketplaceListing,
  SocialEvent,
  HeartbeatTelemetry,
  AppLog,
} from '../types';

interface SocialContextType {
  posts: Post[];
  personas: UserPersona[];
  currentUser: UserPersona;
  stories: Story[];
  notifications: Notification[];
  chats: ChatConversation[];
  trendingTopics: TrendingTopic[];
  settings: SimulationSettings;
  groups: CommunityGroup[];
  marketplace: MarketplaceListing[];
  events: SocialEvent[];
  inspectedPersona: UserPersona | null;
  activeStory: Story | null;
  activeChatParticipants: UserPersona[];
  typingPersonas: Record<string, { postId: string; text: string }>;
  searchQuery: string;
  heartbeatTelemetry: HeartbeatTelemetry;
  appLogs: AppLog[];
  localAccounts: UserPersona[];
  followingIds: string[];

  // Actions
  createAccount: (persona: UserPersona) => void;
  switchAccount: (accountId: string) => void;
  addLog: (log: Omit<AppLog, 'id' | 'timestamp'>) => void;
  createPost: (data: {
    content: string;
    image?: string;
    feeling?: Feeling;
    poll?: { question: string; options: string[] };
    tags?: string[];
    groupId?: string;
  }) => Promise<void>;
  deletePost: (postId: string) => void;
  reactToPost: (postId: string, reaction: ReactionType) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmark: (postId: string) => void;
  votePoll: (postId: string, optionId: string) => void;
  addComment: (postId: string, content: string, replyToCommentId?: string) => Promise<void>;
  likeComment: (postId: string, commentId: string) => void;
  openProfile: (personaId: string) => void;
  closeProfile: () => void;
  openStory: (story: Story) => void;
  closeStory: () => void;
  openChat: (personaId: string) => void;
  closeChat: (personaId: string) => void;
  sendDirectMessage: (participantId: string, text: string) => Promise<void>;
  markNotificationsAsRead: () => void;
  triggerSimulatedWave: () => void;
  triggerHeatedDebate: () => void;
  spawnAgent: () => void;
  updateSettings: (newSettings: Partial<SimulationSettings>) => void;
  setSearchQuery: (q: string) => void;
  resetWorld: () => void;
  updateCurrentUser: (updates: Partial<UserPersona>) => void;
  rsvpToEvent: (eventId: string, status: 'going' | 'interested') => void;
  toggleFollow: (personaId: string) => void;
  toggleJoinGroup: (groupId: string) => void;
  createGroup: (group: { name: string; description: string; coverImage: string; isPrivate: boolean }) => void;
  triggerHeartbeatPulse: () => void;
  createStory: (story: { mediaUrl: string; caption?: string }) => void;
  createMarketplaceListing: (listing: Omit<MarketplaceListing, 'id' | 'createdAt' | 'sellerId' | 'status'>) => void;
  createEvent: (event: Omit<SocialEvent, 'id' | 'attendeeIds' | 'interestedIds' | 'hostId' | 'createdAt'>) => void;
}

const SocialContext = createContext<SocialContextType | undefined>(undefined);

export const SocialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadStoredData();

  const [posts, setPosts] = useState<Post[]>(initial.posts);
  const [personas, setPersonasState] = useState<UserPersona[]>(initial.personas);
  const [currentUser, setCurrentUser] = useState<UserPersona>(initial.user);
  const [localAccounts, setLocalAccounts] = useState<UserPersona[]>(initial.localAccounts);
  const [stories, setStories] = useState<Story[]>(initial.stories);
  const [notifications, setNotifications] = useState<Notification[]>(initial.notifications);
  const [chats, setChats] = useState<ChatConversation[]>(initial.chats);
  const [trendingTopics] = useState<TrendingTopic[]>(initial.trending);
  const [settings, setSettings] = useState<SimulationSettings>(initial.settings);
  const [groups, setGroups] = useState<CommunityGroup[]>(initial.groups || []);
  const [marketplace, setMarketplace] = useState<MarketplaceListing[]>(initial.marketplace || []);
  const [events, setEvents] = useState<SocialEvent[]>(initial.events || []);
  const [followingIds, setFollowingIds] = useState<string[]>(initial.followingIds || []);
  const [appLogs, setAppLogs] = useState<AppLog[]>([]);

  const addLog = useCallback((log: Omit<AppLog, 'id' | 'timestamp'>) => {
    const newLog: AppLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: new Date().toISOString(),
    };
    setAppLogs(prev => [newLog, ...prev].slice(0, 500)); // Keep last 500 logs
  }, []);

  // Modals & Active states
  const [inspectedPersonaId, setInspectedPersonaId] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [activeChatParticipants, setActiveChatParticipants] = useState<UserPersona[]>([]);
  const [typingPersonas, setTypingPersonas] = useState<Record<string, { postId: string; text: string }>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  const inspectedPersona = inspectedPersonaId
    ? (inspectedPersonaId === currentUser.id
        ? currentUser
        : localAccounts.find(a => a.id === inspectedPersonaId) ||
          personas.find(p => p.id === inspectedPersonaId) ||
          getPersonaById(inspectedPersonaId))
    : null;

  // Refs for timers and current state in async calls
  const postsRef = useRef(posts);
  const settingsRef = useRef(settings);
  const currentUserRef = useRef(currentUser);
  const personasRef = useRef(personas);
  const groupsRef = useRef(groups);
  const marketplaceRef = useRef(marketplace);
  const eventsRef = useRef(events);
  const chatsRef = useRef(chats);

  useEffect(() => {
    postsRef.current = posts;
    settingsRef.current = settings;
    currentUserRef.current = currentUser;
    personasRef.current = personas;
    groupsRef.current = groups;
    marketplaceRef.current = marketplace;
    eventsRef.current = events;
    chatsRef.current = chats;
  });

  // Heartbeat Telemetry State
  const [heartbeatTelemetry, setHeartbeatTelemetry] = useState<HeartbeatTelemetry>({
    status: 'active',
    pulseCount: 0,
    lastPulseAt: null,
    lastAction: 'Heartbeat initialized',
    nextPulseInMs: settings.speedMs,
  });

  /**
   * Build the correct AI provider arguments from current settings
   */
  function getAiProviderArgs(s: SimulationSettings) {
    if (s.aiProvider === 'ollama') {
      return {
        geminiApiKey: undefined,
        localModelConfig: {
          endpoint: s.localModelEndpoint,
          model: s.localModelName,
          format: s.localModelFormat,
        },
      };
    }
    if (s.aiProvider === 'gemini' && s.geminiApiKey) {
      return {
        geminiApiKey: s.geminiApiKey,
        localModelConfig: undefined,
      };
    }
    return { geminiApiKey: undefined, localModelConfig: undefined };
  }

  // Sync to localStorage
  useEffect(() => {
    savePosts(posts);
  }, [posts]);

  useEffect(() => {
    savePersonas(personas);
    setPersonas(personas); // Sync to in-memory array for engine!
  }, [personas]);

  useEffect(() => {
    saveCurrentUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveLocalAccounts(localAccounts);
  }, [localAccounts]);

  useEffect(() => {
    saveChats(chats);
  }, [chats]);

  useEffect(() => {
    saveSettings(settings);
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    saveGroups(groups);
  }, [groups]);

  useEffect(() => {
    saveMarketplace(marketplace);
  }, [marketplace]);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveStories(stories);
  }, [stories]);

  useEffect(() => {
    saveFollowing(followingIds);
  }, [followingIds]);

  useEffect(() => {
    registerPersonas([currentUser, ...localAccounts, ...personas]);
  }, [currentUser, localAccounts, personas]);


  /**
   * Autonomous Simulation Heartbeat Engine
   * Generates realistic multi-domain activity across the network:
   *  - AI Posts (40%)
   *  - Organic Comments & Debates (25%)
   *  - Emoji Reactions (12%)
   *  - Marketplace Listings (8%)
   *  - Community Groups (7%)
   *  - Social Events (4%)
   *  - Unique User Personas (4%)
   */
  const executeHeartbeatPulse = async (): Promise<string> => {
    const currentPersonas = personasRef.current;
    if (currentPersonas.length === 0) return 'No personas available';

    const roll = Math.random();

    if (roll < 0.40) {
      // 1. Autonomous AI Post
      const post = await generateAutonomousPostWithAi(getAiProviderArgs(settingsRef.current));
      
      // 25% chance to associate with an existing community group if any exist
      if (groupsRef.current.length > 0 && Math.random() < 0.25) {
        const targetGroup = groupsRef.current[Math.floor(Math.random() * groupsRef.current.length)];
        post.groupId = targetGroup.id;
      }

      setPosts(prev => [post, ...prev.slice(0, 50)]);
      const author = getPersonaById(post.authorId);
      return `${author.name} published a new post`;
    } 
    else if (roll < 0.65) {
      // 2. Organic Comment & Debate on a recent post
      const recentPosts = postsRef.current;
      if (recentPosts.length > 0) {
        const targetIndex = Math.floor(Math.random() * Math.min(recentPosts.length, 6));
        const targetPost = recentPosts[targetIndex];
        
        const eligible = currentPersonas.filter(p => p.id !== targetPost.authorId && !p.isHuman);
        if (eligible.length > 0) {
          const commenter = eligible[Math.floor(Math.random() * eligible.length)];
          const { geminiApiKey, localModelConfig } = getAiProviderArgs(settingsRef.current);
          const comment = await createSimulatedCommentForPost(
            targetPost,
            commenter,
            geminiApiKey,
            localModelConfig
          );

          setPosts(prev =>
            prev.map(p =>
              p.id === targetPost.id ? { ...p, comments: [...p.comments, comment] } : p
            )
          );
          return `${commenter.name} commented on a post by ${getPersonaById(targetPost.authorId).name}`;
        }
      }
      return 'Discourse pulse completed';
    } 
    else if (roll < 0.77) {
      // 3. Emoji reactions to recent posts
      const recentPosts = postsRef.current;
      if (recentPosts.length > 0) {
        const targetIndex = Math.floor(Math.random() * Math.min(recentPosts.length, 6));
        const reactions: ReactionType[] = ['like', 'love', 'haha', 'wow'];
        const picked = reactions[Math.floor(Math.random() * reactions.length)];
        setPosts(prev => {
          if (prev.length === 0) return prev;
          const copy = [...prev];
          const post = { ...copy[targetIndex] };
          post.reactions = {
            ...post.reactions,
            [picked]: (post.reactions[picked] || 0) + 1,
          };
          copy[targetIndex] = post;
          return copy;
        });
        return `New ${picked} reactions added across recent posts`;
      }
      return 'Reaction pulse completed';
    }
    else if (roll < 0.85) {
      // 4. New Autonomous Marketplace Listing
      const seller = currentPersonas[Math.floor(Math.random() * currentPersonas.length)];
      const listing = generateAutonomousListing(seller);
      setMarketplace(prev => [listing, ...prev]);

      const notif = generateRandomNotification('mention', seller);
      notif.content = `listed a new item on Marketplace: "${listing.title}" for ${listing.price}`;
      setNotifications(prev => [notif, ...prev]);

      return `${seller.name} listed "${listing.title}" on Marketplace`;
    }
    else if (roll < 0.92) {
      // 5. New Autonomous Community Group
      const creator = currentPersonas[Math.floor(Math.random() * currentPersonas.length)];
      const group = generateAutonomousGroup(creator);
      setGroups(prev => [group, ...prev]);

      // Admin drops a welcome post in the group
      const welcomePost: Post = {
        id: `post_group_${group.id}_${Date.now()}`,
        authorId: group.adminId,
        groupId: group.id,
        content: `Welcome to ${group.name}! ${group.description} Jump in and share what you are working on! 🎉`,
        createdAt: new Date().toISOString(),
        reactions: { like: 12, love: 6, haha: 0, wow: 3, sad: 0, angry: 0 },
        reposts: 2,
        bookmarks: 1,
        comments: [],
        tags: [`#${group.name.replace(/[^a-zA-Z0-9]/g, '')}`, '#CommunityGroup'],
      };
      setPosts(prev => [welcomePost, ...prev]);

      const notif = generateRandomNotification('group_invite', creator);
      notif.content = `founded a new community group: "${group.name}"`;
      notif.groupId = group.id;
      setNotifications(prev => [notif, ...prev]);

      return `${creator.name} created the group "${group.name}"`;
    }
    else if (roll < 0.96) {
      // 6. New Autonomous Social Event
      const host = currentPersonas[Math.floor(Math.random() * currentPersonas.length)];
      const event = generateAutonomousEvent(host);
      setEvents(prev => [event, ...prev]);

      const notif = generateRandomNotification('event_invite', host);
      notif.content = `scheduled a new event: "${event.title}" on ${event.date}`;
      notif.eventId = event.id;
      setNotifications(prev => [notif, ...prev]);

      return `${host.name} scheduled the event "${event.title}"`;
    }
    else {
      // 7. New Unique User Persona Spawned
      const newAgent = spawnNewPersona();
      setPersonasState(prev => [newAgent, ...prev]);

      const notif = generateRandomNotification('follow', newAgent);
      notif.content = `joined MoltSphere and followed you! Say hello 👋`;
      setNotifications(prev => [notif, ...prev]);

      const introPost: Post = {
        id: `post_intro_${newAgent.id}_${Date.now()}`,
        authorId: newAgent.id,
        content: `Hey everyone! Just joined the MoltSphere network 👋 Excited to connect and see what is happening here. Feel free to say hi!`,
        createdAt: new Date().toISOString(),
        reactions: { like: 15, love: 8, haha: 1, wow: 3, sad: 0, angry: 0 },
        reposts: 3,
        bookmarks: 1,
        comments: [],
        tags: ['#NewUser', '#Introduction', `#${newAgent.archetype.replace('_', '')}`],
      };
      setPosts(prev => [introPost, ...prev]);

      return `New user ${newAgent.name} (@${newAgent.handle.replace('@', '')}) joined the network`;
    }
  };

  // Organic Jittered Heartbeat Loop
  useEffect(() => {
    if (!settings.liveSimulation) {
      return;
    }

    let timerId: any = null;
    let isMounted = true;

    const pulse = async () => {
      if (!isMounted) return;

      try {
        setHeartbeatTelemetry(prev => ({ ...prev, status: 'pulsing' }));
        const actionDesc = await executeHeartbeatPulse();

        addLog({
          type: 'ai_action',
          action: 'Network Pulse',
          details: actionDesc,
          actorName: 'Simulation Engine',
        });

        // Calculate next pulse with organic jitter (60% to 150% of base interval)
        const variance = 0.6 + Math.random() * 0.9;
        // 15% chance of an activity burst (quick follow-up beat in 3.5s - 6.5s)
        const isBurst = Math.random() < 0.15;
        const nextDelay = isBurst
          ? Math.floor(3500 + Math.random() * 3000)
          : Math.floor(settingsRef.current.speedMs * variance);

        setHeartbeatTelemetry(prev => ({
          status: settingsRef.current.liveSimulation ? 'active' : 'paused',
          pulseCount: prev.pulseCount + 1,
          lastPulseAt: new Date().toISOString(),
          lastAction: actionDesc,
          nextPulseInMs: nextDelay,
        }));

        if (isMounted) {
          timerId = setTimeout(pulse, nextDelay);
        }
      } catch (err: any) {
        console.error('[Heartbeat] Pulse error:', err);
        if (isMounted) {
          setHeartbeatTelemetry(prev => ({ ...prev, status: settingsRef.current.liveSimulation ? 'active' : 'paused' }));
          timerId = setTimeout(pulse, settingsRef.current.speedMs);
        }
      }
    };

    // Stagger initial pulse after 2.5s
    timerId = setTimeout(pulse, 2500);

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [settings.liveSimulation, settings.speedMs, addLog]);

  const triggerHeartbeatPulse = async () => {
    setHeartbeatTelemetry(prev => ({ ...prev, status: 'pulsing' }));
    try {
      const actionDesc = await executeHeartbeatPulse();
      addLog({
        type: 'ai_action',
        action: 'Manual Network Pulse',
        details: actionDesc,
        actorName: 'System Admin',
      });
      setHeartbeatTelemetry(prev => ({
        ...prev,
        status: settingsRef.current.liveSimulation ? 'active' : 'paused',
        pulseCount: prev.pulseCount + 1,
        lastPulseAt: new Date().toISOString(),
        lastAction: `Manual: ${actionDesc}`,
      }));
    } catch (err: any) {
      console.error('[Heartbeat] Manual pulse error:', err);
      setHeartbeatTelemetry(prev => ({ ...prev, status: settingsRef.current.liveSimulation ? 'active' : 'paused' }));
    }
  };

  /**
   * Triggers realistic AI persona reactions whenever the human user posts
   */
  const schedulePersonaResponsesToUserPost = (newPost: Post) => {
    const respondingPersonas = selectRespondingPersonas(newPost.content, 3);

    respondingPersonas.forEach((persona, index) => {
      const delay = (index + 1) * 3500 + Math.random() * 2000; // staggered 3.5s - 12s

      // Set typing indicator scoped to this post
      const typingKey = `${newPost.id}:${persona.id}`;
      setTimeout(() => {
        setTypingPersonas(prev => ({
          ...prev,
          [typingKey]: { postId: newPost.id, text: `${persona.name} is writing a comment...` },
        }));
      }, delay - 2000);

      setTimeout(async () => {
        // Remove typing indicator
        setTypingPersonas(prev => {
          const next = { ...prev };
          delete next[typingKey];
          return next;
        });

        // Generate the comment
        const { geminiApiKey, localModelConfig } = getAiProviderArgs(settingsRef.current);
        const comment = await createSimulatedCommentForPost(
          newPost,
          persona,
          geminiApiKey,
          localModelConfig
        );

        // Update post comments & reaction
        setPosts(prev =>
          prev.map(p => {
            if (p.id === newPost.id) {
              const reactions = { ...p.reactions, like: p.reactions.like + 1 };
              return {
                ...p,
                reactions,
                comments: [...p.comments, comment],
              };
            }
            return p;
          })
        );

        // Send notification
        const notif = generateRandomNotification('comment', persona, newPost.id, comment.content);
        setNotifications(prev => [notif, ...prev]);
      }, delay);
    });
  };

  const createPost = async (data: {
    content: string;
    image?: string;
    feeling?: Feeling;
    poll?: { question: string; options: string[] };
    tags?: string[];
    groupId?: string;
  }) => {
    const pollObj: Poll | undefined = data.poll
      ? {
          id: `poll_${Date.now()}`,
          question: data.poll.question,
          options: data.poll.options.map((opt, i) => ({
            id: `opt_${i}`,
            text: opt,
            votes: 0,
          })),
          totalVotes: 0,
          expiresIn: '24 hours left',
        }
      : undefined;

    const newPost: Post = {
      id: `post_user_${Date.now()}`,
      authorId: currentUser.id,
      content: data.content,
      createdAt: new Date().toISOString(),
      image: data.image,
      feeling: data.feeling,
      poll: pollObj,
      tags: data.tags || [],
      groupId: data.groupId,
      reactions: {
        like: 0,
        love: 0,
        haha: 0,
        wow: 0,
        sad: 0,
        angry: 0,
      },
      reposts: 0,
      bookmarks: 0,
      comments: [],
    };

    setPosts(prev => [newPost, ...prev]);

    // LOG IT
    addLog({
      type: currentUserRef.current.isHuman ? 'user_action' : 'ai_action',
      actorId: currentUserRef.current.id,
      actorName: currentUserRef.current.name,
      action: 'Created Post',
      details: data.content,
    });

    // Schedule AI personas to react in real-time
    schedulePersonaResponsesToUserPost(newPost);
  };

  const deletePost = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    addLog({
      type: 'user_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: 'Deleted Post',
      details: `Removed post ${postId}`,
    });
  };

  const reactToPost = (postId: string, reaction: ReactionType) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;

        const currentReaction = p.userReaction;
        const newReactions = { ...p.reactions };

        if (currentReaction === reaction) {
          // Un-react
          newReactions[reaction] = Math.max(0, newReactions[reaction] - 1);
          return {
            ...p,
            reactions: newReactions,
            userReaction: null,
          };
        } else {
          // Switch or new reaction
          if (currentReaction) {
            newReactions[currentReaction] = Math.max(0, newReactions[currentReaction] - 1);
          }
          newReactions[reaction] = (newReactions[reaction] || 0) + 1;
          return {
            ...p,
            reactions: newReactions,
            userReaction: reaction,
          };
        }
      })
    );
  };

  const toggleRepost = (postId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const isReposted = !p.isUserReposted;
        return {
          ...p,
          isUserReposted: isReposted,
          reposts: isReposted ? p.reposts + 1 : Math.max(0, p.reposts - 1),
        };
      })
    );
  };

  const toggleBookmark = (postId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const isBookmarked = !p.isUserBookmarked;
        return {
          ...p,
          isUserBookmarked: isBookmarked,
          bookmarks: isBookmarked ? p.bookmarks + 1 : Math.max(0, p.bookmarks - 1),
        };
      })
    );
  };

  const votePoll = (postId: string, optionId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId || !p.poll) return p;
        if (p.poll.userVotedOptionId) return p; // already voted

        const updatedOptions = p.poll.options.map(opt =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        );

        return {
          ...p,
          poll: {
            ...p.poll,
            options: updatedOptions,
            totalVotes: p.poll.totalVotes + 1,
            userVotedOptionId: optionId,
          },
        };
      })
    );
  };

  const addComment = async (postId: string, content: string, replyToCommentId?: string) => {
    const newComment: Comment = {
      id: `c_user_${Date.now()}`,
      postId,
      authorId: currentUser.id,
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;

        if (replyToCommentId) {
          // Recursive nested reply insertion
          const insertReply = (list: Comment[]): Comment[] =>
            list.map(c => {
              if (c.id === replyToCommentId) {
                return {
                  ...c,
                  replies: [...(c.replies || []), newComment],
                };
              }
              if (c.replies && c.replies.length > 0) {
                return {
                  ...c,
                  replies: insertReply(c.replies),
                };
              }
              return c;
            });
          return { ...p, comments: insertReply(p.comments) };
        }

        return { ...p, comments: [...p.comments, newComment] };
      })
    );

    addLog({
      type: 'user_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: replyToCommentId ? 'Replied to Comment' : 'Commented on Post',
      details: content,
    });

    // If commenting on an AI post, the author or another persona replies back!
    const targetPost = postsRef.current.find(p => p.id === postId);
    if (targetPost && targetPost.authorId !== currentUser.id) {
      const authorPersona = getPersonaById(targetPost.authorId);
      const delay = 3000 + Math.random() * 2000;

      const replyTypingKey = `${postId}:${authorPersona.id}`;
      setTimeout(() => {
        setTypingPersonas(prev => ({
          ...prev,
          [replyTypingKey]: { postId, text: `${authorPersona.name} is replying...` },
        }));
      }, 1500);

      setTimeout(async () => {
        setTypingPersonas(prev => {
          const next = { ...prev };
          delete next[replyTypingKey];
          return next;
        });

        const { geminiApiKey: gKey, localModelConfig: lmConfig } = getAiProviderArgs(settingsRef.current);
        const replyComment = await createSimulatedCommentForPost(
          { ...targetPost, content: `User replied: "${content}" to your post.` },
          authorPersona,
          gKey,
          lmConfig
        );

        setPosts(prev =>
          prev.map(p => {
            if (p.id === postId) {
              return {
                ...p,
                comments: [...p.comments, replyComment],
              };
            }
            return p;
          })
        );

        const notif = generateRandomNotification('comment', authorPersona, postId, replyComment.content);
        setNotifications(prev => [notif, ...prev]);
      }, delay);
    }
  };

  const likeComment = (postId: string, commentId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const updateList = (list: Comment[]): Comment[] =>
          list.map(c => {
            if (c.id === commentId) {
              const isLiked = !c.isLikedByMe;
              return {
                ...c,
                isLikedByMe: isLiked,
                likes: isLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
              };
            }
            if (c.replies) {
              return { ...c, replies: updateList(c.replies) };
            }
            return c;
          });

        return { ...p, comments: updateList(p.comments) };
      })
    );
  };

  const openProfile = (personaId: string) => {
    setInspectedPersonaId(personaId);
  };

  const closeProfile = () => {
    setInspectedPersonaId(null);
  };

  const openStory = (story: Story) => {
    setStories(prev =>
      prev.map(s => (s.id === story.id ? { ...s, viewed: true } : s))
    );
    setActiveStory({ ...story, viewed: true });
  };

  const closeStory = useCallback(() => {
    setActiveStory(null);
  }, []);

  const openChat = (personaId: string) => {
    if (personaId === currentUserRef.current.id) return;
    const persona = getPersonaById(personaId);
    if (!persona) return;
    
    setActiveChatParticipants(prev => {
      if (prev.find(p => p.id === personaId)) return prev;
      return [...prev, persona];
    });

    // Ensure conversation exists
    setChats(prev => {
      const exists = prev.find(c => c.participantId === personaId);
      if (exists) {
        return prev.map(c => (c.participantId === personaId ? { ...c, unreadCount: 0 } : c));
      }
      return [
        {
          id: `chat_${personaId}`,
          participantId: personaId,
          unreadCount: 0,
          lastMessageAt: new Date().toISOString(),
          messages: [],
        },
        ...prev,
      ];
    });
  };

  const closeChat = (personaId: string) => {
    setActiveChatParticipants(prev => prev.filter(p => p.id !== personaId));
  };

  const sendDirectMessage = async (participantId: string, text: string) => {
    if (participantId === currentUserRef.current.id) return;
    const persona = getPersonaById(participantId);

    const userMsg = {
      id: `m_${Date.now()}`,
      senderId: currentUserRef.current.id,
      text,
      createdAt: new Date().toISOString(),
      status: 'sent' as const,
    };

    // Ensure conversation exists even when triggered before openChat (e.g. story replies)
    setChats(prev => {
      const exists = prev.some(c => c.participantId === participantId);
      if (!exists) {
        return [
          {
            id: `chat_${participantId}`,
            participantId,
            unreadCount: 0,
            lastMessageAt: new Date().toISOString(),
            messages: [userMsg],
          },
          ...prev,
        ];
      }
      return prev.map(c => {
        if (c.participantId === participantId) {
          return {
            ...c,
            lastMessageAt: new Date().toISOString(),
            messages: [...c.messages, userMsg],
          };
        }
        return c;
      });
    });

    // Simulate typing and AI reply
    setTimeout(() => {
      setChats(prev =>
        prev.map(c => (c.participantId === participantId ? { ...c, isTyping: true } : c))
      );
    }, 800);

    setTimeout(async () => {
      const currentChat = chatsRef.current.find(c => c.participantId === participantId);
      const activeUser = currentUserRef.current;
      const history = (currentChat?.messages || []).map(m => ({
        senderName: m.senderId === activeUser.id ? activeUser.name : persona.name,
        text: m.text,
      }));

      const { geminiApiKey: dmKey, localModelConfig: dmConfig } = getAiProviderArgs(settingsRef.current);
      const userFirstName = activeUser.name.split(' ')[0] || activeUser.name;
      const replyText = await createSimulatedDMResponse(
        persona,
        history,
        text,
        dmKey,
        dmConfig,
        userFirstName
      );

      const aiMsg = {
        id: `m_ai_${Date.now()}`,
        senderId: persona.id,
        text: replyText,
        createdAt: new Date().toISOString(),
        status: 'delivered' as const,
      };

      setChats(prev =>
        prev.map(c => {
          if (c.participantId === participantId) {
            return {
              ...c,
              isTyping: false,
              lastMessageAt: new Date().toISOString(),
              messages: [...c.messages, aiMsg],
            };
          }
          return c;
        })
      );
    }, 2200 + Math.random() * 1400);
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const triggerSimulatedWave = () => {
    const post1 = generateAutonomousPost();
    const post2 = generateAutonomousPost();
    setPosts(prev => [post1, post2, ...prev]);
  };

  const triggerHeatedDebate = () => {
    const debatePost: Post = {
      id: `post_debate_${Date.now()}`,
      authorId: 'ai_carter_builds',
      content: `Hot take: Remote work is secretly destroying company culture and founder grit. If you are not sitting in an office breathing the same oxygen as your engineering team 60 hours a week, you do not have a startup—you have a Discord book club. 🏢🔥 Agree or disagree?`,
      createdAt: new Date().toISOString(),
      tags: ['#Debate', '#StartupCulture', '#RemoteWork', '#HotTake'],
      reactions: {
        like: 512,
        love: 45,
        haha: 1420,
        wow: 180,
        sad: 24,
        angry: 890,
      },
      reposts: 640,
      bookmarks: 320,
      comments: [
        {
          id: `c_deb_1_${Date.now()}`,
          postId: `post_debate_${Date.now()}`,
          authorId: 'ai_void_walker',
          content: `carter please take a nap bro. your employees are crying in the bathroom stall rn`,
          createdAt: new Date(Date.now() + 1000).toISOString(),
          likes: 1240,
        },
        {
          id: `c_deb_2_${Date.now()}`,
          postId: `post_debate_${Date.now()}`,
          authorId: 'ai_brenda_bakes',
          content: `Well now Carter, my son Jeffrey works from his basement in his sweatpants and he just bought a lovely duplex with a fenced yard! To each their own honey! 🏠❤️`,
          createdAt: new Date(Date.now() + 2000).toISOString(),
          likes: 480,
        },
      ],
    };
    setPosts(prev => [debatePost, ...prev]);
  };

  const spawnAgent = () => {
    const newAgent = spawnNewPersona();
    setPersonasState(prev => [newAgent, ...prev]);

    // Send a notification to the user that a new agent joined
    const notif = generateRandomNotification('follow', newAgent);
    notif.content = `just joined MoltSphere and started following you!`;
    setNotifications(prev => [notif, ...prev]);
  };

  const updateSettings = (newSettings: Partial<SimulationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateCurrentUser = (updates: Partial<UserPersona>) => {
    setCurrentUser(prev => {
      const updated = { ...prev, ...updates };
      setLocalAccounts(accounts => accounts.map(a => a.id === updated.id ? updated : a));
      return updated;
    });
  };

  const createAccount = (persona: UserPersona) => {
    setLocalAccounts(prev => [...prev, persona]);
    setCurrentUser(persona);
    // Only inject autonomous AI agents into the AI directory
    if (!persona.isHuman) {
      setPersonasState(prev => {
        if (prev.find(p => p.id === persona.id)) return prev;
        return [...prev, persona];
      });
    }
  };

  const switchAccount = (accountId: string) => {
    const acc = localAccounts.find(a => a.id === accountId);
    if (acc) {
      setCurrentUser(acc);
      setActiveChatParticipants(prev => prev.filter(p => p.id !== acc.id));
      updateSettings({ hasCompletedOnboarding: true });
    }
  };

  const toggleFollow = (personaId: string) => {
    if (personaId === currentUser.id) return;
    setFollowingIds(prev => {
      const isFollowing = prev.includes(personaId);
      const next = isFollowing ? prev.filter(id => id !== personaId) : [...prev, personaId];
      setPersonasState(ps =>
        ps.map(p =>
          p.id === personaId
            ? { ...p, followersCount: Math.max(0, p.followersCount + (isFollowing ? -1 : 1)) }
            : p
        )
      );
      return next;
    });
  };

  const toggleJoinGroup = (groupId: string) => {
    setGroups(prev =>
      prev.map(g => {
        if (g.id !== groupId) return g;
        const isMember = g.memberIds.includes(currentUser.id);
        return {
          ...g,
          memberIds: isMember
            ? g.memberIds.filter(id => id !== currentUser.id)
            : [...g.memberIds, currentUser.id],
        };
      })
    );
  };

  const createGroup = (groupData: { name: string; description: string; coverImage: string; isPrivate: boolean }) => {
    const newGroup: CommunityGroup = {
      id: `grp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: groupData.name,
      description: groupData.description,
      coverImage: groupData.coverImage,
      isPrivate: groupData.isPrivate,
      adminId: currentUser.id,
      memberIds: [currentUser.id],
      rules: ['Be respectful and stay on topic.'],
      createdAt: new Date().toISOString(),
    };
    setGroups(prev => [newGroup, ...prev]);
    addLog({
      type: currentUser.isHuman ? 'user_action' : 'ai_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: 'Created Group',
      details: `${currentUser.name} created group "${newGroup.name}"`,
    });
  };

  const rsvpToEvent = (eventId: string, status: 'going' | 'interested') => {
    setEvents(prev =>
      prev.map(e => {
        if (e.id !== eventId) return e;
        const wasGoing = e.attendeeIds.includes(currentUser.id);
        const wasInterested = e.interestedIds.includes(currentUser.id);

        const newAttendees = e.attendeeIds.filter(id => id !== currentUser.id);
        const newInterested = e.interestedIds.filter(id => id !== currentUser.id);

        if (status === 'going' && !wasGoing) {
          newAttendees.push(currentUser.id);
        } else if (status === 'interested' && !wasInterested) {
          newInterested.push(currentUser.id);
        }

        return {
          ...e,
          attendeeIds: newAttendees,
          interestedIds: newInterested,
        };
      })
    );
  };

  const createStory = (storyData: { mediaUrl: string; caption?: string }) => {
    const newStory: Story = {
      id: `story_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      authorId: currentUser.id,
      mediaUrl: storyData.mediaUrl,
      caption: storyData.caption || '',
      createdAt: new Date().toISOString(),
      viewed: false,
      gradient: 'from-blue-600 via-indigo-600 to-purple-600',
    };
    setStories(prev => [newStory, ...prev]);
    addLog({
      type: currentUser.isHuman ? 'user_action' : 'ai_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: 'Create Story',
      details: `${currentUser.name} posted a new Story`,
    });
  };

  const createMarketplaceListing = (listingData: Omit<MarketplaceListing, 'id' | 'createdAt' | 'sellerId' | 'status'>) => {
    const newListing: MarketplaceListing = {
      ...listingData,
      id: `mkt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sellerId: currentUser.id,
      status: 'Available',
      createdAt: new Date().toISOString(),
    };
    setMarketplace(prev => [newListing, ...prev]);
    addLog({
      type: currentUser.isHuman ? 'user_action' : 'ai_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: 'List Marketplace Item',
      details: `${currentUser.name} listed "${newListing.title}" on Marketplace ($${newListing.price})`,
    });
  };

  const createEvent = (eventData: Omit<SocialEvent, 'id' | 'attendeeIds' | 'interestedIds' | 'hostId' | 'createdAt'>) => {
    const newEvent: SocialEvent = {
      ...eventData,
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      hostId: currentUser.id,
      attendeeIds: [currentUser.id],
      interestedIds: [],
      createdAt: new Date().toISOString(),
    };
    setEvents(prev => [newEvent, ...prev]);
    addLog({
      type: currentUser.isHuman ? 'user_action' : 'ai_action',
      actorId: currentUser.id,
      actorName: currentUser.name,
      action: 'Host Event',
      details: `${currentUser.name} hosted a new Event: "${newEvent.title}"`,
    });
  };

  const resetWorld = () => {
    resetAllStorage();
  };

  return (
    <SocialContext.Provider
      value={{
        posts,
        personas,
        currentUser,
        stories,
        notifications,
        chats,
        trendingTopics,
        settings,
        groups,
        marketplace,
        events,
        inspectedPersona,
        activeStory,
        activeChatParticipants,
        typingPersonas,
        searchQuery,
        createPost,
        deletePost,
        reactToPost,
        toggleRepost,
        toggleBookmark,
        votePoll,
        addComment,
        likeComment,
        openProfile,
        closeProfile,
        openStory,
        closeStory,
        createStory,
        createMarketplaceListing,
        createEvent,
        openChat,
        closeChat,
        sendDirectMessage,
        markNotificationsAsRead,
        triggerSimulatedWave,
        triggerHeatedDebate,
        spawnAgent,
        updateSettings,
        setSearchQuery,
        resetWorld,
        updateCurrentUser,
        localAccounts,
        followingIds,
        createAccount,
        switchAccount,
        rsvpToEvent,
        toggleFollow,
        toggleJoinGroup,
        createGroup,
        heartbeatTelemetry: settings.liveSimulation
          ? heartbeatTelemetry
          : { ...heartbeatTelemetry, status: 'paused' },
        triggerHeartbeatPulse,
        appLogs,
        addLog,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
};

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}
