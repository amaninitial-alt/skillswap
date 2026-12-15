import {
  ActionResult,
  Booking,
  CreateOfferInput,
  LedgerEntry,
  MarketplaceFilter,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from './types';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Engineering',
  'Design',
  'Data & AI',
  'Languages',
  'Music & Audio',
  'Career & Writing',
];

export const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
export const SESSION_DURATIONS: SessionDuration[] = [30, 60];

export interface OfferRatingStats {
  average: number | null;
  count: number;
}

export interface EnrichedOffer extends SkillOffer {
  mentorName: string;
  mentorTitle: string;
  mentorInitials: string;
  openSlots: TimeSlot[];
  openSlotCount: number;
  isFullyBooked: boolean;
  ratingStats: OfferRatingStats;
}

export interface BookingConfirmation {
  booking: Booking;
  newBalance: number;
}

export interface CancellationSummary {
  booking: Booking;
  refundAmount: number;
  refundPercent: 100 | 50;
  newBalance: number;
}

export function getMemberById(state: SkillSwapState, memberId: string): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

/**
 * Computes a member's credit balance strictly as startingCredits + sum of their ledger entries.
 */
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = getMemberById(state, memberId);
  if (!member) return 0;
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return member.startingCredits + ledgerSum;
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function isSlotTaken(state: SkillSwapState, slotId: string): boolean {
  return state.bookings.some((b) => b.slotId === slotId && b.status !== 'Cancelled');
}

