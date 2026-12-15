import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Coins,
  RotateCcw,
  Store,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { DemoGuideBar } from './components/DemoGuideBar';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { SkillSwapLogo } from './components/SkillSwapLogo';
import { WalletView } from './components/WalletView';
import {
  BookingConfirmation,
  addSlotToOffer,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberActiveBookings,
  getMemberBalance,
  getMemberById,
  getMemberMentorBookings,
  rateBooking,
  selectMember,
} from './engine/skillswap';
import { loadState, resetDemoState, saveState } from './engine/storage';
import { CreateOfferInput, SkillSwapState } from './engine/types';
import { formatDateTime } from './utils/format';

type TabId = 'marketplace' | 'sessions' | 'wallet' | 'mentor';

interface FeedbackBanner {
  kind: 'success' | 'error';
  text: string;
}

export const App: React.FC = () => {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('marketplace');
  const [now, setNow] = useState<Date>(() => new Date());
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [bookingConfirmation, setBookingConfirmation] = useState<BookingConfirmation | null>(null);

  // Persist every state transition to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Keep real current time fresh for start-time and 2-hour cancellation checks
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const currentMember = getMemberById(state, state.selectedMemberId);
  const currentBalance = getMemberBalance(state, state.selectedMemberId);
  const activeLearnerCount = getMemberActiveBookings(state, state.selectedMemberId).length;
  const mentorBookedCount = useMemo(
    () =>
      getMemberMentorBookings(state, state.selectedMemberId).filter((b) => b.status === 'Booked')
        .length,
    [state]
  );

  const handleSwitchMember = (memberId: string) => {
    const res = selectMember(state, memberId);
    if (res.ok) {
      setState(res.state);
      setBookingConfirmation(null);
      setFeedback({ kind: 'success', text: res.message ?? 'Switched demo member.' });
    } else if (res.error) {
      setFeedback({ kind: 'error', text: res.error });
    }
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setNow(new Date());
    setBookingConfirmation(null);
    setFeedback({
      kind: 'success',
      text: 'Demo data restored to starting state across all members, offers, and ledgers.',
    });
  };

  const handleBookSlot = (offerId: string, slotId: string) => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = bookSession(state, {
      learnerId: state.selectedMemberId,
      offerId,
      slotId,
      now: currentNow,
    });
    if (res.ok && res.data) {
      setState(res.state);
      setBookingConfirmation(res.data);
      setFeedback({ kind: 'success', text: res.message ?? 'Booking confirmed.' });
    } else {
      setFeedback({ kind: 'error', text: res.error ?? 'Could not complete booking.' });
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = cancelBooking(state, {
      learnerId: state.selectedMemberId,
      bookingId,
      now: currentNow,
    });
    if (res.ok) {
      setState(res.state);
      setFeedback({ kind: 'success', text: res.message ?? 'Booking cancelled.' });
    } else {
      setFeedback({ kind: 'error', text: res.error ?? 'Could not cancel booking.' });
    }
  };

  const handleCompleteBooking = (bookingId: string) => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = completeBooking(state, {
      mentorId: state.selectedMemberId,
      bookingId,
      now: currentNow,
    });
    if (res.ok) {
      setState(res.state);
      setFeedback({ kind: 'success', text: res.message ?? 'Session completed.' });
    } else {
      setFeedback({ kind: 'error', text: res.error ?? 'Could not complete session.' });
    }
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = rateBooking(state, {
      learnerId: state.selectedMemberId,
      bookingId,
      rating,
      now: currentNow,
    });
    if (res.ok) {
      setState(res.state);
      setFeedback({ kind: 'success', text: res.message ?? 'Rating saved.' });
    } else {
      setFeedback({ kind: 'error', text: res.error ?? 'Could not save rating.' });
    }
  };

  const handleCreateOffer = (input: CreateOfferInput): boolean => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = createOffer(state, input, currentNow);
    if (res.ok) {
      setState(res.state);
      setFeedback({ kind: 'success', text: res.message ?? 'Offer published.' });
      return true;
    }
    setFeedback({ kind: 'error', text: res.error ?? 'Could not publish offer.' });
    return false;
  };

  const handleAddSlotToOffer = (offerId: string, startTime: string): boolean => {
    const currentNow = new Date();
    setNow(currentNow);
    const res = addSlotToOffer(state, {
      mentorId: state.selectedMemberId,
      offerId,
      startTime,
      now: currentNow,
    });
    if (res.ok) {
      setState(res.state);
      setFeedback({ kind: 'success', text: res.message ?? 'Time slot added.' });
      return true;
    }
    setFeedback({ kind: 'error', text: res.error ?? 'Could not add time slot.' });
    return false;
  };

  const confirmationMentor = bookingConfirmation
    ? getMemberById(state, bookingConfirmation.booking.mentorId)
    : undefined;

  return (
    <div className="ss-shell">
      {/* Top 3D Charcoal Navigation Header */}
      <header className="ss-navbar">
        <div className="ss-top-edge">
          <div className="ss-roll-box" aria-label="Student roll number">
            <span className="ss-roll-box__label">Roll No</span>
            <span className="ss-roll-box__value">2601030090</span>
          </div>
        </div>

        <div className="ss-navbar__inner">
          <div className="ss-navbar__brand">
            <button
              type="button"
              className="ss-brand-btn"
              onClick={() => setActiveTab('marketplace')}
              aria-label="Go to SkillSwap Marketplace"
            >
              <SkillSwapLogo size="md" showTagline />
            </button>
          </div>

          <nav className="ss-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`ss-nav__item ${activeTab === 'marketplace' ? 'ss-nav__item--active' : ''}`}
              onClick={() => setActiveTab('marketplace')}
            >
              <Store size={16} aria-hidden="true" />
              <span>Marketplace</span>
            </button>

            <button
              type="button"
              className={`ss-nav__item ${activeTab === 'sessions' ? 'ss-nav__item--active' : ''}`}
              onClick={() => setActiveTab('sessions')}
            >
              <CalendarDays size={16} aria-hidden="true" />
              <span>My Sessions</span>
              {activeLearnerCount > 0 && <span className="ss-nav__badge">{activeLearnerCount}</span>}
            </button>

            <button
              type="button"
              className={`ss-nav__item ${activeTab === 'wallet' ? 'ss-nav__item--active' : ''}`}
              onClick={() => setActiveTab('wallet')}
            >
              <Wallet size={16} aria-hidden="true" />
              <span>Wallet</span>
              <span className="ss-nav__badge ss-nav__badge--credit">{currentBalance} cr</span>
            </button>

            <button
              type="button"
              className={`ss-nav__item ${activeTab === 'mentor' ? 'ss-nav__item--active' : ''}`}
              onClick={() => setActiveTab('mentor')}
            >
              <Briefcase size={16} aria-hidden="true" />
              <span>Mentor Desk</span>
              {mentorBookedCount > 0 && <span className="ss-nav__badge">{mentorBookedCount}</span>}
            </button>
          </nav>

          {/* Member Switcher & Reset Control */}
          <div className="ss-account-bar">
            <div className="ss-member-select-wrap">
              <label htmlFor="member-switcher" className="ss-sr-only">
                Switch active demo member
              </label>
              <Users size={15} className="ss-member-select-icon" aria-hidden="true" />
              <select
                id="member-switcher"
                className="ss-member-select"
                value={state.selectedMemberId}
                onChange={(e) => handleSwitchMember(e.target.value)}
                aria-label="Switch demo member"
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({getMemberBalance(state, m.id)} cr)
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="ss-btn ss-btn--ghost ss-btn--sm"
              onClick={handleResetDemo}
              title="Restore initial demo data"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span className="ss-hide-xs">Reset Demo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="ss-main">
        <DemoGuideBar
          onQuickSwitch={handleSwitchMember}
          selectedMemberId={state.selectedMemberId}
        />

        {/* Floating Feedback & Booking Confirmation Stack (always visible regardless of scroll) */}
        {(feedback || bookingConfirmation) && (
          <div className="ss-toast-region" aria-live="polite">
            {feedback && (
              <div
                className={`ss-feedback ${
                  feedback.kind === 'error' ? 'ss-feedback--error' : 'ss-feedback--success'
                }`}
                role={feedback.kind === 'error' ? 'alert' : 'status'}
              >
                <div className="ss-feedback__body">
                  {feedback.kind === 'error' ? (
                    <AlertTriangle size={18} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={18} aria-hidden="true" />
                  )}
                  <span>{feedback.text}</span>
                </div>
                <button
                  type="button"
                  className="ss-icon-btn"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss notification"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {bookingConfirmation && (
              <section className="ss-confirmation ss-surface-3d" aria-label="Booking confirmation">
                <div className="ss-confirmation__left">
                  <div className="ss-confirmation__badge">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>Booking Confirmed</span>
                    <span className="ss-booking-id">{bookingConfirmation.booking.id}</span>
                  </div>
                  <h3>{bookingConfirmation.booking.skillTitle}</h3>
                  <p>
                    With <strong>{confirmationMentor?.name ?? 'Mentor'}</strong> ·{' '}
                    {formatDateTime(bookingConfirmation.booking.startTime)} ·{' '}
                    <strong>{bookingConfirmation.booking.creditCost} credits deducted</strong> · New
                    balance:{' '}
                    <strong className="ss-text-open">
                      <Coins size={13} className="ss-inline-icon" aria-hidden="true" />{' '}
                      {bookingConfirmation.newBalance} cr
                    </strong>
                  </p>
                </div>
                <div className="ss-confirmation__actions">
                  <button
                    type="button"
                    className="ss-btn ss-btn--primary ss-btn--sm"
                    onClick={() => {
                      setBookingConfirmation(null);
                      setActiveTab('sessions');
                    }}
                  >
                    Open My Sessions
                  </button>
                  <button
                    type="button"
                    className="ss-btn ss-btn--ghost ss-btn--sm"
                    onClick={() => setBookingConfirmation(null)}
                  >
                    Dismiss
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView
            state={state}
            now={now}
            onBookSlot={handleBookSlot}
            onOpenMentorDesk={() => setActiveTab('mentor')}
            onOpenSessions={() => setActiveTab('sessions')}
          />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            state={state}
            now={now}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onExploreMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'wallet' && <WalletView state={state} />}

        {activeTab === 'mentor' && (
          <MentorDeskView
            state={state}
            now={now}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
            onAddSlotToOffer={handleAddSlotToOffer}
          />
        )}
      </main>

      <footer className="ss-footer">
        <div className="ss-footer__inner">
          <div className="ss-footer__brand">
            <SkillSwapLogo size="sm" />
            <span>Peer-to-peer time-credit learning marketplace · Demo data persisted locally</span>
          </div>
          <div className="ss-footer__meta">
            <span>
              Signed in as <strong>{currentMember?.name}</strong> ({currentBalance} credits)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
