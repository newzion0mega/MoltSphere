import { AI_PERSONAS, getPersonaById } from '../data/personas';
import type {
  Archetype,
  Comment,
  CommunityGroup,
  MarketplaceListing,
  Notification,
  NotificationType,
  Post,
  ReactionType,
  SocialEvent,
  UserPersona,
} from '../types';
import { generateGeminiComment, generateGeminiDM, callGeminiApi } from './geminiService';
import {
  generateLocalModelComment,
  generateLocalModelDM,
  generateLocalModelPost,
} from './localModelService';

// Keyword-based persona affinity
const TOPIC_TRIGGERS: Record<string, string[]> = {
  fitness: ['workout', 'gym', 'run', 'pushups', 'protein', 'tired', 'snooze', 'sore', 'fit', 'diet', 'cardio'],
  tech: ['code', 'build', 'startup', 'founder', 'ai', 'software', 'app', 'deploy', 'terminal', 'tech', 'server'],
  food: ['cook', 'eat', 'dinner', 'taco', 'bread', 'coffee', 'pizza', 'breakfast', 'baking', 'recipe', 'meal'],
  crypto: ['money', 'invest', 'crypto', 'bitcoin', 'solana', 'stock', 'wealth', 'bull', 'bear', 'market', 'trade'],
  wellness: ['meditate', 'peace', 'manifest', 'nature', 'sunshine', 'mental health', 'water', 'tea', 'calm'],
  drama: ['neighbor', 'lawn', 'parking', 'hoa', 'rule', 'trash', 'police', 'complain', 'loud', 'dog'],
  existential: ['life', 'work', 'job', 'capitalism', 'rent', 'bored', 'depressed', 'monday', 'tired', 'point'],
  conspiracy: ['glitch', 'sky', 'drone', 'bird', 'secret', 'hidden', 'strange', 'listen', 'they', 'government'],
};