export function getOpenSlotsForOffer(
  state: SkillSwapState,
  offer: SkillOffer,
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  return offer.slots
    .filter((slot) => new Date(slot.startTime).getTime() > nowMs && !isSlotTaken(state, slot.id))
    .slice()
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getOfferRatingStats(state: SkillSwapState, offerId: string): OfferRatingStats {
  const ratedBookings = state.bookings.filter(
    (b) => b.offerId === offerId && b.status === 'Completed' && b.rating !== null
  );
  if (ratedBookings.length === 0) {
    return { average: null, count: 0 };
  }
  const total = ratedBookings.reduce((sum, b) => sum + (b.rating ?? 0), 0);
  return {
    average: Math.round((total / ratedBookings.length) * 10) / 10,
    count: ratedBookings.length,
  };
}

export function getMemberActiveBookings(state: SkillSwapState, learnerId: string): Booking[] {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function getMemberLearnerBookings(state: SkillSwapState, learnerId: string): Booking[] {
  const statusWeight: Record<Booking['status'], number> = {
    Booked: 0,
    Completed: 1,
    Cancelled: 2,
  };
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .slice()
    .sort((a, b) => {
      const weightDiff = statusWeight[a.status] - statusWeight[b.status];
      if (weightDiff !== 0) return weightDiff;
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    });
}

export function getMemberMentorBookings(state: SkillSwapState, mentorId: string): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getEnrichedOffers(
  state: SkillSwapState,
  filter: MarketplaceFilter,
  now: Date = new Date()
): EnrichedOffer[] {
  const searchLower = filter.search.trim().toLowerCase();

  const enriched: EnrichedOffer[] = state.offers.map((offer) => {
    const mentor = getMemberById(state, offer.mentorId);
    const openSlots = getOpenSlotsForOffer(state, offer, now);
    const ratingStats = getOfferRatingStats(state, offer.id);
    return {
      ...offer,
      mentorName: mentor?.name ?? 'Unknown Mentor',
      mentorTitle: mentor?.title ?? 'Peer Mentor',
      mentorInitials: mentor?.avatarInitials ?? 'PM',
      openSlots,
      openSlotCount: openSlots.length,
      isFullyBooked: openSlots.length === 0,
      ratingStats,
    };
  });

  const filtered = enriched.filter((offer) => {
    if (searchLower) {
      const matchesTitle = offer.title.toLowerCase().includes(searchLower);
      const matchesDesc = offer.description.toLowerCase().includes(searchLower);
      const matchesCategory = offer.category.toLowerCase().includes(searchLower);
      const matchesMentor = offer.mentorName.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesDesc && !matchesCategory && !matchesMentor) return false;
    }
    if (filter.category !== 'All' && offer.category !== filter.category) {
      return false;
    }
    if (filter.level !== 'All' && offer.level !== filter.level) {
      return false;
    }
    if (filter.openOnly && offer.isFullyBooked) {
      return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    switch (filter.sortBy) {
      case 'cost-asc':
        return a.creditCost - b.creditCost || (b.ratingStats.average ?? 0) - (a.ratingStats.average ?? 0);
      case 'cost-desc':
        return b.creditCost - a.creditCost || (b.ratingStats.average ?? 0) - (a.ratingStats.average ?? 0);
      case 'rating-desc':
        return (b.ratingStats.average ?? -1) - (a.ratingStats.average ?? -1) || a.creditCost - b.creditCost;
      case 'rating-asc':
        return (a.ratingStats.average ?? 99) - (b.ratingStats.average ?? 99) || a.creditCost - b.creditCost;
      case 'featured':
      default:
        // Open offers first, then highest rated, then lowest cost
        if (a.isFullyBooked !== b.isFullyBooked) return a.isFullyBooked ? 1 : -1;
        return (b.ratingStats.average ?? 0) - (a.ratingStats.average ?? 0) || a.creditCost - b.creditCost;
    }
  });

  return filtered;
}

export function selectMember(state: SkillSwapState, memberId: string): ActionResult {
  const member = getMemberById(state, memberId);
  if (!member) {
    return { ok: false, state, error: 'Selected member could not be found.' };
  }
  return {
    ok: true,
    state: {
      ...state,
      selectedMemberId: memberId,
    },
    message: `Switched active member to ${member.name}.`,
  };
}

export function intervalsOverlap(
  startAMs: number,
  durationAMinutes: number,
  startBMs: number,
  durationBMinutes: number
): boolean {
  const endAMs = startAMs + durationAMinutes * 60_000;
  const endBMs = startBMs + durationBMinutes * 60_000;
  return startAMs < endBMs && startBMs < endAMs;
}

export function bookSession(
  state: SkillSwapState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
    now?: Date;
  }
): ActionResult<BookingConfirmation> {
  const now = params.now ?? new Date();
  const learner = getMemberById(state, params.learnerId);
  if (!learner) {
    return { ok: false, state, error: 'Selected learner account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, state, error: 'Skill offer could not be found.' };
  }

  // Rule 5: Prevent booking own offer
  if (offer.mentorId === params.learnerId) {
    return {
      ok: false,
      state,
      error: 'You cannot book your own skill offer. Switch to another member to test booking it.',
    };
  }

  const slot = offer.slots.find((s) => s.id === params.slotId);
  if (!slot) {
    return { ok: false, state, error: 'Selected time slot could not be found.' };
  }

  // Rule 2: Slot must be in the future and not already taken
  const slotStartMs = new Date(slot.startTime).getTime();
  if (!Number.isFinite(slotStartMs) || slotStartMs <= now.getTime()) {
    return {
      ok: false,
      state,
      error: 'This time slot is in the past and can no longer be booked.',
    };
  }

  if (isSlotTaken(state, slot.id)) {
    return {
      ok: false,
      state,
      error: 'This time slot has already been booked by another learner.',
    };
  }

  // Rule 1: Sufficient credits
  const currentBalance = getMemberBalance(state, params.learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      state,
      error: `Insufficient credits: you have ${currentBalance} credit${currentBalance === 1 ? '' : 's'}, but "${offer.title}" costs ${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'}.`,
    };
  }

  // Rule 3: Fewer than 3 active bookings
  const activeBookings = getMemberActiveBookings(state, params.learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      state,
      error: `Active booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one before booking another.`,
    };
  }

  // Rule 4: No overlapping active booking
  const conflict = activeBookings.find((existing) =>
    intervalsOverlap(
      slotStartMs,
      offer.durationMinutes,
      new Date(existing.startTime).getTime(),
      existing.durationMinutes
    )
  );
  if (conflict) {
    return {
      ok: false,
      state,
      error: `Time conflict: this slot overlaps with your booked session "${conflict.skillTitle}" (${conflict.id}).`,
    };
  }

  const bookingId = `BK-${state.nextBookingNumber}`;
  const ledgerId = `LED-${state.nextLedgerNumber}`;
  const createdAt = now.toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: params.learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt,
    rating: null,
  };

  const mentor = getMemberById(state, offer.mentorId);
  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: params.learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    createdAt,
    bookingId,
    offerId: offer.id,
    sessionTitle: offer.title,
    note: `Booked session with ${mentor?.name ?? 'Mentor'}`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, newLedgerEntry],
    nextBookingNumber: state.nextBookingNumber + 1,
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  const newBalance = getMemberBalance(nextState, params.learnerId);

  return {
    ok: true,
    state: nextState,
    message: `Booking confirmed (${bookingId}). ${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'} deducted; remaining balance is ${newBalance}.`,
    data: {
      booking: newBooking,
      newBalance,
    },
  };
}

