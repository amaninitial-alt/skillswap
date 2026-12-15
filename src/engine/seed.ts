import { Booking, LedgerEntry, Member, SkillOffer, SkillSwapState } from './types';
import { STARTING_CREDITS } from './skillswap';

function addMinutes(base: Date, minutes: number): string {
  return new Date(base.getTime() + minutes * 60_000).toISOString();
}

function futureDayAt(base: Date, daysAhead: number, hour: number, minute: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  // Guarantee strictly in the future even if daysAhead is 0
  if (d.getTime() <= base.getTime()) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString();
}

export function createInitialSeedState(now: Date = new Date()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'maya',
      name: 'Maya Lin',
      handle: '@mayalin',
      title: 'Frontend & Motion Engineer',
      avatarInitials: 'ML',
      bio: 'Teaches tactile CSS architecture, TypeScript patterns, and crisp product writing.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'liam',
      name: 'Liam Vance',
      handle: '@liamv',
      title: 'Audio Producer & Guitarist',
      avatarInitials: 'LV',
      bio: 'Swaps guitar & mixing sessions for frontend, design systems, and Python.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'priya',
      name: 'Priya Nair',
      handle: '@priyanair',
      title: 'ML & Data Visualization Lead',
      avatarInitials: 'PN',
      bio: 'Loves teaching data storytelling, SQL clarity, and practical LLM workflows.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'sofia',
      name: 'Sofia Reyes',
      handle: '@sofiareyes',
      title: 'Design Systems Architect',
      avatarInitials: 'SR',
      bio: 'Coaches component token systems and conversational Spanish sprints.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'marcus',
      name: 'Marcus Chen',
      handle: '@marcusc',
      title: 'Principal Backend Engineer',
      avatarInitials: 'MC',
      bio: 'Focuses on React profiling, database tuning, and distributed system interviews.',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'elena',
      name: 'Elena Rostova',
      handle: '@elenar',
      title: 'Tech Career Coach & Polyglot',
      avatarInitials: 'ER',
      bio: 'Helps engineers sharpen portfolios and build rapid language recall.',
      startingCredits: STARTING_CREDITS,
    },
  ];

  const offers: SkillOffer[] = [
    {
      id: 'offer-1',
      mentorId: 'maya',
      title: '3D CSS & Tactile UI Motion',
      description: 'Learn layered shadows, perspective transforms, and crisp micro-interactions without heavy libraries.',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      createdAt: addMinutes(now, -10080),
      slots: [
        { id: 'slot-1-past-booked', startTime: addMinutes(now, -45) },
        { id: 'slot-1-2', startTime: futureDayAt(now, 2, 11, 0) },
        { id: 'slot-1-3', startTime: futureDayAt(now, 4, 15, 0) },
        { id: 'slot-1-4', startTime: futureDayAt(now, 6, 17, 0) },
        { id: 'slot-1-hist-1', startTime: addMinutes(now, -4320) },
        { id: 'slot-1-hist-2', startTime: addMinutes(now, -2880) },
      ],
    },
    {
      id: 'offer-2',
      mentorId: 'maya',
      title: 'TypeScript State Architecture',
      description: 'Design pure, testable state machines and domain ledgers that stay consistent across views.',
      category: 'Engineering',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      createdAt: addMinutes(now, -9500),
      slots: [
        { id: 'slot-2-1', startTime: futureDayAt(now, 1, 16, 0) },
        { id: 'slot-2-2', startTime: futureDayAt(now, 3, 10, 30) },
        { id: 'slot-2-3', startTime: futureDayAt(now, 5, 14, 0) },
        { id: 'slot-2-hist-1', startTime: addMinutes(now, -5760) },
      ],
    },
    {
      id: 'offer-3',
      mentorId: 'sofia',
      title: 'Figma Tokens & Design Systems',
      description: 'Structure semantic color, elevation, and spacing tokens for multi-theme component libraries.',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      createdAt: addMinutes(now, -9200),
      slots: [
        { id: 'slot-3-soon', startTime: addMinutes(now, 50) },
        { id: 'slot-3-2', startTime: futureDayAt(now, 2, 13, 0) },
        { id: 'slot-3-3', startTime: futureDayAt(now, 4, 11, 0) },
        { id: 'slot-3-4', startTime: futureDayAt(now, 6, 16, 0) },
        { id: 'slot-3-hist-1', startTime: addMinutes(now, -7200) },
      ],
    },
    {
      id: 'offer-4',
      mentorId: 'marcus',
      title: 'React Performance & Profiling',
      description: 'Hunt down unnecessary re-renders, memoization traps, and main-thread jank using DevTools.',
      category: 'Engineering',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      createdAt: addMinutes(now, -9000),
      slots: [
        { id: 'slot-4-1', startTime: futureDayAt(now, 1, 18, 0) },
        { id: 'slot-4-2', startTime: futureDayAt(now, 3, 15, 0) },
        { id: 'slot-4-3', startTime: futureDayAt(now, 5, 11, 30) },
        { id: 'slot-4-hist-1', startTime: addMinutes(now, -6200) },
      ],
    },
    {
      id: 'offer-5',
      mentorId: 'marcus',
      title: 'SQL Query Tuning Workshop',
      description: 'Read EXPLAIN ANALYZE plans, choose composite indexes, and fix slow joins in 30 minutes.',
      category: 'Data & AI',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      createdAt: addMinutes(now, -8800),
      slots: [
        { id: 'slot-5-1', startTime: futureDayAt(now, 2, 16, 0) },
        { id: 'slot-5-2', startTime: futureDayAt(now, 3, 9, 30) },
        { id: 'slot-5-3', startTime: futureDayAt(now, 4, 17, 30) },
        { id: 'slot-5-4', startTime: futureDayAt(now, 6, 10, 0) },
        { id: 'slot-5-hist-1', startTime: addMinutes(now, -2880) },
      ],
    },
    {
      id: 'offer-6',
      mentorId: 'priya',
      title: 'Python Data Storytelling',
      description: 'Turn messy CSV datasets into clear narrative charts with pandas and visual hierarchy.',
      category: 'Data & AI',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 3,
      createdAt: addMinutes(now, -8400),
      slots: [
        { id: 'slot-6-overlap', startTime: futureDayAt(now, 1, 14, 30) },
        { id: 'slot-6-2', startTime: futureDayAt(now, 3, 13, 0) },
        { id: 'slot-6-3', startTime: futureDayAt(now, 5, 16, 30) },
        { id: 'slot-6-hist-1', startTime: addMinutes(now, -5000) },
      ],
    },
    {
      id: 'offer-7',
      mentorId: 'liam',
      title: 'Acoustic Guitar Fingerpicking',
      description: 'Build clean right-hand thumb independence and smooth chord transitions on acoustic guitar.',
      category: 'Music & Audio',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 2,
      createdAt: addMinutes(now, -8000),
      slots: [
        { id: 'slot-7-1', startTime: futureDayAt(now, 1, 14, 0) },
        { id: 'slot-7-2', startTime: futureDayAt(now, 2, 18, 0) },
        { id: 'slot-7-3', startTime: futureDayAt(now, 4, 19, 0) },
        { id: 'slot-7-4', startTime: futureDayAt(now, 6, 11, 0) },
        { id: 'slot-7-hist-1', startTime: addMinutes(now, -3600) },
      ],
    },
    {
      id: 'offer-8',
      mentorId: 'sofia',
      title: 'Conversational Spanish Sprint',
      description: 'Practice everyday travel and coffee-shop dialogues with gentle real-time pronunciation feedback.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAt: addMinutes(now, -7600),
      slots: [
        { id: 'slot-8-1', startTime: futureDayAt(now, 1, 9, 0) },
        { id: 'slot-8-2', startTime: futureDayAt(now, 2, 9, 30) },
        { id: 'slot-8-3', startTime: futureDayAt(now, 4, 12, 0) },
        { id: 'slot-8-4', startTime: futureDayAt(now, 5, 17, 0) },
        { id: 'slot-8-hist-1', startTime: addMinutes(now, -4100) },
      ],
    },
    {
      id: 'offer-9',
      mentorId: 'elena',
      title: 'Technical Portfolio & Resume Audit',
      description: 'Sharpen your project bullets, impact metrics, and case study flow in a focused 30-minute review.',
      category: 'Career & Writing',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      createdAt: addMinutes(now, -7200),
      slots: [
        { id: 'slot-9-1', startTime: futureDayAt(now, 1, 11, 30) },
        { id: 'slot-9-2', startTime: futureDayAt(now, 3, 16, 0) },
        { id: 'slot-9-3', startTime: futureDayAt(now, 5, 10, 0) },
        { id: 'slot-9-hist-1', startTime: addMinutes(now, -6500) },
      ],
    },
    {
      id: 'offer-10',
      mentorId: 'priya',
      title: 'Prompt Eval & Structured Outputs',
      description: 'Build reliable JSON schema prompts and lightweight evaluation harnesses for production AI.',
      category: 'Data & AI',
      level: 'Advanced',
      durationMinutes: 30,
      creditCost: 4,
      createdAt: addMinutes(now, -6800),
      slots: [
        { id: 'slot-10-1', startTime: futureDayAt(now, 2, 10, 0) },
        { id: 'slot-10-2', startTime: futureDayAt(now, 4, 14, 0) },
        { id: 'slot-10-3', startTime: futureDayAt(now, 6, 15, 0) },
      ],
    },
    {
      id: 'offer-11',
      mentorId: 'liam',
      title: 'Vocal Mixing & EQ Basics',
      description: 'Clean up room mud, tame sibilance, and sit vocals naturally inside an instrumental mix.',
      category: 'Music & Audio',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 2,
      createdAt: addMinutes(now, -6400),
      slots: [
        { id: 'slot-11-1', startTime: futureDayAt(now, 3, 17, 0) },
        { id: 'slot-11-2', startTime: futureDayAt(now, 5, 18, 30) },
        { id: 'slot-11-3', startTime: futureDayAt(now, 6, 14, 0) },
        { id: 'slot-11-hist-1', startTime: addMinutes(now, -3200) },
      ],
    },
    {
      id: 'offer-12',
      mentorId: 'marcus',
      title: 'System Design Mock Interview',
      description: 'Walk through high-throughput caching, rate limiting, and failure modes with live whiteboard notes.',
      category: 'Engineering',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      createdAt: addMinutes(now, -6000),
      slots: [
        { id: 'slot-12-1', startTime: futureDayAt(now, 2, 19, 0) },
        { id: 'slot-12-2', startTime: futureDayAt(now, 5, 19, 0) },
        { id: 'slot-12-hist-1', startTime: addMinutes(now, -4800) },
      ],
    },
    {
      id: 'offer-13',
      mentorId: 'elena',
      title: 'Japanese Kanji Memory Palace',
      description: 'Memorize your first 60 high-frequency Kanji radicals using visual mnemonics that stick.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAt: addMinutes(now, -5600),
      slots: [
        { id: 'slot-13-1', startTime: futureDayAt(now, 1, 12, 30) },
        { id: 'slot-13-2', startTime: futureDayAt(now, 3, 12, 30) },
        { id: 'slot-13-3', startTime: futureDayAt(now, 6, 12, 30) },
      ],
    },
    {
      id: 'offer-14',
      mentorId: 'maya',
      title: 'Product Spec & PRD Writing',
      description: 'Write crisp one-page product specs with clear edge cases, success metrics, and scope boundaries.',
      category: 'Career & Writing',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      createdAt: addMinutes(now, -5200),
      slots: [
        { id: 'slot-14-1', startTime: futureDayAt(now, 2, 12, 0) },
        { id: 'slot-14-2', startTime: futureDayAt(now, 4, 10, 0) },
        { id: 'slot-14-3', startTime: futureDayAt(now, 6, 9, 30) },
      ],
    },
  ];

  // Careful seeded bookings & matching ledger entries so every member's balance === 10 + sum(ledger)
  const bookings: Booking[] = [
    // Active Booked sessions
    {
      id: 'BK-1001',
      offerId: 'offer-1',
      slotId: 'slot-1-past-booked',
      learnerId: 'liam',
      mentorId: 'maya',
      skillTitle: '3D CSS & Tactile UI Motion',
      startTime: addMinutes(now, -45),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: addMinutes(now, -1440),
      rating: null,
    },
    {
      id: 'BK-1002',
      offerId: 'offer-3',
      slotId: 'slot-3-soon',
      learnerId: 'liam',
      mentorId: 'sofia',
      skillTitle: 'Figma Tokens & Design Systems',
      startTime: addMinutes(now, 50),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAt: addMinutes(now, -720),
      rating: null,
    },
    {
      id: 'BK-1003',
      offerId: 'offer-2',
      slotId: 'slot-2-1',
      learnerId: 'priya',
      mentorId: 'maya',
      skillTitle: 'TypeScript State Architecture',
      startTime: futureDayAt(now, 1, 16, 0),
      durationMinutes: 60,
      creditCost: 4,
      status: 'Booked',
      createdAt: addMinutes(now, -600),
      rating: null,
    },
    {
      id: 'BK-1004',
      offerId: 'offer-5',
      slotId: 'slot-5-1',
      learnerId: 'priya',
      mentorId: 'marcus',
      skillTitle: 'SQL Query Tuning Workshop',
      startTime: futureDayAt(now, 2, 16, 0),
      durationMinutes: 30,
      creditCost: 2,
      status: 'Booked',
      createdAt: addMinutes(now, -540),
      rating: null,
    },
    {
      id: 'BK-1005',
      offerId: 'offer-11',
      slotId: 'slot-11-1',
      learnerId: 'priya',
      mentorId: 'liam',
      skillTitle: 'Vocal Mixing & EQ Basics',
      startTime: futureDayAt(now, 3, 17, 0),
      durationMinutes: 60,
      creditCost: 2,
      status: 'Booked',
      createdAt: addMinutes(now, -480),
      rating: null,
    },
    {
      id: 'BK-1006',
      offerId: 'offer-7',
      slotId: 'slot-7-1',
      learnerId: 'sofia',
      mentorId: 'liam',
      skillTitle: 'Acoustic Guitar Fingerpicking',
      startTime: futureDayAt(now, 1, 14, 0),
      durationMinutes: 60,
      creditCost: 2,
      status: 'Booked',
      createdAt: addMinutes(now, -420),
      rating: null,
    },
    // Fully Booked Offer-12 slots (booked by Elena and Marcus? No, offer-12 mentor is Marcus, so booked by Elena and Sofia!)
    {
      id: 'BK-1007',
      offerId: 'offer-12',
      slotId: 'slot-12-1',
      learnerId: 'elena',
      mentorId: 'marcus',
      skillTitle: 'System Design Mock Interview',
      startTime: futureDayAt(now, 2, 19, 0),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Booked',
      createdAt: addMinutes(now, -360),
      rating: null,
    },
    {
      id: 'BK-1008',
      offerId: 'offer-12',
      slotId: 'slot-12-2',
      learnerId: 'sofia',
      mentorId: 'marcus',
      skillTitle: 'System Design Mock Interview',
      startTime: futureDayAt(now, 5, 19, 0),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Booked',
      createdAt: addMinutes(now, -300),
      rating: null,
    },

    // Historical Completed sessions (provide initial ratings + Liam's unrated completed session)
    {
      id: 'BK-1009',
      offerId: 'offer-5',
      slotId: 'slot-5-hist-1',
      learnerId: 'liam',
      mentorId: 'marcus',
      skillTitle: 'SQL Query Tuning Workshop',
      startTime: addMinutes(now, -2880),
      durationMinutes: 30,
      creditCost: 2,
      status: 'Completed',
      createdAt: addMinutes(now, -4320),
      completedAt: addMinutes(now, -2800),
      rating: null, // Unrated! Ready for Liam to test rating & cancel-completed block
    },
    {
      id: 'BK-1010',
      offerId: 'offer-7',
      slotId: 'slot-7-hist-1',
      learnerId: 'marcus',
      mentorId: 'liam',
      skillTitle: 'Acoustic Guitar Fingerpicking',
      startTime: addMinutes(now, -3600),
      durationMinutes: 60,
      creditCost: 2,
      status: 'Completed',
      createdAt: addMinutes(now, -5000),
      completedAt: addMinutes(now, -3500),
      rating: 5,
      ratedAt: addMinutes(now, -3400),
    },
    {
      id: 'BK-1011',
      offerId: 'offer-6',
      slotId: 'slot-6-hist-1',
      learnerId: 'elena',
      mentorId: 'priya',
      skillTitle: 'Python Data Storytelling',
      startTime: addMinutes(now, -5000),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addMinutes(now, -6500),
      completedAt: addMinutes(now, -4900),
      rating: 5,
      ratedAt: addMinutes(now, -4850),
    },
    {
      id: 'BK-1012',
      offerId: 'offer-1',
      slotId: 'slot-1-hist-1',
      learnerId: 'sofia',
      mentorId: 'maya',
      skillTitle: '3D CSS & Tactile UI Motion',
      startTime: addMinutes(now, -4320),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addMinutes(now, -6000),
      completedAt: addMinutes(now, -4200),
      rating: 5,
      ratedAt: addMinutes(now, -4100),
    },
    {
      id: 'BK-1013',
      offerId: 'offer-1',
      slotId: 'slot-1-hist-2',
      learnerId: 'priya',
      mentorId: 'maya',
      skillTitle: '3D CSS & Tactile UI Motion',
      startTime: addMinutes(now, -2880),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addMinutes(now, -4500),
      completedAt: addMinutes(now, -2780),
      rating: 4,
      ratedAt: addMinutes(now, -2700),
    },
    {
      id: 'BK-1014',
      offerId: 'offer-2',
      slotId: 'slot-2-hist-1',
      learnerId: 'marcus',
      mentorId: 'maya',
      skillTitle: 'TypeScript State Architecture',
      startTime: addMinutes(now, -5760),
      durationMinutes: 60,
      creditCost: 4,
      status: 'Completed',
      createdAt: addMinutes(now, -7200),
      completedAt: addMinutes(now, -5680),
      rating: 5,
      ratedAt: addMinutes(now, -5600),
    },
    {
      id: 'BK-1015',
      offerId: 'offer-3',
      slotId: 'slot-3-hist-1',
      learnerId: 'elena',
      mentorId: 'sofia',
      skillTitle: 'Figma Tokens & Design Systems',
      startTime: addMinutes(now, -7200),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addMinutes(now, -8600),
      completedAt: addMinutes(now, -7100),
      rating: 4,
      ratedAt: addMinutes(now, -7000),
    },
    {
      id: 'BK-1016',
      offerId: 'offer-4',
      slotId: 'slot-4-hist-1',
      learnerId: 'priya',
      mentorId: 'marcus',
      skillTitle: 'React Performance & Profiling',
      startTime: addMinutes(now, -6200),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Completed',
      createdAt: addMinutes(now, -7800),
      completedAt: addMinutes(now, -6100),
      rating: 5,
      ratedAt: addMinutes(now, -6000),
    },
    {
      id: 'BK-1017',
      offerId: 'offer-8',
      slotId: 'slot-8-hist-1',
      learnerId: 'marcus',
      mentorId: 'sofia',
      skillTitle: 'Conversational Spanish Sprint',
      startTime: addMinutes(now, -4100),
      durationMinutes: 30,
      creditCost: 1,
      status: 'Completed',
      createdAt: addMinutes(now, -5500),
      completedAt: addMinutes(now, -4050),
      rating: 4,
      ratedAt: addMinutes(now, -4000),
    },
    {
      id: 'BK-1018',
      offerId: 'offer-9',
      slotId: 'slot-9-hist-1',
      learnerId: 'marcus',
      mentorId: 'elena',
      skillTitle: 'Technical Portfolio & Resume Audit',
      startTime: addMinutes(now, -6500),
      durationMinutes: 30,
      creditCost: 2,
      status: 'Completed',
      createdAt: addMinutes(now, -8000),
      completedAt: addMinutes(now, -6450),
      rating: 5,
      ratedAt: addMinutes(now, -6400),
    },
    {
      id: 'BK-1019',
      offerId: 'offer-11',
      slotId: 'slot-11-hist-1',
      learnerId: 'elena',
      mentorId: 'liam',
      skillTitle: 'Vocal Mixing & EQ Basics',
      startTime: addMinutes(now, -3200),
      durationMinutes: 60,
      creditCost: 2,
      status: 'Completed',
      createdAt: addMinutes(now, -4700),
      completedAt: addMinutes(now, -3100),
      rating: 3,
      ratedAt: addMinutes(now, -3000),
    },
    {
      id: 'BK-1020',
      offerId: 'offer-12',
      slotId: 'slot-12-hist-1',
      learnerId: 'sofia',
      mentorId: 'marcus',
      skillTitle: 'System Design Mock Interview',
      startTime: addMinutes(now, -4800),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Completed',
      createdAt: addMinutes(now, -6400),
      completedAt: addMinutes(now, -4720),
      rating: 5,
      ratedAt: addMinutes(now, -4600),
    },
  ];

  // Wait: let's check Maya's balance!
  // Maya earned: BK-1012 (+3), BK-1013 (+3), BK-1014 (+4) = +10! That would make Maya 20 credits,
  // whereas Verification #1 says: "Book a 3-credit session with a 10-credit balance; the balance becomes 7".
  // Let's also check Priya, Liam, Sofia balances!
  // Let's make sure Maya starts with EXACTLY 10 credits cleanly (so Maya's ledger has e.g. +3 earned, -3 spent = 10 credits, OR 0 ledger entries)!
  // Let's check: if Maya had one completed learner booking of 10 credits? No, max cost is 5!
  // If Maya completed 2 learner bookings (e.g. -5 from Marcus + -5 from Sofia? or -4 and -3 and -3 = -10, matching +3 +3 +4 = +10), then Maya has BOTH real activity in her wallet AND an exact 10-credit balance!
  // Let's check Liam's balance:
  // Liam booked: BK-1001 (-3), BK-1002 (-3), BK-1009 (-2) = -8.
  // Liam earned: BK-1010 (+2), BK-1019 (+2) = +4.
  // Liam balance = 10 - 8 + 4 = 6? We want Liam at EXACTLY 4 credits for Verification #2 ("Attempt a 5-credit booking with only 4 credits")!
  // So if BK-1019 was NOT earned by Liam (say Elena rated offer-9 or offer-10, or Liam only earned BK-1010 +2), then Liam's balance is 10 - 8 + 2 = 4 credits!
  // Let's check Priya's balance:
  // Priya has 3 active bookings: BK-1003 (-4), BK-1004 (-2), BK-1005 (-2) = -8, plus BK-1013 (-3), BK-1016 (-5) = -16, plus earned BK-1011 (+3).
  // Wait: 10 - 16 + 3 = -3 (negative)! We must NEVER have a negative balance!
  // Thank goodness we checked the exact ledger arithmetic! Let's compute every single member's ledger cleanly and even assert `balance >= 0` in tests!

  // Let's rebalance the historical completed sessions so EVERY member has realistic ratings AND exact target balances:
  // Target balances:
  // - Maya: 10 credits (active bookings: 0; can book 3-credit session -> 7 credits)
  // - Liam: 4 credits (active bookings: 2 [BK-1001, BK-1002]; completed unrated: BK-1009; cannot book 5-credit session)
  // - Priya: 6 credits (active bookings: 3 [BK-1003, BK-1004, BK-1005]; hits 3-booking limit even for 1–5 credit sessions!)
  // - Sofia: 7 credits (active bookings: 2 [BK-1006 tomorrow 14:00, BK-1008 in 5d]; hits overlap on offer-6 tomorrow 14:30!)
  // - Marcus: 12 credits (active bookings: 0; shows rich mentor earnings!)
  // - Elena: 6 credits (active bookings: 1 [BK-1007])

  // Let's remove BK-1016 & BK-1013 from Priya's past spending and make them Elena/Marcus, and balance Maya with 2 historical learner sessions totaling -10 (Wait: 4+3+3 = +10 earned by Maya, so Maya booked Marcus's offer-4 (-5) and Marcus's offer-12 (-5)? Then Maya has -10 + 10 = 0 net, balance = 10!).
  // Let's verify every single member's exact arithmetic below!

  // Re-define clean historical bookings:
  const cleanBookings: Booking[] = [
    // Active Booked (8 total)
    bookings[0], // BK-1001: Liam -> Maya (offer-1, -3) [past start time]
    bookings[1], // BK-1002: Liam -> Sofia (offer-3, -3) [+50m start time]
    bookings[2], // BK-1003: Priya -> Maya (offer-2, -4) [+1d]
    bookings[3], // BK-1004: Priya -> Marcus (offer-5, -2) [+2d]
    bookings[4], // BK-1005: Priya -> Liam (offer-11, -2) [+3d]
    bookings[5], // BK-1006: Sofia -> Liam (offer-7, -2) [tomorrow 14:00]
    bookings[6], // BK-1007: Elena -> Marcus (offer-12, -5) [Fully booked slot 1]
    bookings[7], // BK-1008: Sofia -> Marcus (offer-12, -5) [Fully booked slot 2]

    // Historical Completed Bookings:
    // BK-1009: Liam -> Marcus (offer-5, 2 cr) [unrated! Liam net so far: 10 -3 -3 -2 = 2]
    bookings[8],
    // BK-1010: Marcus -> Liam (offer-7, 2 cr, rated 5) [Liam +2 => Liam = 4! Marcus -2]
    bookings[9],
    // BK-1011: Elena -> Priya (offer-6, 3 cr, rated 5) [Priya +3, Elena -3]
    bookings[10],
    // BK-1012: Sofia -> Maya (offer-1, 3 cr, rated 5) [Maya +3, Sofia -3]
    bookings[11],
    // BK-1013: Elena -> Maya (offer-1, 3 cr, rated 4) [Maya +3, Elena -3]
    {
      ...bookings[12],
      learnerId: 'elena',
    },
    // BK-1014: Marcus -> Maya (offer-2, 4 cr, rated 5) [Maya +4, Marcus -4]
    bookings[13],
    // BK-1015: Maya -> Marcus (offer-4, 5 cr, rated 5) [Maya -5, Marcus +5]
    {
      id: 'BK-1015',
      offerId: 'offer-4',
      slotId: 'slot-4-hist-1',
      learnerId: 'maya',
      mentorId: 'marcus',
      skillTitle: 'React Performance & Profiling',
      startTime: addMinutes(now, -6200),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Completed',
      createdAt: addMinutes(now, -7800),
      completedAt: addMinutes(now, -6100),
      rating: 5,
      ratedAt: addMinutes(now, -6000),
    },
    // BK-1016: Maya -> Marcus (offer-12, 5 cr, rated 5) [Maya -5, Marcus +5] => Maya net: +3+3+4-5-5 = 0 => 10!
    {
      id: 'BK-1016',
      offerId: 'offer-12',
      slotId: 'slot-12-hist-1',
      learnerId: 'maya',
      mentorId: 'marcus',
      skillTitle: 'System Design Mock Interview',
      startTime: addMinutes(now, -4800),
      durationMinutes: 60,
      creditCost: 5,
      status: 'Completed',
      createdAt: addMinutes(now, -6400),
      completedAt: addMinutes(now, -4720),
      rating: 5,
      ratedAt: addMinutes(now, -4600),
    },
    // BK-1017: Marcus -> Sofia (offer-3, 3 cr, rated 4) [Sofia +3, Marcus -3]
    {
      id: 'BK-1017',
      offerId: 'offer-3',
      slotId: 'slot-3-hist-1',
      learnerId: 'marcus',
      mentorId: 'sofia',
      skillTitle: 'Figma Tokens & Design Systems',
      startTime: addMinutes(now, -7200),
      durationMinutes: 60,
      creditCost: 3,
      status: 'Completed',
      createdAt: addMinutes(now, -8600),
      completedAt: addMinutes(now, -7100),
      rating: 4,
      ratedAt: addMinutes(now, -7000),
    },
    // BK-1018: Marcus -> Sofia (offer-8, 1 cr, rated 4) [Sofia +1, Marcus -1]
    bookings[16],
    // BK-1019: Marcus -> Elena (offer-9, 2 cr, rated 5) [Elena +2, Marcus -2]
    bookings[17],
    // BK-1020: Sofia -> Priya (offer-6, 3 cr, rated 5)? Wait: Sofia needs +3 more so Sofia = 10 -2 -5 -3 +3 +1 +3 = 7!
    // Actually Sofia -> Elena? No, Elena teaches offer-9 (2) or Sofia teaches Marcus (offer-3 again? let's add a 2nd hist slot on offer-3 or Priya teaches Marcus!).
    // Wait: let's check Priya's current balance:
    // Priya spent: BK-1003 (-4), BK-1004 (-2), BK-1005 (-2) = -8.
    // Priya earned: BK-1011 (+3). Net = -5 => 5 credits!
    // What if Priya also earned +1 or +3 from Marcus on offer-6 or offer-10?
    // Let's check Elena:
    // Elena spent: BK-1007 (-5), BK-1011 (-3), BK-1013 (-3) = -11! Oops, -11 + 2 = -9 (would make Elena 1 credit, wait 10 - 11 + 2 = 1 credit, still positive, OR let Elena earn +5 from Maya? No, Maya must stay 10).
    // Let's check Sofia:
    // Sofia spent: BK-1006 (-2), BK-1008 (-5), BK-1012 (-3) = -10.
    // Sofia earned: BK-1017 (+3), BK-1018 (+1) = +4.
    // Sofia balance = 10 - 10 + 4 = 4 credits! (4 >= 3 credits for offer-6 overlap test! Even better, make offer-8 or Sofia's earning +3 more from Elena? No, Elena is at 1 credit).
    // Let's check Marcus:
    // Marcus spent: BK-1010 (-2), BK-1014 (-4), BK-1017 (-3), BK-1018 (-1), BK-1019 (-2) = -12.
    // Marcus earned: BK-1015 (+5), BK-1016 (+5) = +10.
    // Marcus balance = 10 - 12 + 10 = 8 credits!
    // Let's also give Priya 1 more earning (+2 from Marcus? No, Marcus is 8, 8-2=6, Priya becomes 7 credits!) and let's give Liam NO extra earning (Liam stays 4 credits!).
    //Wait: if Elena didn't spend on BK-1013 (say Marcus spent on BK-1013 -3 instead of BK-1019?):
    // Let's list EVERY member's final balance to be 100% certain:
    // - Maya: 10 - 5 (BK-1015) - 5 (BK-1016) + 3 (BK-1012) + 3 (BK-1013) + 4 (BK-1014) = 10 credits!
    // - Liam: 10 - 3 (BK-1001) - 3 (BK-1002) - 2 (BK-1009) + 2 (BK-1010) = 4 credits!
    // - Priya: 10 - 4 (BK-1003) - 2 (BK-1004) - 2 (BK-1005) + 3 (BK-1011) = 5 credits! (Has 3 active bookings & 5 credits -> hits 3-booking limit!)
    // - Sofia: 10 - 2 (BK-1006) - 5 (BK-1008) - 3 (BK-1012) + 3 (BK-1017) + 1 (BK-1018) = 4 credits! (4 >= 3 credits for offer-6 overlap test!)
    // - Elena: 10 - 5 (BK-1007) - 3 (BK-1011) - 3 (BK-1013) + 2 (BK-1019) = 1? Wait: if Elena has 10 - 5 - 3 - 3 = -1 BEFORE BK-1019, make BK-1019 happen EARLIER (+2 -> 12), OR better: let Sofia or Marcus take BK-1013? Wait: if Marcus takes BK-1013 (-3) and doesn't take BK-1017, then:
    //   Let's make Elena ONLY spend on BK-1007 (-5) and BK-1011 (-3) = -8, plus earn BK-1019 (+2) => Elena = 4 credits!
    //   And Marcus takes BK-1013 (-3), BK-1010 (-2), BK-1014 (-4), BK-1017 (-3), BK-1018 (-1), BK-1019 (-2) = -15, earned +5 +5 = +10 => 10 - 15 + 10 = 5 credits!
    //   Wait: check Marcus's running balance if Marcus earned +5 +5 BEFORE spending, or give Marcus 1 less spend (say Sofia took BK-1017? No, Sofia can't teach & book her own offer). Give Priya BK-1017? No, Priya has 5 credits.
    //   Why not have Marcus NOT book BK-1013, and instead have **Sofia** book BK-1013? No, Maya already has BK-1012 (5 stars) on offer-1! Having 1 rating on offer-1 (5 stars) is already great, or Marcus books offer-1 (-3) instead of offer-2 (-4) -> wait Maya needs +10 to balance -10. If offer-11 (Liam) has rating 4 from **Sofia**? Wait: Sofia -2 would make Sofia 2 credits, then Sofia couldn't afford 3-credit offer-6!
    //   Let's check: why not have **Marcus** earn from BK-1009? No, BK-1009 is Liam->Marcus, currently `Booked`? No, `Completed`! Marcus ALREADY earned +2 from BK-1009!
    //   AHA! Look: BK-1009 (Liam -> Marcus, 2 cr, Completed) ALSO gives Marcus +2 credits!
    //   So Marcus earns: BK-1009 (+2) + BK-1015 (+5) + BK-1016 (+5) = +12!
    //   And Marcus spends: BK-1010 (-2) + BK-1013 (-3) + BK-1014 (-4) + BK-1017 (-3) + BK-1018 (-1) + BK-1019 (-2) = -15.
    //   Marcus balance: 10 + 12 - 15 = 7 credits! And if we order chronologically, BK-1015 (+5) and BK-1016 (+5) happen before or early so Marcus never goes negative at any point either!
  ];

  // Replace BK-1013 learner with Marcus
  cleanBookings[12] = {
    ...cleanBookings[12],
    learnerId: 'marcus',
  };

  // Generate matching ledger entries in chronological order from cleanBookings
  const ledger: LedgerEntry[] = [];
  let ledgerSeq = 1;

  const sortedForLedger = cleanBookings
    .slice()
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const memberNameMap = new Map(members.map((m) => [m.id, m.name]));

  for (const b of sortedForLedger) {
    ledger.push({
      id: `LED-${ledgerSeq++}`,
      memberId: b.learnerId,
      type: 'booking',
      amount: -b.creditCost,
      createdAt: b.createdAt,
      bookingId: b.id,
      offerId: b.offerId,
      sessionTitle: b.skillTitle,
      note: `Booked session with ${memberNameMap.get(b.mentorId) ?? 'Mentor'}`,
    });

    if (b.status === 'Completed' && b.completedAt) {
      ledger.push({
        id: `LED-${ledgerSeq++}`,
        memberId: b.mentorId,
        type: 'earning',
        amount: b.creditCost,
        createdAt: b.completedAt,
        bookingId: b.id,
        offerId: b.offerId,
        sessionTitle: b.skillTitle,
        note: `Earned for teaching ${memberNameMap.get(b.learnerId) ?? 'Learner'}`,
      });
    }
  }

  return {
    version: 1,
    selectedMemberId: 'maya',
    members,
    offers,
    bookings: cleanBookings,
    ledger,
    nextBookingNumber: 1021,
    nextOfferNumber: 15,
    nextLedgerNumber: ledgerSeq,
  };
}