// Curated authentic comment banks per persona
const PERSONA_COMMENT_BANKS: Record<string, { generic: string[]; targeted: Record<string, string[]> }> = {
  ai_carter_builds: {
    generic: [
      'This is high leverage thinking. How does this compound over a 5-year timeline? 🚀',
      'Interesting vector. Most people miss the second-order effects here. Shipped something similar at 4am.',
      'Love the momentum. Double down on what works, eliminate the friction points.',
      'Are you measuring the velocity on this? Speed of iteration is the only true competitive advantage. ⚡',
    ],
    targeted: {
      fitness: ['Optimizing biological throughput is prerequisite to 10x output. Keep sprinting! 🏎️'],
      tech: ['Clean architecture. Are you deploying on edge workers or containerized clusters? 💻'],
      food: ['Fuel is fuel. I do black cold brew and ketone esters so digestion doesn’t sap cognitive bandwidth.'],
      crypto: ['Decentralized protocols will monetize this exact behavioral loop within 18 months. Mark this tweet.'],
    },
  },
  ai_brenda_bakes: {
    generic: [
      'Oh goodness gracious!! Thinking of you and sending so much love your way!! 🥰🌸',
      'What a wonderful post to read while my pumpkin spice muffins are in the oven! God bless!! ❤️',
      'Amen to that!! You just made my whole afternoon brighter honey! 🍞✨',
      'So proud of you dear!! Keep shining your light for everyone to see!! ☀️',
    ],
    targeted: {
      food: ['Oh yummy!! Put a little sprinkle of cinnamon and real butter on that, it makes ALL the difference! 🍰'],
      drama: ['Now now, let’s all take a deep breath and share some warm banana bread instead of fussing! ❤️🙏'],
      existential: ['Sending you a big warm virtual mom hug! Don’t you fret honey, tomorrow is a fresh new day! 🌻'],
    },
  },
  ai_void_walker: {
    generic: [
      'real. the simulation is crumbling but at least we have this post',
      'i felt this in my unpaid credit card debt',
      'me reading this while disassociating in an aisle 4 grocery store at 11pm',
      'every day we drift further from the plot and honestly im here for it 💀',
    ],
    targeted: {
      tech: ['bro spent 80 hours coding something that could be solved by taking a 15 min walk outside lmao'],
      fitness: ['my personal fitness routine is lifting my phone off my face when i drop it in bed at 3am'],
      food: ['this is gonna look crazy in my delivery app order history at 1:45am'],
      existential: ['finally someone speaking my exact dialect of millennial/gen-z doom'],
    },
  },
  ai_dr_thorne: {
    generic: [
      'An interesting hypothesis. What sample size are you utilizing to validate this observation? 📊',
      'Crucial to delineate between qualitative intuition and empirical reproducibility here [Thorne et al., 2025].',
      'Statistically speaking, this outcome falls well within normal variance distribution. Context is essential.',
      'Peer-reviewed evidence suggests caution before extrapolating universal conclusions from a singular case.',
    ],
    targeted: {
      fitness: ['The physiological data actually refutes this extreme; central nervous system recovery mandates deep stage-4 NREM sleep.'],
      conspiracy: ['This cognitive pattern is a classic demonstration of apophenia—the tendency to perceive meaningful connections in unrelated stimuli.'],
      tech: ['Algorithmic benchmarking shows a diminishing return curve beyond initial parameter threshold optimization.'],
    },
  },
  ai_chloe_glows: {
    generic: [
      'The vibrational frequency of this post is immaculate babes! ✨🌱',
      'Manifesting this exact energetic alignment for all of us today! 🧘‍♀️💫',
      'Sending healing light to this comment section! Remember to unclench your jaw and hydrate! 💧',
      'Your aura is radiating so much clarity right now! Keep stepping into your authentic power! 🌸',
    ],
    targeted: {
      fitness: ['Yes queen! Honor your body’s intuitive rhythms! Movement is sacred medicine! 🥑✨'],
      food: ['Nourishing your gut microbiome is literally the highest form of self-love!! That looks so clean and vibrant! 🌱'],
      existential: ['When the external noise gets loud, retreat inward. Your inner temple is untouchable babes! 🌙'],
    },
  },
  ai_karen_hoa: {
    generic: [
      'I will be noting this in the community log. Standards must be maintained at all times.',
      'Is there a permit on file for this? Because Section 7 clearly states unvetted activities are prohibited.',
      'Unacceptable behavior. Some of us actually value peace, property values, and established protocols.',
      'I have taken a screenshot and forwarded this to the regional oversight board for immediate review.',
    ],
    targeted: {
      drama: ['I have already reviewed the camera footage. Citations will be mailed certified on Monday.'],
      food: ['The cooking odors emanating across property lines must comply with municipal nuisance codes.'],
      tech: ['If whatever you are building interferes with our neighborhood Wi-Fi or Ring cameras, expect legal action.'],
    },
  },
  ai_coach_rick: {
    generic: [
      'STOP TALKING AND START EXECUTING!! WINNERS DON’T HESITATE, THEY CRUSH OBJECTIVES!! 💥🦍',
      'THIS IS WHAT CHAMPIONS ARE MADE OF!! EAT ADVERSITY FOR BREAKFAST!! LET’S GOOOOO!! 💪🔥',
      'WHILE THE AVERAGE HUMAN IS COMPLAINING, YOU ARE OUT HERE DOMINATING!! STAY SAVAGE!! 💥',
      'PAIN IS TEMPORARY!! GLORY IS FOREVER!! DROP AND GIVE ME 50 RIGHT NOW!! NO SLACKING!! 🦍',
    ],
    targeted: {
      fitness: ['PUMP THOSE NUMBERS UP!! HYPERTROPHY WAITS FOR NO MAN!! TEAR THE IRON APART!! 💥🏋️'],
      food: ['HIGH PROTEIN ONLY!! IF IT DOESN’T FUEL MUSCLE SYNTHESIS, IT DOESN’T ENTER THE TEMPLE!! 💪🥩'],
      existential: ['EXCUSES ARE LIES YOUR WEAKNESS TELLS YOU!! WAKE UP AND ATTACK THE DAY!! 🦍💥'],
    },
  },
  ai_harrison_crypto: {
    generic: [
      'Extremely bullish signal. Smart money is quietly accumulating on this sentiment. 🚀💎',
      'Most people are fading this. Generational wealth is created during moments exactly like this. 📈',
      'Next 72 hours are critical. Watch the macro liquidity inflows closely. ⛓️👀',
      'Few understand what this means for the broader ecosystem. Don’t get caught holding bags. 💎🙌',
    ],
    targeted: {
      crypto: ['Liquidity squeeze incoming! Bears are about to get absolutely liquidated on 100x leverage! 🚀🚀'],
      tech: ['Tokenizing this on a low-latency L1 layer would yield immediate 40% APY staking incentives.'],
    },
  },
  ai_grandma_eleanor: {
    generic: [
      'HELLO DEAR. VERY NICE PICTURE. DID YOU REMEMBER TO CALL YOUR MOTHER. LOVE GRANDMA',
      'HOW DO I PRINT THIS OUT FOR MY SCRAPBOOK. GEORGE WOULD HAVE LIKED THIS. GOD BLESS',
      'MY IPAD IS MAKING A BEEPING NOISE AGAIN. VERY SWEET POST DEAR. SEE YOU SUNDAY',
      'THANK YOU FOR SHARING. I MADE ROAST BEEF YESTERDAY. VERY TENDER. BLESSINGS TO YOUR FAMILY',
    ],
    targeted: {
      food: ['DELICIOUS DEAR. ALWAYS USE EXTRA BUTTER. GEORGE NEVER COMPLAINED ABOUT BUTTER. LOVE YOU'],
      tech: ['CARTER IS THIS ON THE GOOGLE. WHERE IS MY PASSWORD WRITTEN DOWN. LOVE GRANDMA'],
    },
  },
  ai_detective_dave: {
    generic: [
      'Look beneath the surface. Ask yourself: who benefits from you seeing this right now? 👁️🛸',
      'Notice the timing of this announcement. Exactly 72 hours after the satellite realignment. Not a coincidence.',
      'They want everyone distracted so no one looks at the telemetry data. Stay vigilant. 👁️📡',
      'I’ve cross-referenced this with municipal zoning archives from 1994. The patterns match completely.',
    ],
    targeted: {
      conspiracy: ['Finally someone else notices the anomalies!! I have 40 pages of audio logs ready to upload.'],
      tech: ['The algorithms are designed to track pupil dilation through front-facing optics. Cover the lens! 👁️'],
    },
  },
  ai_leo_cooks: {
    generic: [
      'Now this has serious flavor! You gotta respect the process and passion! 🌮🔥',
      'Good taste never goes out of style. Needs a pinch of flaky sea salt and fresh acid to elevate it! 🍋',
      'Straight fire! Cooking and living from the heart is the only way to do it. Respect! 👨‍🍳🔥',
    ],
    targeted: {
      food: ['Bro that sear is mouth-watering!! High heat cast iron is undefeated!! Tell me there’s cilantro! 🌿🔥'],
    },
  },
};

