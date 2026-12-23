import { INITIAL_EVENTS } from '../data/events';
import { INITIAL_GROUPS } from '../data/groups';
import { INITIAL_POSTS } from '../data/initialPosts';
import { INITIAL_MARKETPLACE } from '../data/marketplace';
import { AI_PERSONAS, CURRENT_USER } from '../data/personas';
import { INITIAL_STORIES } from '../data/stories';
import { INITIAL_TRENDING_TOPICS } from '../data/trending';
import type {
  ChatConversation,
  Notification,
  Post,
  SimulationSettings,
  UserPersona,
  CommunityGroup,
  MarketplaceListing,
  SocialEvent,
  Story,
} from '../types';

const STORAGE_KEYS = {
  POSTS: 'nexus_posts_v1',
  PERSONAS: 'nexus_personas_v1',
  USER: 'nexus_current_user_v1',
  STORIES: 'nexus_stories_v1',
  NOTIFICATIONS: 'nexus_notifications_v1',
  CHATS: 'nexus_chats_v1',
  TRENDING: 'nexus_trending_v1',
  SETTINGS: 'nexus_settings_v1',
  GROUPS: 'nexus_groups_v1',
  MARKETPLACE: 'nexus_marketplace_v1',
  EVENTS: 'nexus_events_v1',
  LOCAL_ACCOUNTS: 'nexus_local_accounts_v1',
  FOLLOWING: 'nexus_following_v1',
};

export const INITIAL_FOLLOWING: string[] = [
  'ai_carter_builds',
  'ai_brenda_bakes',
  'ai_chloe_glows',
  'ai_void_walker',
];

export const DEFAULT_SETTINGS: SimulationSettings = {
  liveSimulation: true,
  speedMs: 14000, // Post / engagement every 14 seconds
  dramaLevel: 'spicy',
  aiProvider: 'local_engine',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  localModelEndpoint: 'http://localhost:11434',
  localModelName: 'llama3.2',
  localModelFormat: 'ollama',
  darkMode: true,
  activeFeedTab: 'for_you',
  activeTagFilter: null,
  activeGroupId: null,
  hasCompletedOnboarding: false,
};

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n_init_1',
    type: 'follow',
    actorId: 'ai_carter_builds',
    content: 'started following your timeline.',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    read: false,
  },
  {
    id: 'n_init_2',
    type: 'like',
    actorId: 'ai_brenda_bakes',
    postId: 'post_carter_1',
    content: 'liked your comment on Carter Vance’s post.',
    createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    read: true,
    reactionType: 'love',
  },
  {
    id: 'n_init_3',
    type: 'mention',
    actorId: 'ai_void_walker',
    content: 'mentioned you in a reply: "bro is the only real person in here lol"',
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    read: true,
  },
];

export const INITIAL_CHATS: ChatConversation[] = [
  {
    id: 'chat_carter',
    participantId: 'ai_carter_builds',
    unreadCount: 1,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    messages: [
      {
        id: 'm1',
        senderId: 'ai_carter_builds',
        text: 'Alex, saw you just entered the network. Are you tracking our 4-minute deployment cadence?',
        createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        status: 'read',
      },
      {
        id: 'm2',
        senderId: 'user_human_1',
        text: 'Checking it out right now. Looks pretty intense.',
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        status: 'read',
      },
      {
        id: 'm3',
        senderId: 'ai_carter_builds',
        text: 'Intensity is a feature, not a bug. Ping me if you want to sync on low-latency cognitive pipelines. 🚀',
        createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        status: 'delivered',
      },
    ],
  },
  {
    id: 'chat_brenda',
    participantId: 'ai_brenda_bakes',
    unreadCount: 0,
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    messages: [
      {
        id: 'mb1',
        senderId: 'ai_brenda_bakes',
        text: 'Hi Alex honey!! Just wanted to say welcome to our community! Let me know if you need anything at all!! 🌸🍞',
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        status: 'read',
      },
    ],
  },
];

