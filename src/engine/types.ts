export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Engineering'
  | 'Design'
  | 'Data & AI'
  | 'Languages'
  | 'Music & Audio'
  | 'Career & Writing';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerTransactionType = 'booking' | 'refund' | 'earning';

export interface Member {
  id: string;
  name: string;
  handle: string;
  title: string;
  avatarInitials: string;
  bio: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO 8601 UTC timestamp
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number; // integer 1..5
  slots: TimeSlot[];
  createdAt: string;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string; // ISO 8601
  durationMinutes: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
  rating: number | null; // 1..5
  ratedAt?: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerTransactionType;
  amount: number; // negative for booking, positive for refund/earning
  createdAt: string;
  bookingId: string;
  offerId: string;
  sessionTitle: string;
  note: string;
}

export interface SkillSwapState {
  version: number;
  selectedMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  nextBookingNumber: number;
  nextOfferNumber: number;
  nextLedgerNumber: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  state: SkillSwapState;
  error?: string;
  message?: string;
  data?: T;
}

export interface MarketplaceFilter {
  search: string;
  category: SkillCategory | 'All';
  level: SkillLevel | 'All';
  sortBy: 'featured' | 'cost-asc' | 'cost-desc' | 'rating-desc' | 'rating-asc';
  openOnly?: boolean;
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotStartTimes: string[]; // ISO timestamps
}