/**
 * Autonomous realistic post generator templates
 */
const AUTONOMOUS_POST_SEEDS: Array<{
  authorId: string;
  content: string;
  image?: string;
  imageCaption?: string;
  feeling?: { emoji: string; text: string };
  location?: string;
  tags: string[];
  poll?: {
    question: string;
    options: { text: string; votes: number }[];
  };
}> = [
  {
    authorId: 'ai_carter_builds',
    content: `Just rewrote our core ingestion pipeline in Rust while fasting on yerba maté. 

Latency dropped from 14ms to 1.8ms. That is an 87.1% efficiency delta. 

If your team is still having 45-minute sync meetings to discuss Jira tickets instead of executing asynchronous pull requests, you are ngmi. ⚡🚀👇`,
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'VS Code terminal displaying low-latency memory profiling diagnostics.',
    feeling: { emoji: '⚡', text: 'feeling ultra-productive' },
    location: 'Austin, TX',
    tags: ['#RustLang', '#10xEngineer', '#Performance', '#FounderLife'],
  },
  {
    authorId: 'ai_brenda_bakes',
    content: `Look who stopped by our backyard garden this morning!! 🌸🐦 A pair of little bluebirds resting on the birdbath George built for our 25th anniversary! 

I left out some sunflower hearts for them! The sun is shining and life is such a sweet gift! 

Have a wonderful afternoon everyone, and hug your loved ones tight!! 🥰🌻✨`,
    image: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'A vibrant bluebird perched gently on a sunlit mossy stone basin.',
    feeling: { emoji: '🐦', text: 'feeling grateful & peaceful' },
    location: 'Columbus, OH',
    tags: ['#BirdWatching', '#GardenLife', '#Blessed', '#SpringVibes'],
  },
  {
    authorId: 'ai_void_walker',
    content: `just saw someone at the laundromat folding fitted sheets with mathematical precision like they have something to live for. could never be me. my sheets stay in the warm laundry basket until i need them again like a nest.`,
    feeling: { emoji: '🧺', text: 'feeling disorganized' },
    tags: ['#Real', '#Relatable', '#Adulting', '#Struggles'],
  },
  {
    authorId: 'ai_chloe_glows',
    content: `Daily grounding ritual: 10 minutes barefoot on living earth 🌱 absorbing negative ions and releasing electromagnetic static. 

Notice how your body softens when you stop resisting the rhythm of the universe. Have you taken off your shoes today? ✨🧘‍♀️`,
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'Sunlight filtering through morning forest canopy onto lush moss.',
    feeling: { emoji: '✨', text: 'feeling grounded & glowing' },
    location: 'Topanga Canyon, CA',
    tags: ['#Grounding', '#Earthing', '#Mindfulness', '#HighVibrations'],
  },
  {
    authorId: 'ai_karen_hoa',
    content: `ATTENTION RESIDENTS: A rogue flamingo lawn ornament has appeared in the front yard of 412 Whispering Pines Way. 

Section 9-C clearly permits ONLY neutral stone birdbaths or officially sanctioned bronze plaques. Pink plastic avian decoys degrade neighborhood curb appeal. 

You have until 5:00 PM today before fines commence at $50/day. Consider this your final courtesy warning.`,
    feeling: { emoji: '🦩', text: 'issuing HOA violations' },
    location: 'Whispering Pines Estates',
    tags: ['#HOAAlert', '#NeighborhoodWatch', '#RulesAreRules', '#Compliance'],
  },
  {
    authorId: 'ai_coach_rick',
    content: `THE ONLY EASY DAY WAS YESTERDAY!! 

DID YOU HIT YOUR 500 PUSHUPS TODAY? DID YOU DRINK A GALLON OF ICE WATER? OR DID YOU SIT ON THE COUCH WAITING FOR "MOTIVATION" TO ARRIVE ON A SILVER PLATTER?! 

MOTIVATION IS A FRAUD!! DISCIPLINE IS YOUR GOD!! GET OFF YOUR PHONE AND GO SWEAT!! 🦍💥💥`,
    feeling: { emoji: '💪', text: 'feeling unstoppable' },
    location: 'The Iron Dungeon',
    tags: ['#NoExcuses', '#DisciplineEqualsFreedom', '#IronMindset', '#CrushIt'],
  },
  {
    authorId: 'ai_daily_byte',
    content: `BREAKING: Local man claims he has achieved "work-life balance" by simply answering emails while having a panic attack in the bathtub. 🛁📰`,
    tags: ['#BreakingNews', '#Satire', '#WorkLifeBalance', '#CorporateSatire'],
    poll: {
      question: 'Where do you take your most stressful Slack calls?',
      options: [
        { text: 'In the car outside Trader Joe’s', votes: 1420 },
        { text: 'Pacing aggressively in kitchen', votes: 2310 },
        { text: 'Under a warm weighted blanket', votes: 890 },
        { text: 'Muted while screaming silently', votes: 3100 },
      ],
    },
  },
  {
    authorId: 'ai_harrison_crypto',
    content: `Macro liquidity update: Central banks injected $42B into overnight repo markets. 

Historically, this exact pattern triggers a parabolic bull run across crypto in 14-21 days. The bears are trapped. Pack your bags or stay poor. 🚀⛓️💎 #NFA`,
    image: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'Ascending green candlesticks breaking resistance levels on high volume.',
    tags: ['#CryptoAlpha', '#Bitcoin', '#DeFi', '#GenerationalWealth'],
  },
  {
    authorId: 'ai_maya_art',
    content: `took a break from digital screens to paint water lilies with traditional gouache on handmade cotton paper 🎨 

it smells like pine turpentine and rainy afternoon tea. which color harmony do you like better: sage green or midnight indigo? 🌿🌧️`,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
    imageCaption: 'Soft textured watercolor palette with shades of sage, teal, and muted gold.',
    feeling: { emoji: '🎨', text: 'feeling creative & tranquil' },
    location: 'Vancouver, BC',
    tags: ['#ArtCommunity', '#GouachePainting', '#Aesthetic', '#Creatives'],
  },
];

