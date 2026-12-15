import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import {
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
  SESSION_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  getMemberById,
  getMemberMentorBookings,
  getOfferRatingStats,
  getOpenSlotsForOffer,
} from '../engine/skillswap';
import {
  CreateOfferInput,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
} from '../engine/types';
import { formatDateTime, formatRelativeWindow, toLocalDateTimeInputValue } from '../utils/format';

interface MentorDeskViewProps {
  state: SkillSwapState;
  now: Date;
  onCreateOffer: (input: CreateOfferInput) => boolean;
  onCompleteBooking: (bookingId: string) => void;
  onAddSlotToOffer: (offerId: string, startTime: string) => boolean;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  state,
  now,
  onCreateOffer,
  onCompleteBooking,
  onAddSlotToOffer,
}) => {
  const defaultSlot = useMemo(() => {
    const d = new Date(now.getTime() + 24 * 60 * 60_000);
    d.setHours(11, 0, 0, 0);
    return toLocalDateTimeInputValue(d);
  }, [now]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Engineering');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(60);
  const [creditCostInput, setCreditCostInput] = useState<string>('3');
  const [slotInput, setSlotInput] = useState<string>(defaultSlot);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [addingSlotOfferId, setAddingSlotOfferId] = useState<string | null>(null);
  const [extraSlotInput, setExtraSlotInput] = useState<string>(defaultSlot);

  const member = getMemberById(state, state.selectedMemberId);
  const mentorOffers = state.offers.filter((o) => o.mentorId === state.selectedMemberId);
  const mentorBookings = getMemberMentorBookings(state, state.selectedMemberId);

  const handleAddSlot = () => {
    setSlotError(null);
    if (!slotInput) {
      setSlotError('Choose a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotInput);
    if (Number.isNaN(parsed.getTime())) {
      setSlotError('Invalid date/time format. Pick a valid future slot.');
      return;
    }
    if (parsed.getTime() <= now.getTime()) {
      setSlotError('Time slots must be scheduled in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setSlotError('That exact time slot is already added.');
      return;
    }
    setSlots((prev) =>
      [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    );
  };

  const handleQuickPreset = (daysAhead: number, hour: number) => {
    setSlotError(null);
    const d = new Date(now);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, 0, 0, 0);
    const iso = d.toISOString();
    if (!slots.includes(iso)) {
      setSlots((prev) =>
        [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
      );
    }
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCost = Number(creditCostInput);
    const ok = onCreateOffer({
      mentorId: state.selectedMemberId,
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost: parsedCost,
      slotStartTimes: slots,
    });
    if (ok) {
      setTitle('');
      setDescription('');
      setCreditCostInput('3');
      setSlots([]);
      setSlotError(null);
    }
  };

  return (
    <div className="ss-page">
      <header className="ss-section-header ss-surface-3d">
        <div>
          <span className="ss-eyebrow-sm">Teaching Studio</span>
          <h1 className="ss-page-title">Mentor Desk</h1>
          <p className="ss-page-subtitle">
            Publish skill offers for {member?.name} and confirm completed sessions to earn credits.
          </p>
        </div>
        <div className="ss-summary-pills">
          <div className="ss-summary-chip">
            <span className="ss-summary-chip__label">Your Offers</span>
            <strong>{mentorOffers.length}</strong>
          </div>
          <div className="ss-summary-chip">
            <span className="ss-summary-chip__label">Bookings</span>
            <strong>{mentorBookings.length}</strong>
          </div>
        </div>
      </header>

      <div className="ss-mentor-grid">
        {/* Left column: Create Offer Form */}
        <section className="ss-card ss-surface-3d" aria-label="Create a new skill offer">
          <h2 className="ss-card-heading">Create a Skill Offer</h2>
          <p className="ss-page-subtitle">
            Set a fair credit price (1–5) and add at least one future time slot.
          </p>

          <form className="ss-form" onSubmit={handleSubmitOffer} noValidate>
            <div className="ss-field">
              <label htmlFor="offer-title" className="ss-label">
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                className="ss-input"
                placeholder="e.g., Accessibility Audits for React Apps"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="ss-field">
              <label htmlFor="offer-desc" className="ss-label">
                Session Description
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                className="ss-input ss-textarea"
                placeholder="Describe what learners will practice or build during the session..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="ss-form-row">
              <div className="ss-field">
                <label htmlFor="offer-category" className="ss-label">
                  Category
                </label>
                <select
                  id="offer-category"
                  className="ss-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ss-field">
                <label htmlFor="offer-level" className="ss-label">
                  Level
                </label>
                <select
                  id="offer-level"
                  className="ss-select"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="ss-form-row">
              <div className="ss-field">
                <label htmlFor="offer-duration" className="ss-label">
                  Session Length
                </label>
                <select
                  id="offer-duration"
                  className="ss-select"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) as SessionDuration)}
                >
                  {SESSION_DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div className="ss-field">
                <label htmlFor="offer-cost" className="ss-label">
                  Credit Cost ({MIN_CREDIT_COST}–{MAX_CREDIT_COST})
                </label>
                <div className="ss-cost-picker">
                  <div className="ss-cost-pills" role="group" aria-label="Quick credit cost presets">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={`ss-cost-pill ${
                          Number(creditCostInput) === val ? 'ss-cost-pill--active' : ''
                        }`}
                        onClick={() => setCreditCostInput(String(val))}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                  <input
                    id="offer-cost"
                    type="number"
                    min={MIN_CREDIT_COST}
                    max={MAX_CREDIT_COST}
                    step={1}
                    className="ss-input ss-input--cost"
                    value={creditCostInput}
                    onChange={(e) => setCreditCostInput(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Time Slots Builder */}
            <div className="ss-field">
              <label htmlFor="offer-slot-input" className="ss-label">
                Future Time Slots ({slots.length} added)
              </label>

              <div className="ss-slot-builder">
                <input
                  id="offer-slot-input"
                  type="datetime-local"
                  className="ss-input"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                />
                <button type="button" className="ss-btn ss-btn--secondary" onClick={handleAddSlot}>
                  <Plus size={15} aria-hidden="true" />
                  <span>Add Slot</span>
                </button>
              </div>

              <div className="ss-quick-slots">
                <span className="ss-text-muted">Quick add:</span>
                <button
                  type="button"
                  className="ss-chip-btn"
                  onClick={() => handleQuickPreset(1, 10)}
                >
                  + Tomorrow 10:00
                </button>
                <button
                  type="button"
                  className="ss-chip-btn"
                  onClick={() => handleQuickPreset(2, 15)}
                >
                  + In 2 days 15:00
                </button>
                <button
                  type="button"
                  className="ss-chip-btn"
                  onClick={() => handleQuickPreset(4, 18)}
                >
                  + In 4 days 18:00
                </button>
              </div>

              {slotError && (
                <div className="ss-inline-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{slotError}</span>
                </div>
              )}

              {slots.length > 0 && (
                <ul className="ss-added-slots">
                  {slots.map((iso) => (
                    <li key={iso} className="ss-added-slot-item">
                      <span>{formatDateTime(iso)}</span>
                      <button
                        type="button"
                        className="ss-icon-btn"
                        aria-label={`Remove slot ${formatDateTime(iso)}`}
                        onClick={() => setSlots((prev) => prev.filter((s) => s !== iso))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="submit" className="ss-btn ss-btn--primary ss-btn--full">
              <CalendarPlus size={16} aria-hidden="true" />
              <span>Publish Skill Offer</span>
            </button>
          </form>
        </section>

        {/* Right column: Mentor Bookings Sorted by Start Time */}
        <div className="ss-mentor-right">
          <section className="ss-card ss-surface-3d" aria-label="Bookings for your offers">
            <div className="ss-card-header-inline">
              <div>
                <h2 className="ss-card-heading">Incoming Mentor Bookings</h2>
                <p className="ss-page-subtitle">Sorted chronologically by session start time.</p>
              </div>
              <span className="ss-pill ss-pill--charcoal">{mentorBookings.length} total</span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="ss-empty ss-empty--compact">
                <Clock size={24} aria-hidden="true" />
                <h3>No bookings for your offers yet</h3>
                <p>Once learners book your time slots, they will appear here in start-time order.</p>
              </div>
            ) : (
              <div className="ss-mentor-booking-list">
                {mentorBookings.map((booking) => {
                  const learner = getMemberById(state, booking.learnerId);
                  const hasStarted = new Date(booking.startTime).getTime() <= now.getTime();
                  const isBooked = booking.status === 'Booked';

                  return (
                    <article key={booking.id} className="ss-mentor-booking-row">
                      <div className="ss-mentor-booking-row__info">
                        <div className="ss-session-card__top">
                          <span className="ss-booking-id">{booking.id}</span>
                          <span
                            className={`ss-status-badge ss-status-badge--${booking.status.toLowerCase()}`}
                          >
                            {booking.status}
                          </span>
                          <span className="ss-session-rel">
                            {formatRelativeWindow(booking.startTime, now)}
                          </span>
                        </div>
                        <h3 className="ss-mentor-booking-row__title">{booking.skillTitle}</h3>
                        <div className="ss-session-meta">
                          <span className="ss-stat-item">
                            <User size={13} aria-hidden="true" />
                            Learner: {learner?.name ?? 'Unknown'}
                          </span>
                          <span className="ss-stat-item">
                            <Clock size={13} aria-hidden="true" />
                            {formatDateTime(booking.startTime)} ({booking.durationMinutes}m)
                          </span>
                          <span className="ss-stat-item">
                            <Coins size={13} aria-hidden="true" />
                            +{booking.creditCost} cr on completion
                          </span>
                        </div>
                      </div>

                      <div className="ss-mentor-booking-row__action">
                        {isBooked ? (
                          <div className="ss-complete-col">
                            <button
                              type="button"
                              className={`ss-btn ss-btn--sm ${
                                hasStarted ? 'ss-btn--primary' : 'ss-btn--secondary'
                              }`}
                              onClick={() => onCompleteBooking(booking.id)}
                            >
                              <CheckCircle2 size={15} aria-hidden="true" />
                              <span>Mark Completed</span>
                            </button>
                            <span className="ss-policy-hint">
                              {hasStarted
                                ? 'Start time passed — ready to complete'
                                : 'Blocked until start time passes'}
                            </span>
                          </div>
                        ) : booking.status === 'Completed' ? (
                          <span className="ss-text-open ss-mono-sm">
                            Earned +{booking.creditCost} cr
                          </span>
                        ) : (
                          <span className="ss-text-muted ss-mono-sm">
                            Cancelled (cannot complete)
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Mentor's Published Offers */}
          <section className="ss-card ss-surface-3d" aria-label="Your published offers">
            <h2 className="ss-card-heading">Your Published Offers ({mentorOffers.length})</h2>
            {mentorOffers.length === 0 ? (
              <p className="ss-text-muted">You have not published any skill offers yet.</p>
            ) : (
              <div className="ss-mini-offers">
                {mentorOffers.map((offer) => {
                  const openSlots = getOpenSlotsForOffer(state, offer, now);
                  const stats = getOfferRatingStats(state, offer.id);
                  const isAdding = addingSlotOfferId === offer.id;
                  return (
                    <div key={offer.id} className="ss-mini-offer-wrap">
                      <div className="ss-mini-offer">
                        <div>
                          <div className="ss-mini-offer__title">{offer.title}</div>
                          <div className="ss-text-muted ss-mono-sm">
                            {offer.category} · {offer.level} · {offer.durationMinutes}m ·{' '}
                            {offer.creditCost} cr
                          </div>
                        </div>
                        <div className="ss-mini-offer__right">
                          <span className="ss-stat-item">
                            <Star size={13} className="ss-star-icon" aria-hidden="true" />
                            {stats.average !== null ? stats.average.toFixed(1) : 'New'}
                          </span>
                          <span className="ss-pill ss-pill--charcoal">
                            {openSlots.length} open
                          </span>
                          <button
                            type="button"
                            className="ss-chip-btn"
                            onClick={() => {
                              setAddingSlotOfferId(isAdding ? null : offer.id);
                              setExtraSlotInput(defaultSlot);
                            }}
                          >
                            {isAdding ? 'Close' : '+ Slot'}
                          </button>
                        </div>
                      </div>
                      {isAdding && (
                        <div className="ss-mini-offer-add">
                          <input
                            type="datetime-local"
                            className="ss-input"
                            aria-label={`New slot time for ${offer.title}`}
                            value={extraSlotInput}
                            onChange={(e) => setExtraSlotInput(e.target.value)}
                          />
                          <button
                            type="button"
                            className="ss-btn ss-btn--primary ss-btn--sm"
                            onClick={() => {
                              const ok = onAddSlotToOffer(offer.id, extraSlotInput);
                              if (ok) {
                                setAddingSlotOfferId(null);
                              }
                            }}
                          >
                            Save Slot
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