export function cancelBooking(
  state: SkillSwapState,
  params: {
    learnerId: string;
    bookingId: string;
    now?: Date;
  }
): ActionResult<CancellationSummary> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, error: 'Booking could not be found.' };
  }
  if (booking.learnerId !== params.learnerId) {
    return { ok: false, state, error: 'Only the learner who made this booking can cancel it.' };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      state,
      error: 'Completed sessions cannot be cancelled.',
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      state,
      error: 'This booking has already been cancelled.',
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  const msUntilStart = startMs - now.getTime();
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundPercent: 100 | 50 = isFullRefund ? 100 : 50;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5);

  const cancelledAt = now.toISOString();
  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt,
  };

  const ledgerEntry: LedgerEntry = {
    id: `LED-${state.nextLedgerNumber}`,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    createdAt: cancelledAt,
    bookingId: booking.id,
    offerId: booking.offerId,
    sessionTitle: booking.skillTitle,
    note: isFullRefund
      ? `100% refund (cancelled ≥ 2h before start)`
      : `50% refund rounded down (cancelled < 2h before start)`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, ledgerEntry],
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  const newBalance = getMemberBalance(nextState, booking.learnerId);

  return {
    ok: true,
    state: nextState,
    message: `Booking ${booking.id} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded (${refundPercent}% policy) and the time slot is open again.`,
    data: {
      booking: updatedBooking,
      refundAmount,
      refundPercent,
      newBalance,
    },
  };
}

export function completeBooking(
  state: SkillSwapState,
  params: {
    mentorId: string;
    bookingId: string;
    now?: Date;
  }
): ActionResult<{ booking: Booking; earnedCredits: number; newBalance: number }> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, error: 'Booking could not be found.' };
  }
  if (booking.mentorId !== params.mentorId) {
    return { ok: false, state, error: 'Only the mentor of this offer can mark it completed.' };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      state,
      error: 'Cancelled sessions cannot be marked as completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      state,
      error: 'This session has already been marked as completed.',
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (startMs > now.getTime()) {
    return {
      ok: false,
      state,
      error: 'You can only mark a session completed after its scheduled start time has passed.',
    };
  }

  const completedAt = now.toISOString();
  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt,
  };

  const learner = getMemberById(state, booking.learnerId);
  const earningEntry: LedgerEntry = {
    id: `LED-${state.nextLedgerNumber}`,
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    createdAt: completedAt,
    bookingId: booking.id,
    offerId: booking.offerId,
    sessionTitle: booking.skillTitle,
    note: `Earned for teaching ${learner?.name ?? 'Learner'}`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, earningEntry],
    nextLedgerNumber: state.nextLedgerNumber + 1,
  };

  const newBalance = getMemberBalance(nextState, booking.mentorId);

  return {
    ok: true,
    state: nextState,
    message: `Session ${booking.id} marked completed. +${booking.creditCost} credit${booking.creditCost === 1 ? '' : 's'} added to your wallet.`,
    data: {
      booking: updatedBooking,
      earnedCredits: booking.creditCost,
      newBalance,
    },
  };
}