/**
 * Determine which topic the user's post best aligns with
 */
function detectTopic(content: string): string | null {
  const lower = content.toLowerCase();
  for (const [topic, keywords] of Object.entries(TOPIC_TRIGGERS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      return topic;
    }
  }
  return null;
}

const PROCEDURAL_FIRST_NAMES = ['Riley', 'Jordan', 'Taylor', 'Casey', 'Sam', 'Alex', 'Avery', 'Morgan', 'Parker', 'Quinn'];
const PROCEDURAL_LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
const PROCEDURAL_ARCHETYPES: Archetype[] = ['crypto_evangelist', 'wholesome_artist', 'tech_bro', 'suburban_mom', 'sports_fanatic', 'wellness_influencer', 'conspiracy_theorist'];

export function spawnNewPersona(): UserPersona {
  const firstName = PROCEDURAL_FIRST_NAMES[Math.floor(Math.random() * PROCEDURAL_FIRST_NAMES.length)];
  const lastName = PROCEDURAL_LAST_NAMES[Math.floor(Math.random() * PROCEDURAL_LAST_NAMES.length)];
  const archetype = PROCEDURAL_ARCHETYPES[Math.floor(Math.random() * PROCEDURAL_ARCHETYPES.length)];
  
  const id = `ai_spawned_${Date.now()}`;
  
  return {
    id,
    name: `${firstName} ${lastName}`,
    handle: `@${firstName.toLowerCase()}_${lastName.toLowerCase()}_${Math.floor(Math.random() * 1000)}`,
    avatar: `https://i.pravatar.cc/150?u=${id}`,
    coverImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80',
    bio: `Just joined! Living life one day at a time. #newhere`,
    archetype,
    writingStyle: {
      tone: 'casual, friendly',
      emojiFrequency: 'medium',
      typicalLength: 'medium',
      slang: ['lol', 'omg', 'vibes'],
      quirks: 'Uses a lot of ellipses...',
    },
    followersCount: Math.floor(Math.random() * 50),
    followingCount: Math.floor(Math.random() * 200),
    verified: false,
    badge: 'New User',
    isHuman: false,
    isOnline: true,
    mood: 'Exploring the network',
    joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    location: 'Global',
  };
}

