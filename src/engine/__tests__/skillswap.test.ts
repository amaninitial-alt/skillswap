import { describe, expect, it, vi, beforeEach } from 'vitest';
import { createInitialSeedState } from '../seed';
import {
  MAX_ACTIVE_BOOKINGS,
  STARTING_CREDITS,
  addSlotToOffer,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getEnrichedOffers,
  getMemberActiveBookings,
  getMemberBalance,
  getOfferRatingStats,
  rateBooking,
  selectMember,
  verifyAllBalancesMatchLedger,
} from '../skillswap';
import { STORAGE_KEY, loadState, resetDemoState, saveState } from '../storage';

describe('SkillSwap Engine & Seed Integrity', () => {
  const fixedNow = new Date('2026-12-15T10:00:00.000Z');

  it('creates at least 12 offers and starts every member with 10 starting credits matching their ledger', () => {
    const state = createInitialSeedState(fixedNow);

    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(state.members.length).toBeGreaterThanOrEqual(5);
    expect(verifyAllBalancesMatchLedger(state)).toBe(true);

    for (const member of state.members) {
      expect(member.startingCredits).toBe(STARTING_CREDITS);
      expect(getMemberBalance(state, member.id)).toBeGreaterThanOrEqual(0);
    }

    // Specific seeded balances for demo scenarios
    expect(getMemberBalance(state, 'maya')).toBe(10);
    expect(getMemberBalance(state, 'liam')).toBe(4);
    expect(getMemberBalance(state, 'priya')).toBe(5);
    expect(getMemberActiveBookings(state, 'priya').length).toBe(MAX_ACTIVE_BOOKINGS);
  });

  it('enforces all 5 booking rules cleanly', () => {
    const state = createInitialSeedState(fixedNow);

    // 1. Successful booking: Maya (10 cr) books Figma Tokens (offer-3, 3 cr) -> 7 cr
    const offer3 = state.offers.find((o) => o.id === 'offer-3')!;
    const openSlot3 = offer3.slots.find((s) => s.id === 'slot-3-2')!;
    const okRes = bookSession(state, {
      learnerId: 'maya',
      offerId: 'offer-3',
      slotId: openSlot3.id,
      now: fixedNow,
    });
    expect(okRes.ok).toBe(true);
    expect(getMemberBalance(okRes.state, 'maya')).toBe(7);

    // 2. Duplicate booking on the same slot is blocked
    const dupRes = bookSession(okRes.state, {
      learnerId: 'marcus',
      offerId: 'offer-3',
      slotId: openSlot3.id,
      now: fixedNow,
    });
    expect(dupRes.ok).toBe(false);
    expect(dupRes.error).toMatch(/already been booked/i);

    // 3. Cannot book own offer
    const ownRes = bookSession(state, {
      learnerId: 'maya',
      offerId: 'offer-1',
      slotId: 'slot-1-2',
      now: fixedNow,
    });
    expect(ownRes.ok).toBe(false);
    expect(ownRes.error).toMatch(/own skill offer/i);

    // 4. Insufficient credits: Liam (4 cr) cannot book offer-4 (5 cr)
    const lowBalRes = bookSession(state, {
      learnerId: 'liam',
      offerId: 'offer-4',
      slotId: 'slot-4-1',
      now: fixedNow,
    });
    expect(lowBalRes.ok).toBe(false);
    expect(lowBalRes.error).toMatch(/insufficient credits/i);

    // 5. Max 3 active bookings: Priya (3 active) blocked on 4th
    const maxRes = bookSession(state, {
      learnerId: 'priya',
      offerId: 'offer-8',
      slotId: 'slot-8-1',
      now: fixedNow,
    });
    expect(maxRes.ok).toBe(false);
    expect(maxRes.error).toMatch(/active booking limit/i);

    // 6. Overlapping active booking: Sofia booked tomorrow 14:00-15:00 -> blocked at tomorrow 14:30
    const overlapRes = bookSession(state, {
      learnerId: 'sofia',
      offerId: 'offer-6',
      slotId: 'slot-6-overlap',
      now: fixedNow,
    });
    expect(overlapRes.ok).toBe(false);
    expect(overlapRes.error).toMatch(/time conflict/i);

    // 7. Past slot blocked
    const pastRes = bookSession(state, {
      learnerId: 'maya',
      offerId: 'offer-7',
      slotId: 'slot-7-hist-1',
      now: fixedNow,
    });
    expect(pastRes.ok).toBe(false);
    expect(pastRes.error).toMatch(/past/i);
  });

  it('applies rule-based cancellation refunds (100% >= 2h, 50% floor < 2h) and reopens slot', () => {
    const state = createInitialSeedState(fixedNow);

    // >= 2 hours before start: Priya cancels BK-1003 (4 cr) -> +4 cr refund (5 -> 9)
    const fullRefundRes = cancelBooking(state, {
      learnerId: 'priya',
      bookingId: 'BK-1003',
      now: fixedNow,
    });
    expect(fullRefundRes.ok).toBe(true);
    expect(fullRefundRes.data?.refundPercent).toBe(100);
    expect(fullRefundRes.data?.refundAmount).toBe(4);
    expect(getMemberBalance(fullRefundRes.state, 'priya')).toBe(9);

    // Slot slot-2-1 is now reopened and can be booked by Marcus (7 cr)
    const rebookRes = bookSession(fullRefundRes.state, {
      learnerId: 'marcus',
      offerId: 'offer-2',
      slotId: 'slot-2-1',
      now: fixedNow,
    });
    expect(rebookRes.ok).toBe(true);

    // < 2 hours before start: Liam cancels BK-1002 (3 cr, starts in 50m) -> floor(1.5) = 1 cr (4 -> 5)
    const halfRefundRes = cancelBooking(state, {
      learnerId: 'liam',
      bookingId: 'BK-1002',
      now: fixedNow,
    });
    expect(halfRefundRes.ok).toBe(true);
    expect(halfRefundRes.data?.refundPercent).toBe(50);
    expect(halfRefundRes.data?.refundAmount).toBe(1);
    expect(getMemberBalance(halfRefundRes.state, 'liam')).toBe(5);

    // Completed session cannot be cancelled
    const cancelCompletedRes = cancelBooking(state, {
      learnerId: 'liam',
      bookingId: 'BK-1009',
      now: fixedNow,
    });
    expect(cancelCompletedRes.ok).toBe(false);
    expect(cancelCompletedRes.error).toMatch(/completed/i);
  });

  it('allows mentor completion only after start time, credits mentor, and supports single rating', () => {
    const state = createInitialSeedState(fixedNow);

    // Future booking BK-1003 cannot be completed early
    const earlyComplete = completeBooking(state, {
      mentorId: 'maya',
      bookingId: 'BK-1003',
      now: fixedNow,
    });
    expect(earlyComplete.ok).toBe(false);

    // Past-start booking BK-1001 (3 cr) can be completed by mentor Maya -> Maya 10 -> 13 cr
    const completedRes = completeBooking(state, {
      mentorId: 'maya',
      bookingId: 'BK-1001',
      now: fixedNow,
    });
    expect(completedRes.ok).toBe(true);
    expect(getMemberBalance(completedRes.state, 'maya')).toBe(13);

    // Learner Liam rates BK-1001 as 4/5
    const rateRes = rateBooking(completedRes.state, {
      learnerId: 'liam',
      bookingId: 'BK-1001',
      rating: 4,
      now: fixedNow,
    });
    expect(rateRes.ok).toBe(true);
    expect(getOfferRatingStats(rateRes.state, 'offer-1').count).toBe(3);

    // Duplicate rating blocked
    const dupRate = rateBooking(rateRes.state, {
      learnerId: 'liam',
      bookingId: 'BK-1001',
      rating: 5,
      now: fixedNow,
    });
    expect(dupRate.ok).toBe(false);

    // Cannot rate an uncompleted (Booked) session
    const rateBooked = rateBooking(state, {
      learnerId: 'liam',
      bookingId: 'BK-1002',
      rating: 5,
      now: fixedNow,
    });
    expect(rateBooked.ok).toBe(false);
  });

  it('creates valid offers, adds slots to existing offers, and filters/sorts marketplace', () => {
    const state = createInitialSeedState(fixedNow);

    // Invalid offer rejected
    const badOffer = createOffer(
      state,
      {
        mentorId: 'maya',
        title: 'Hi',
        description: 'Too short',
        category: 'Engineering',
        level: 'Beginner',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [],
      },
      fixedNow
    );
    expect(badOffer.ok).toBe(false);

    // Valid offer published
    const goodOffer = createOffer(
      state,
      {
        mentorId: 'maya',
        title: 'Accessible Web Components',
        description: 'Build keyboard-navigable custom elements and ARIA patterns from scratch.',
        category: 'Engineering',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 2,
        slotStartTimes: ['2026-12-20T15:00:00.000Z'],
      },
      fixedNow
    );
    expect(goodOffer.ok).toBe(true);
    expect(goodOffer.state.offers.length).toBe(state.offers.length + 1);

    // Add extra slot to Marcus's fully booked offer-12
    const addedSlot = addSlotToOffer(goodOffer.state, {
      mentorId: 'marcus',
      offerId: 'offer-12',
      startTime: '2026-12-22T18:00:00.000Z',
      now: fixedNow,
    });
    expect(addedSlot.ok).toBe(true);

    // Search, filter, openOnly, and sort
    const searchRes = getEnrichedOffers(
      addedSlot.state,
      {
        search: 'Accessible',
        category: 'Engineering',
        level: 'Intermediate',
        sortBy: 'cost-asc',
        openOnly: true,
      },
      fixedNow
    );
    expect(searchRes.length).toBe(1);
    expect(searchRes[0].title).toBe('Accessible Web Components');

    // Member switching
    const switched = selectMember(addedSlot.state, 'marcus');
    expect(switched.ok).toBe(true);
    expect(switched.state.selectedMemberId).toBe('marcus');
  });
});

describe('LocalStorage Persistence', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });
  });

  it('persists and reloads SkillSwap state from localStorage', () => {
    const initial = loadState();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();

    const switched = selectMember(initial, 'liam').state;
    saveState(switched);

    const reloaded = loadState();
    expect(reloaded.selectedMemberId).toBe('liam');

    const reset = resetDemoState();
    expect(reset.selectedMemberId).toBe('maya');
  });
});