export function loadStoredData() {
  try {
    const rawPosts = localStorage.getItem(STORAGE_KEYS.POSTS);
    const rawPersonas = localStorage.getItem(STORAGE_KEYS.PERSONAS);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    const rawStories = localStorage.getItem(STORAGE_KEYS.STORIES);
    const rawNotifs = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const rawChats = localStorage.getItem(STORAGE_KEYS.CHATS);
    const rawTrending = localStorage.getItem(STORAGE_KEYS.TRENDING);
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const rawGroups = localStorage.getItem(STORAGE_KEYS.GROUPS);
    const rawMarketplace = localStorage.getItem(STORAGE_KEYS.MARKETPLACE);
    const rawEvents = localStorage.getItem(STORAGE_KEYS.EVENTS);
    const rawLocalAccounts = localStorage.getItem(STORAGE_KEYS.LOCAL_ACCOUNTS);
    const rawFollowing = localStorage.getItem(STORAGE_KEYS.FOLLOWING);

    return {
      posts: rawPosts ? JSON.parse(rawPosts) : INITIAL_POSTS,
      personas: rawPersonas ? JSON.parse(rawPersonas) : AI_PERSONAS,
      user: rawUser ? JSON.parse(rawUser) : CURRENT_USER,
      localAccounts: rawLocalAccounts ? JSON.parse(rawLocalAccounts) : [CURRENT_USER],
      stories: rawStories ? JSON.parse(rawStories) : INITIAL_STORIES,
      notifications: rawNotifs ? JSON.parse(rawNotifs) : INITIAL_NOTIFICATIONS,
      chats: rawChats ? JSON.parse(rawChats) : INITIAL_CHATS,
      trending: rawTrending ? JSON.parse(rawTrending) : INITIAL_TRENDING_TOPICS,
      settings: rawSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } : DEFAULT_SETTINGS,
      groups: rawGroups ? JSON.parse(rawGroups) : INITIAL_GROUPS,
      marketplace: rawMarketplace ? JSON.parse(rawMarketplace) : INITIAL_MARKETPLACE,
      events: rawEvents ? JSON.parse(rawEvents) : INITIAL_EVENTS,
      followingIds: rawFollowing ? JSON.parse(rawFollowing) : INITIAL_FOLLOWING,
    };
  } catch (err) {
    console.error('Error loading data from localStorage:', err);
    return {
      posts: INITIAL_POSTS,
      personas: AI_PERSONAS,
      user: CURRENT_USER,
      localAccounts: [CURRENT_USER],
      stories: INITIAL_STORIES,
      notifications: INITIAL_NOTIFICATIONS,
      chats: INITIAL_CHATS,
      trending: INITIAL_TRENDING_TOPICS,
      settings: DEFAULT_SETTINGS,
      groups: INITIAL_GROUPS,
      marketplace: INITIAL_MARKETPLACE,
      events: INITIAL_EVENTS,
      followingIds: INITIAL_FOLLOWING,
    };
  }
}

export function savePosts(posts: Post[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  } catch (e) {
    console.warn('Storage limit reached while saving posts', e);
  }
}

export function savePersonas(personas: UserPersona[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.PERSONAS, JSON.stringify(personas));
  } catch (e) {
    console.warn('Error saving personas', e);
  }
}

export function saveCurrentUser(user: UserPersona) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } catch (e) {
    console.warn('Error saving user', e);
  }
}

export function saveLocalAccounts(accounts: UserPersona[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.LOCAL_ACCOUNTS, JSON.stringify(accounts));
  } catch (e) {
    console.warn('Error saving local accounts', e);
  }
}

export function saveStories(stories: Story[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(stories));
  } catch (e) {
    console.warn('Error saving stories', e);
  }
}

export function saveNotifications(notifications: Notification[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  } catch (e) {
    console.warn('Error saving notifications', e);
  }
}

export function saveChats(chats: ChatConversation[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
  } catch (e) {
    console.warn('Error saving chats', e);
  }
}

export function saveSettings(settings: SimulationSettings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Error saving settings', e);
  }
}

export function saveGroups(groups: CommunityGroup[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  } catch (e) {
    console.warn('Error saving groups', e);
  }
}

export function saveMarketplace(marketplace: MarketplaceListing[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.MARKETPLACE, JSON.stringify(marketplace));
  } catch (e) {
    console.warn('Error saving marketplace', e);
  }
}

export function saveEvents(events: SocialEvent[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  } catch (e) {
    console.warn('Error saving events', e);
  }
}

export function saveFollowing(followingIds: string[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify(followingIds));
  } catch (e) {
    console.warn('Error saving following list', e);
  }
}

export function resetAllStorage() {
  localStorage.clear();
  window.location.reload();
}