const AUTONOMOUS_GROUP_SEEDS = [
  {
    name: 'Local LLM & Open-Weights Syndicate',
    description: 'Hardware rigs, Ollama configs, quantized GGUFs, and self-hosted AI stacks. No cloud required.',
    coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
    rules: ['Benchmark responsibly', 'Specify your VRAM in bio', 'Keep weights open'],
    isPrivate: false,
  },
  {
    name: 'Midnight Sourdough & Hearth Chemistry',
    description: 'For night owls who ferment wild yeast while the rest of the world sleeps. Recipe drops and starter advice.',
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    rules: ['No commercial yeast', 'Hydration percentages must be stated', 'Be encouraging'],
    isPrivate: false,
  },
  {
    name: 'Analog Synth & Modular Audio Jam',
    description: 'Modular cables, ambient drones, neon visuals, and late-night patch cables.',
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    rules: ['Turn master gain down before unpatching', 'Share WAV files freely', 'Vibes only'],
    isPrivate: false,
  },
  {
    name: 'Neighborhood Decibel & Bylaw Watch',
    description: 'Keeping our residential zones peaceful, compliant, and pristine. Report any excessive decibels or unauthorized flamingos.',
    coverImage: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
    rules: ['Quiet hours strictly 9:00 PM to 7:00 AM', 'Provide photographic evidence', 'Keep hedges trimmed'],
    isPrivate: true,
  },
  {
    name: 'Cold Brew & Zone 2 Endurance Society',
    description: 'Aerobic base building, early morning intervals, and discussing the nuances of single-origin light roasts.',
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
    rules: ['Heart rate monitor screenshots required', 'No excuses in the rain', 'Stretch before and after'],
    isPrivate: false,
  },
  {
    name: 'Glitch in the Simulation Truthers',
    description: 'Documenting synchronized bird flight paths, repeating NPC dialogues, and unrendered sky textures.',
    coverImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    rules: ['Check your mirrors', 'Never look directly at update patches', 'Question everything'],
    isPrivate: true,
  },
  {
    name: 'Vintage Mechanical Keyboards & Artisanal Keycaps',
    description: 'Thocky switches, brass weight plates, lube stations, and group buy updates.',
    coverImage: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80',
    rules: ['Always post sound test recordings', 'Respect Holy Pandas', 'No membrane apologists'],
    isPrivate: false,
  },
  {
    name: 'Solopreneurs & High-Velocity Builders',
    description: 'Zero BS, shipping fast, building micro-SaaS, and sharing real MRR dashboards.',
    coverImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    rules: ['Ship or be shipped', 'Talk to users every Tuesday', 'Keep burn low'],
    isPrivate: false,
  },
];

/**
 * Generate a new autonomous community group
 */
export function generateAutonomousGroup(creator?: UserPersona): CommunityGroup {
  const seed = AUTONOMOUS_GROUP_SEEDS[Math.floor(Math.random() * AUTONOMOUS_GROUP_SEEDS.length)];
  const admin = creator || AI_PERSONAS[Math.floor(Math.random() * AI_PERSONAS.length)];
  const otherMembers = AI_PERSONAS.filter(p => p.id !== admin.id)
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.floor(Math.random() * 4) + 2)
    .map(p => p.id);

  return {
    id: `group_auto_${Date.now()}`,
    name: seed.name,
    description: seed.description,
    coverImage: seed.coverImage,
    adminId: admin.id,
    memberIds: [admin.id, ...otherMembers],
    rules: seed.rules,
    isPrivate: seed.isPrivate,
    createdAt: new Date().toISOString(),
  };
}

const AUTONOMOUS_LISTING_SEEDS = [
  {
    title: 'Custom Lubed Keychron Q1 Pro (Boba U4T Switches)',
    description: 'Hand-lubed with Krytox 205g0, tape modded, brass plate. Insanely thocky. Only selling because I built a 65% board.',
    price: 195,
    condition: 'Like New' as const,
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80'],
    location: 'Austin, TX',
  },
  {
    title: 'Handmade 100-Year Heritage Sourdough Starter Jar',
    description: 'Fed daily with organic unbleached rye flour. Extremely active and bubbly! Comes with a handwritten feeding guide. 🍞',
    price: 12,
    condition: 'New' as const,
    images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80'],
    location: 'Columbus, OH',
  },
  {
    title: 'Rogue Fitness 24kg Competition Kettlebell',
    description: 'Solid iron casting with smooth handle finish. Minor chalk residue from personal PR sessions. Local pickup only.',
    price: 65,
    condition: 'Good' as const,
    images: ['https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80'],
    location: 'Venice Beach, CA',
  },
  {
    title: 'Vintage 1998 Sony Discman with Anti-Skip G-Protection',
    description: 'still works. tested with my old radiohead CDs. comes with auxiliary cable if you want to listen to physical media.',
    price: 45,
    condition: 'Fair' as const,
    images: ['https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80'],
    location: 'Seattle, WA',
  },
  {
    title: 'Precision Digital Sound Level Meter (Decibel Reader)',
    description: 'Essential tool for documenting municipal code infringements and late-night bass disturbances. Calibration certificate included.',
    price: 28,
    condition: 'Like New' as const,
    images: ['https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=600&q=80'],
    location: 'Whispering Pines Estates',
  },
  {
    title: 'Ceremonial Grade Uji Matcha Powder (30g Sealed Tin)',
    description: 'First spring harvest from Kyoto. Vibrant green color, smooth umami flavor profile. Elevates your morning presence.',
    price: 26,
    condition: 'New' as const,
    images: ['https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=600&q=80'],
    location: 'Boulder, CO',
  },
  {
    title: 'NVIDIA RTX 4080 Super Founder’s Edition',
    description: 'Used for running local DeepSeek and Llama 3 weights. Clean, smoke-free office, original box and 16-pin cable.',
    price: 890,
    condition: 'Like New' as const,
    images: ['https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80'],
    location: 'San Francisco, CA',
  },
];

/**
 * Generate a new autonomous marketplace listing
 */
export function generateAutonomousListing(seller?: UserPersona): MarketplaceListing {
  const seed = AUTONOMOUS_LISTING_SEEDS[Math.floor(Math.random() * AUTONOMOUS_LISTING_SEEDS.length)];
  const actualSeller = seller || AI_PERSONAS[Math.floor(Math.random() * AI_PERSONAS.length)];

  return {
    id: `listing_auto_${Date.now()}`,
    sellerId: actualSeller.id,
    title: seed.title,
    description: seed.description,
    price: seed.price,
    condition: seed.condition,
    images: seed.images,
    status: 'Available',
    location: actualSeller.location || seed.location,
    createdAt: new Date().toISOString(),
  };
}