export function rateBooking(
  state: SkillSwapState,
  params: {
    learnerId: string;
    bookingId: string;
    rating: number;
    now?: Date;
  }
): ActionResult<{ booking: Booking; averageRating: number | null }> {
  const now = params.now ?? new Date();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, state, error: 'Session booking could not be found.' };
  }
  if (booking.learnerId !== params.learnerId) {
    return { ok: false, state, error: 'Only the learner who attended this session can rate it.' };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      state,
      error: 'You can only rate a session after it has been completed.',
    };
  }
  if (booking.rating !== null) {
    return {
      ok: false,
      state,
      error: 'You have already submitted a rating for this session.',
    };
  }
  if (!Number.isInteger(params.rating) || params.rating < 1 || params.rating > 5) {
    return {
      ok: false,
      state,
      error: 'Rating must be a whole number between 1 and 5.',
    };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating: params.rating,
    ratedAt: now.toISOString(),
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
  };

  const stats = getOfferRatingStats(nextState, booking.offerId);

  return {
    ok: true,
    state: nextState,
    message: `Submitted ${params.rating}/5 rating for "${booking.skillTitle}".`,
    data: {
      booking: updatedBooking,
      averageRating: stats.average,
    },
  };
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  now: Date = new Date()
): ActionResult<{ offer: SkillOffer }> {
  const mentor = getMemberById(state, input.mentorId);
  if (!mentor) {
    return { ok: false, state, error: 'Selected mentor account could not be found.' };
  }

  const trimmedTitle = input.title.trim();
  if (trimmedTitle.length < 3) {
    return {
      ok: false,
      state,
      error: 'Enter a clear skill title (at least 3 characters).',
    };
  }
  if (trimmedTitle.length > 80) {
    return {
      ok: false,
      state,
      error: 'Skill title must be 80 characters or fewer.',
    };
  }

  const trimmedDescription = input.description.trim();
  if (trimmedDescription.length < 10) {
    return {
      ok: false,
      state,
      error: 'Add a brief session description (at least 10 characters) so learners know what they will practice.',
    };
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    return { ok: false, state, error: 'Select a valid skill category.' };
  }

  if (!SKILL_LEVELS.includes(input.level)) {
    return { ok: false, state, error: 'Select a valid skill level (Beginner, Intermediate, or Advanced).' };
  }

  if (!SESSION_DURATIONS.includes(input.durationMinutes)) {
    return { ok: false, state, error: 'Session length must be 30 or 60 minutes.' };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < MIN_CREDIT_COST ||
    input.creditCost > MAX_CREDIT_COST
  ) {
    return {
      ok: false,
      state,
      error: `Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`,
    };
  }

  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      state,
      error: 'Add at least one future time slot before publishing your skill offer.',
    };
  }

  const nowMs = now.getTime();
  const parsedSlots: TimeSlot[] = [];
  const seenIso = new Set<string>();

  for (let i = 0; i < input.slotStartTimes.length; i += 1) {
    const raw = input.slotStartTimes[i];
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return {
        ok: false,
        state,
        error: 'One or more time slots have an invalid date or time. Pick a valid date and time.',
      };
    }
    if (parsed.getTime() <= nowMs) {
      return {
        ok: false,
        state,
        error: 'Every time slot must be scheduled in the future.',
      };
    }
    const iso = parsed.toISOString();
    if (seenIso.has(iso)) {
      return {
        ok: false,
        state,
        error: 'Remove duplicate time slots so each slot has a unique start time.',
      };
    }
    seenIso.add(iso);
    parsedSlots.push({
      id: `slot-offer-${state.nextOfferNumber}-${i + 1}`,
      startTime: iso,
    });
  }

  parsedSlots.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const offerId = `offer-${state.nextOfferNumber}`;
  const newOffer: SkillOffer = {
    id: offerId,
    mentorId: input.mentorId,
    title: trimmedTitle,
    description: trimmedDescription,
    category: input.category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    slots: parsedSlots,
    createdAt: now.toISOString(),
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferNumber: state.nextOfferNumber + 1,
  };

  return {
    ok: true,
    state: nextState,
    message: `Published "${newOffer.title}" with ${parsedSlots.length} open time slot${parsedSlots.length === 1 ? '' : 's'}.`,
    data: { offer: newOffer },
  };
}

export function addSlotToOffer(
  state: SkillSwapState,
  params: {
    mentorId: string;
    offerId: string;
    startTime: string;
    now?: Date;
  }
): ActionResult<{ offer: SkillOffer; slot: TimeSlot }> {
  const now = params.now ?? new Date();
  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, state, error: 'Skill offer could not be found.' };
  }
  if (offer.mentorId !== params.mentorId) {
    return { ok: false, state, error: 'Only the mentor who owns this offer can add time slots.' };
  }

  const parsed = new Date(params.startTime);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, state, error: 'Choose a valid date and time for the new slot.' };
  }
  if (parsed.getTime() <= now.getTime()) {
    return { ok: false, state, error: 'New time slots must be scheduled in the future.' };
  }

  const iso = parsed.toISOString();
  if (offer.slots.some((s) => new Date(s.startTime).toISOString() === iso)) {
    return { ok: false, state, error: 'This offer already has a slot at that exact time.' };
  }

  const newSlot: TimeSlot = {
    id: `slot-${offer.id}-${Date.now()}-${offer.slots.length + 1}`,
    startTime: iso,
  };

  const updatedOffer: SkillOffer = {
    ...offer,
    slots: [...offer.slots, newSlot].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    ),
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: state.offers.map((o) => (o.id === offer.id ? updatedOffer : o)),
  };

  return {
    ok: true,
    state: nextState,
    message: `Added a new open time slot to "${offer.title}".`,
    data: { offer: updatedOffer, slot: newSlot },
  };
}

export function verifyAllBalancesMatchLedger(state: SkillSwapState): boolean {
  return state.members.every((member) => {
    const computed =
      member.startingCredits +
      state.ledger
        .filter((e) => e.memberId === member.id)
        .reduce((sum, e) => sum + e.amount, 0);
    return computed === getMemberBalance(state, member.id);
  });
}
