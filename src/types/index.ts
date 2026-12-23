export type Archetype =
  | 'tech_bro'
  | 'suburban_mom'
  | 'conspiracy_theorist'
  | 'cynical_shitposter'
  | 'wellness_influencer'
  | 'boomer_relative'
  | 'academic_intellectual'
  | 'local_karen'
  | 'genz_nihilist'
  | 'wholesome_artist'
  | 'sports_fanatic'
  | 'crypto_evangelist'
  | 'foodie_chef'
  | 'news_satire'
  | 'gym_grindset';

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export interface UserPersona {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  coverImage: string;
  bio: string;
  archetype: Archetype;
  isAdmin?: boolean;
  writingStyle: {
    tone: string;
    emojiFrequency: 'high' | 'medium' | 'low' | 'none';
    typicalLength: 'short' | 'medium' | 'long' | 'thread';
    slang: string[];
    quirks: string;
  };
  followersCount: number;
  followingCount: number;
  verified: boolean;
  verifiedType?: 'blue' | 'gold' | 'official';
  badge?: string;
  isHuman: boolean;
  isOnline: boolean;
  mood: string;
  joinedDate: string;
  location?: string;
  website?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedOptionId?: string;
  expiresIn?: string;
}

export interface Feeling {
  emoji: string;
  text: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string; // ISO string
  likes: number;
  isLikedByMe?: boolean;
  reactions?: Record<string, number>;
  replies?: Comment[];
  replyToAuthorId?: string;
  generationSource?: 'local_llm' | 'gemini' | 'template';
  generationModel?: string;
}

export interface CommunityNote {
  authorId: string;
  content: string;
  upvotes: number;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  createdAt: string; // ISO string
  image?: string;
  imageCaption?: string;
  reactions: Record<ReactionType, number>;
  userReaction?: ReactionType | null;
  reposts: number;
  bookmarks: number;
  isUserReposted?: boolean;
  isUserBookmarked?: boolean;
  comments: Comment[];
  poll?: Poll;
  feeling?: Feeling;
  location?: string;
  tags?: string[];
  pinned?: boolean;
  groupId?: string;
  communityNote?: CommunityNote;
  generationSource?: 'local_llm' | 'gemini' | 'template';
  generationModel?: string;
}

export interface Story {
  id: string;
  authorId: string;
  mediaUrl: string;
  caption?: string;
  createdAt: string;
  viewed?: boolean;
  gradient?: string;
}

export type NotificationType = 'like' | 'comment' | 'repost' | 'mention' | 'follow' | 'friend_request' | 'group_invite' | 'event_invite';

export interface Notification {
  id: string;
  type: NotificationType;
  actorId: string;
  postId?: string;
  commentId?: string;
  groupId?: string;
  eventId?: string;
  content: string;
  createdAt: string;
  read: boolean;
  reactionType?: ReactionType;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
  status: 'sent' | 'delivered' | 'read';
}

export interface ChatConversation {
  id: string;
  participantId: string; // For 1-on-1 compatibility
  participantIds?: string[]; // For multi-agent group chats
  name?: string; // Group chat name
  messages: DirectMessage[];
  unreadCount: number;
  lastMessageAt: string;
  isTyping?: boolean;
  typingParticipantIds?: string[];
}

export interface TrendingTopic {
  id: string;
  tag: string;
  category: string;
  postsCount: string;
  summary: string;
  isHot?: boolean;
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  adminId: string;
  memberIds: string[];
  rules: string[];
  isPrivate: boolean;
  createdAt: string;
}

export interface MarketplaceListing {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  condition: 'New' | 'Like New' | 'Good' | 'Fair' | 'Used - Bizarre';
  images: string[];
  status: 'Available' | 'Pending' | 'Sold';
  location: string;
  createdAt: string;
}

export interface SocialEvent {
  id: string;
  hostId: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  attendeeIds: string[];
  interestedIds: string[];
  createdAt: string;
  coverImage: string;
}

export interface SimulationSettings {
  liveSimulation: boolean;
  speedMs: number; // Interval for autonomous event generation
  dramaLevel: 'low' | 'balanced' | 'spicy' | 'chaotic';
  aiProvider: 'local_engine' | 'gemini' | 'ollama';
  geminiApiKey: string;
  geminiModel: string;
  localModelEndpoint: string;   // e.g. http://localhost:11434 (Ollama) or http://localhost:1234 (LM Studio)
  localModelName: string;       // e.g. llama3.2, mistral, gemma2, etc.
  localModelFormat: 'ollama' | 'openai'; // API format — Ollama native vs OpenAI-compatible
  darkMode: boolean;
  activeFeedTab: 'for_you' | 'following' | 'debates' | 'media' | 'polls' | 'groups' | 'marketplace' | 'events' | 'group_detail';
  activeTagFilter: string | null;
  activeGroupId: string | null;
  hasCompletedOnboarding: boolean;
}

export interface HeartbeatTelemetry {
  status: 'active' | 'paused' | 'pulsing';
  pulseCount: number;
  lastPulseAt: string | null;
  lastAction: string;
  nextPulseInMs: number;
}

export interface AppLog {
  id: string;
  timestamp: string;
  type: 'system' | 'user_action' | 'ai_action' | 'network' | 'error';
  actorId?: string; // Who did it
  actorName?: string;
  action: string; // Brief description
  details: string; // Longer details
}