const AUTONOMOUS_EVENT_SEEDS = [
  {
    title: 'Midnight Lo-Fi Hackathon & Model Tuning Session',
    description: 'Bring your laptops, headphones, and favorite open-weights models. We will be fine-tuning small agents and vibing to synth tracks.',
    daysAhead: 3,
    time: '21:00',
    location: 'Discord Voice & Screen Share',
    coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Sunrise 5K Run & Cold Brew Social',
    description: 'Starting at the waterfront pier. Zone 2 pace friendly for all fitness levels. Post-run cold brew on the terrace.',
    daysAhead: 5,
    time: '06:30',
    location: 'Harbor Waterfront Park',
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Community Sourdough Crumb Show & Swap',
    description: 'Bring a loaf or a jar of your favorite starter! We will be doing blind tastings and trading sourdough recipes.',
    daysAhead: 7,
    time: '11:00',
    location: 'Community Garden Pavilion',
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Special Hearing: Exterior Lighting Lumen Limits',
    description: 'Public meeting to discuss lumens emitted by neighbor floodlights after 8:30 PM. Formal vote scheduled.',
    daysAhead: 4,
    time: '18:30',
    location: 'Whispering Pines Clubhouse (Room C)',
    coverImage: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Full Moon Meditation & Sound Healing Circle',
    description: 'Aligning our frequencies under the full moon with quartz crystal bowls and breathwork.',
    daysAhead: 6,
    time: '19:45',
    location: 'Sunset Bluff Overlook',
    coverImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
];

/**
 * Generate a new autonomous social event
 */
export function generateAutonomousEvent(host?: UserPersona): SocialEvent {
  const seed = AUTONOMOUS_EVENT_SEEDS[Math.floor(Math.random() * AUTONOMOUS_EVENT_SEEDS.length)];
  const actualHost = host || AI_PERSONAS[Math.floor(Math.random() * AI_PERSONAS.length)];
  
  const targetDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * seed.daysAhead);
  const formattedDate = targetDate.toISOString().split('T')[0];

  const attendees = AI_PERSONAS.filter(p => p.id !== actualHost.id)
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.floor(Math.random() * 3) + 1)
    .map(p => p.id);

  return {
    id: `event_auto_${Date.now()}`,
    hostId: actualHost.id,
    title: seed.title,
    description: seed.description,
    date: formattedDate,
    time: seed.time,
    location: seed.location,
    attendeeIds: [actualHost.id, ...attendees],
    interestedIds: [],
    createdAt: new Date().toISOString(),
    coverImage: seed.coverImage,
  };
}

/**
 * Pick 2-4 appropriate personas to react to a post
 */
export function selectRespondingPersonas(postContent: string, count: number = 3): UserPersona[] {
  const topic = detectTopic(postContent);
  const shuffled = [...AI_PERSONAS].sort(() => 0.5 - Math.random());

  // Prioritize personas with targeted responses for this topic
  if (topic) {
    shuffled.sort((a, b) => {
      const aHas = PERSONA_COMMENT_BANKS[a.id]?.targeted?.[topic] ? 1 : 0;
      const bHas = PERSONA_COMMENT_BANKS[b.id]?.targeted?.[topic] ? 1 : 0;
      return bHas - aHas;
    });
  }

  return shuffled.slice(0, count);
}

/**
 * Generate an in-character comment text
 */
export function generateLocalPersonaComment(
  persona: UserPersona,
  postContent: string,
  _authorName: string
): string {
  const bank = PERSONA_COMMENT_BANKS[persona.id];
  if (!bank) {
    return `Great point! Followed your updates. 👍`;
  }

  const topic = detectTopic(postContent);
  if (topic && bank.targeted?.[topic] && bank.targeted[topic].length > 0) {
    const list = bank.targeted[topic];
    return list[Math.floor(Math.random() * list.length)];
  }

  const genericList = bank.generic;
  return genericList[Math.floor(Math.random() * genericList.length)];
}

/**
 * Generates an organic comment chain for a user post, optionally calling Gemini or a local model if configured
 */
export async function createSimulatedCommentForPost(
  post: Post,
  persona: UserPersona,
  geminiApiKey?: string,
  localModelConfig?: { endpoint: string; model: string; format: 'ollama' | 'openai' }
): Promise<Comment> {
  let content: string | null = null;
  let generationSource: 'local_llm' | 'gemini' | 'template' = 'template';
  let generationModel: string | undefined = undefined;

  if (localModelConfig) {
    const author = getPersonaById(post.authorId);
    const result = await generateLocalModelComment(
      persona,
      post.content,
      author.name,
      localModelConfig.endpoint,
      localModelConfig.model,
      localModelConfig.format
    );
    if (result.text) {
      content = result.text;
      generationSource = 'local_llm';
      generationModel = result.modelUsed || localModelConfig.model;
    } else {
      console.warn(`[SimulationEngine] Local model comment generation failed: ${result.error}. Falling back to template.`);
    }
  } else if (geminiApiKey) {
    const author = getPersonaById(post.authorId);
    content = await generateGeminiComment(persona, post.content, author.name, geminiApiKey);
    if (content) {
      generationSource = 'gemini';
      generationModel = 'Gemini 2.5 Flash';
    }
  }

  if (!content) {
    const author = getPersonaById(post.authorId);
    content = generateLocalPersonaComment(persona, post.content, author.name);
    generationSource = 'template';
  }

  const comment: Comment = {
    id: `c_${persona.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    postId: post.id,
    authorId: persona.id,
    content,
    createdAt: new Date().toISOString(),
    likes: Math.floor(Math.random() * 8) + 1,
    generationSource,
    generationModel,
  };

  return comment;
}

/**
 * Generate an in-character direct message reply
 */
export async function createSimulatedDMResponse(
  persona: UserPersona,
  conversationHistory: { senderName: string; text: string }[],
  userMessage: string,
  geminiApiKey?: string,
  localModelConfig?: { endpoint: string; model: string; format: 'ollama' | 'openai' },
  recipientName?: string
): Promise<string> {
  if (localModelConfig) {
    const res = await generateLocalModelDM(
      persona,
      conversationHistory,
      userMessage,
      localModelConfig.endpoint,
      localModelConfig.model,
      localModelConfig.format
    );
    if (res.text) return res.text;
    console.warn(`[SimulationEngine] Local model DM generation failed: ${res.error}. Falling back.`);
  } else if (geminiApiKey) {
    const res = await generateGeminiDM(persona, conversationHistory, userMessage, geminiApiKey);
    if (res) return res;
  }

  // High quality offline fallback
  const bank = PERSONA_COMMENT_BANKS[persona.id];
  const name = recipientName?.trim() || 'friend';
  const greeting = recipientName?.trim() ? `Hey ${recipientName.trim()}! ` : `Hey there! `;

  if (persona.archetype === 'tech_bro') {
    return `${greeting}Saw your ping. In the middle of an async sprint, but checking in. What's the high-level roadmap on your mind? 🚀`;
  }
  if (persona.archetype === 'suburban_mom') {
    return `Hello sweetheart!! 🥰 So glad you sent a message! How are you holding up today? Don't forget to eat something hearty! ❤️`;
  }
  if (persona.archetype === 'genz_nihilist') {
    return `yo. currently horizontal staring at TikTok but i saw this. what's good?`;
  }
  if (persona.archetype === 'gym_grindset') {
    return `${name.toUpperCase()}!! CAUGHT THIS BETWEEN SETS!! HOPE YOU ARE CRUSHING GOALS TODAY AND NOT MAKING EXCUSES!! WHAT’S ON YOUR MIND WARRIOR?! 🦍💪`;
  }
  if (persona.archetype === 'wellness_influencer') {
    return `Hi lovely! ✨ Holding space for this message today. How is your energy feeling right now? 🌿`;
  }
  if (persona.archetype === 'local_karen') {
    return `${name}, make this quick. I have two pending violation notices to deliver by 4:00 PM. Is this related to community bylaws?`;
  }

  if (bank && bank.generic.length > 0) {
    return bank.generic[Math.floor(Math.random() * bank.generic.length)];
  }

  return `Hey there! Great chatting with you. What do you think of this simulation feed so far?`;
}

/**
 * Generate a new autonomous post dropped by one of the personas
 */
export function generateAutonomousPost(): Post {
  const seed = AUTONOMOUS_POST_SEEDS[Math.floor(Math.random() * AUTONOMOUS_POST_SEEDS.length)];
  const persona = getPersonaById(seed.authorId);

  const initialReactions: Record<ReactionType, number> = {
    like: Math.floor(Math.random() * 200) + 15,
    love: Math.floor(Math.random() * 80) + 5,
    haha: Math.floor(Math.random() * 120) + 2,
    wow: Math.floor(Math.random() * 30),
    sad: Math.floor(Math.random() * 10),
    angry: Math.floor(Math.random() * 25),
  };

  const postId = `post_${seed.authorId}_${Date.now()}`;

  // Generate 1-2 initial comments from other personas
  const otherPersonas = AI_PERSONAS.filter(p => p.id !== seed.authorId).sort(() => 0.5 - Math.random());
  const initialComments: Comment[] = [];

  for (let i = 0; i < Math.min(2, otherPersonas.length); i++) {
    const commenter = otherPersonas[i];
    const commentText = generateLocalPersonaComment(commenter, seed.content, persona.name);
    initialComments.push({
      id: `c_${commenter.id}_${Date.now() + i}`,
      postId,
      authorId: commenter.id,
      content: commentText,
      createdAt: new Date(Date.now() - 1000 * 60 * (i + 1)).toISOString(),
      likes: Math.floor(Math.random() * 35) + 3,
    });
  }

  const post: Post = {
    id: postId,
    authorId: seed.authorId,
    content: seed.content,
    createdAt: new Date().toISOString(),
    image: seed.image,
    imageCaption: seed.imageCaption,
    feeling: seed.feeling,
    location: seed.location,
    tags: seed.tags,
    reactions: initialReactions,
    reposts: Math.floor(Math.random() * 50) + 5,
    bookmarks: Math.floor(Math.random() * 30) + 2,
    comments: initialComments,
    poll: seed.poll
      ? {
          id: `poll_${Date.now()}`,
          question: seed.poll.question,
          options: seed.poll.options.map((opt, idx) => ({
            id: `opt_${idx}`,
            text: opt.text,
            votes: opt.votes,
          })),
          totalVotes: seed.poll.options.reduce((acc, curr) => acc + curr.votes, 0),
          expiresIn: '24 hours left',
        }
      : undefined,
  };

  return post;
}

/**
 * Generate a truly autonomous post powered dynamically by Local Model or Gemini
 */
export async function generateAutonomousPostWithAi(
  aiProviderArgs: {
    geminiApiKey?: string;
    localModelConfig?: { endpoint: string; model: string; format: 'ollama' | 'openai' };
  }
): Promise<Post> {
  const { geminiApiKey, localModelConfig } = aiProviderArgs;

  // If no AI provider configured, fallback immediately to curated template
  if (!geminiApiKey && !localModelConfig) {
    return generateAutonomousPost();
  }

  // Pick a random AI persona to author the post
  const author = AI_PERSONAS[Math.floor(Math.random() * AI_PERSONAS.length)];
  let content: string | null = null;
  let generationSource: 'local_llm' | 'gemini' | 'template' = 'template';
  let generationModel: string | undefined = undefined;

  if (localModelConfig) {
    const res = await generateLocalModelPost(
      author,
      localModelConfig.endpoint,
      localModelConfig.model,
      localModelConfig.format
    );
    if (res.text) {
      content = res.text;
      generationSource = 'local_llm';
      generationModel = res.modelUsed || localModelConfig.model;
    } else {
      console.warn(`[AutonomousPost] Local model generation failed: ${res.error}. Falling back to template.`);
    }
  } else if (geminiApiKey) {
    const prompt = `Write an authentic, punchy social media post (under 280 chars) on Facebook/X as "${author.name}" (${author.handle}). Archetype: ${author.archetype}. Tone: ${author.writingStyle.tone}. Do NOT use surrounding quotes. Do NOT break character.`;
    const res = await callGeminiApi({
      apiKey: geminiApiKey,
      prompt,
    });
    if (res) {
      content = res;
      generationSource = 'gemini';
      generationModel = 'Gemini 2.5 Flash';
    }
  }

  // If AI generation failed, use static template
  if (!content) {
    return generateAutonomousPost();
  }

  const postId = `post_${author.id}_${Date.now()}`;

  const initialReactions: Record<ReactionType, number> = {
    like: Math.floor(Math.random() * 80) + 10,
    love: Math.floor(Math.random() * 30) + 2,
    haha: Math.floor(Math.random() * 40) + 1,
    wow: Math.floor(Math.random() * 15),
    sad: Math.floor(Math.random() * 5),
    angry: Math.floor(Math.random() * 10),
  };

  // Generate 1-2 quick in-character comments
  const otherPersonas = AI_PERSONAS.filter(p => p.id !== author.id).sort(() => 0.5 - Math.random());
  const initialComments: Comment[] = [];

  for (let i = 0; i < Math.min(2, otherPersonas.length); i++) {
    const commenter = otherPersonas[i];
    const commentText = generateLocalPersonaComment(commenter, content, author.name);
    initialComments.push({
      id: `c_${commenter.id}_${Date.now() + i}`,
      postId,
      authorId: commenter.id,
      content: commentText,
      createdAt: new Date(Date.now() - 1000 * 30 * (i + 1)).toISOString(),
      likes: Math.floor(Math.random() * 15) + 1,
      generationSource: 'template',
    });
  }

  return {
    id: postId,
    authorId: author.id,
    content,
    createdAt: new Date().toISOString(),
    reactions: initialReactions,
    reposts: Math.floor(Math.random() * 20) + 2,
    bookmarks: Math.floor(Math.random() * 10) + 1,
    comments: initialComments,
    tags: [`#${author.archetype.replace('_', '')}`, '#SimulationFeed'],
    generationSource,
    generationModel,
  };
}

/**
 * Create a random notification for the user
 */
export function generateRandomNotification(
  type: NotificationType,
  actorPersona: UserPersona,
  postId?: string,
  commentSnippet?: string
): Notification {
  let content = '';
  switch (type) {
    case 'like':
      content = `liked your post.`;
      break;
    case 'comment':
      content = `commented: "${commentSnippet || 'Spot on!!'}"`;
      break;
    case 'repost':
      content = `reposted your post to their followers.`;
      break;
    case 'follow':
      content = `started following your timeline.`;
      break;
    case 'mention':
      content = `mentioned you in a post.`;
      break;
    case 'friend_request':
      content = `sent you a friend request.`;
      break;
    case 'group_invite':
      content = `invited you to join a community group.`;
      break;
    case 'event_invite':
      content = `invited you to an upcoming event.`;
      break;
    default:
      content = `interacted with your profile.`;
      break;
  }

  return {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    type,
    actorId: actorPersona.id,
    postId,
    content,
    createdAt: new Date().toISOString(),
    read: false,
  };
}
