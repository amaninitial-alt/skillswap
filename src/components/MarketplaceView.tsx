import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  FilterX,
  Lock,
  Search,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import {
  EnrichedOffer,
  MAX_ACTIVE_BOOKINGS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  getEnrichedOffers,
  getMemberActiveBookings,
  getMemberBalance,
  getOpenSlotsForOffer,
} from '../engine/skillswap';
import { MarketplaceFilter, SkillCategory, SkillLevel, SkillSwapState } from '../engine/types';
import { formatRelativeWindow, formatShortSlot } from '../utils/format';

interface MarketplaceViewProps {
  state: SkillSwapState;
  now: Date;
  onBookSlot: (offerId: string, slotId: string) => void;
  onOpenMentorDesk: () => void;
  onOpenSessions: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  state,
  now,
  onBookSlot,
  onOpenMentorDesk,
  onOpenSessions,
}) => {
  const [filter, setFilter] = useState<MarketplaceFilter>({
    search: '',
    category: 'All',
    level: 'All',
    sortBy: 'featured',
    openOnly: false,
  });
  const [selectedSlotByOffer, setSelectedSlotByOffer] = useState<Record<string, string>>({});

  const activeMember = state.members.find((m) => m.id === state.selectedMemberId);
  const balance = getMemberBalance(state, state.selectedMemberId);
  const activeBookings = getMemberActiveBookings(state, state.selectedMemberId);

  const offers = useMemo(() => getEnrichedOffers(state, filter, now), [state, filter, now]);
  const totalOpenOffers = useMemo(
    () => state.offers.filter((o) => getOpenSlotsForOffer(state, o, now).length > 0).length,
    [state, now]
  );

  const hasActiveFilters =
    filter.search.trim() !== '' ||
    filter.category !== 'All' ||
    filter.level !== 'All' ||
    filter.sortBy !== 'featured' ||
    Boolean(filter.openOnly);

  const getChosenSlotId = (offer: EnrichedOffer): string | undefined => {
    const saved = selectedSlotByOffer[offer.id];
    if (saved && offer.openSlots.some((s) => s.id === saved)) {
      return saved;
    }
    return offer.openSlots[0]?.id;
  };

  return (
    <div className="ss-page">
      {/* 3D Dimensional Hero Banner */}
      <section className="ss-hero ss-surface-3d" aria-label="SkillSwap overview">
        <div className="ss-hero__content">
          <div className="ss-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            <span>Peer-to-Peer Time Credit Exchange</span>
          </div>
          <h1 className="ss-hero__title">
            Teach what you master.
            <br />
            <span className="ss-hero__title-muted">Learn what sparks you next.</span>
          </h1>
          <p className="ss-hero__subtitle">
            Every skill session runs on time credits—never cash. Book 30 or 60 minute 1:1 sessions
            with peers, or host your own sessions on the Mentor Desk to earn credits back.
          </p>
          <div className="ss-hero__actions">
            <button
              type="button"
              className="ss-btn ss-btn--primary"
              onClick={() => {
                const el = document.getElementById('marketplace-catalog');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Browse {offers.length} Skill Offers
            </button>
            <button type="button" className="ss-btn ss-btn--ghost" onClick={onOpenMentorDesk}>
              Teach a Skill
            </button>
          </div>
        </div>

        {/* 3D Layered Credit Status Slab */}
        <aside className="ss-hero-hud" aria-label="Active member status">
          <div className="ss-hud-card">
            <div className="ss-hud-card__header">
              <span className="ss-hud-card__label">Active Member</span>
              <span className="ss-pill ss-pill--charcoal">{activeMember?.handle}</span>
            </div>
            <div className="ss-hud-card__member">{activeMember?.name}</div>
            <p className="ss-hud-card__role">{activeMember?.title}</p>

            <div className="ss-hud-metrics">
              <div className="ss-hud-metric">
                <span className="ss-hud-metric__label">Available Credits</span>
                <div className="ss-hud-metric__value">
                  <span className="ss-coin-3d" aria-hidden="true">
                    <Coins size={15} />
                  </span>
                  <span>{balance}</span>
                </div>
              </div>
              <div className="ss-hud-metric">
                <span className="ss-hud-metric__label">Active Bookings</span>
                <div className="ss-hud-metric__value">
                  <span>
                    {activeBookings.length} / {MAX_ACTIVE_BOOKINGS}
                  </span>
                </div>
              </div>
            </div>

            <div className="ss-hud-card__footer">
              <span>{totalOpenOffers} active offers available</span>
              <button type="button" className="ss-link-btn" onClick={onOpenSessions}>
                View My Sessions →
              </button>
            </div>
          </div>
        </aside>
      </section>

      {/* Search, Filters & Sort Controls */}
      <section id="marketplace-catalog" className="ss-toolbar ss-surface-3d" aria-label="Filter and sort offers">
        <div className="ss-toolbar__search">
          <label htmlFor="offer-search" className="ss-sr-only">
            Search skills or mentors
          </label>
          <Search size={17} className="ss-toolbar__search-icon" aria-hidden="true" />
          <input
            id="offer-search"
            type="search"
            className="ss-input ss-input--search"
            placeholder="Search by skill, topic, or mentor name..."
            value={filter.search}
            onChange={(e) => setFilter((prev) => ({ ...prev, search: e.target.value }))}
          />
        </div>

        <div className="ss-toolbar__controls">
          <div className="ss-field-inline">
            <label htmlFor="filter-category" className="ss-label-sm">
              Category
            </label>
            <select
              id="filter-category"
              className="ss-select"
              value={filter.category}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  category: e.target.value as SkillCategory | 'All',
                }))
              }
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="ss-field-inline">
            <label htmlFor="filter-level" className="ss-label-sm">
              Level
            </label>
            <select
              id="filter-level"
              className="ss-select"
              value={filter.level}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  level: e.target.value as SkillLevel | 'All',
                }))
              }
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="ss-field-inline">
            <label htmlFor="sort-offers" className="ss-label-sm">
              Sort By
            </label>
            <select
              id="sort-offers"
              className="ss-select"
              value={filter.sortBy}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  sortBy: e.target.value as MarketplaceFilter['sortBy'],
                }))
              }
            >
              <option value="featured">Featured (Open First)</option>
              <option value="cost-asc">Credit Cost: Low to High</option>
              <option value="cost-desc">Credit Cost: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="rating-asc">Rating: Low to High</option>
            </select>
          </div>

          <button
            type="button"
            className={`ss-toggle-pill ${filter.openOnly ? 'ss-toggle-pill--active' : ''}`}
            aria-pressed={Boolean(filter.openOnly)}
            onClick={() => setFilter((prev) => ({ ...prev, openOnly: !prev.openOnly }))}
          >
            Open slots only
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="ss-btn ss-btn--ghost ss-btn--sm"
              onClick={() =>
                setFilter({
                  search: '',
                  category: 'All',
                  level: 'All',
                  sortBy: 'featured',
                  openOnly: false,
                })
              }
            >
              <FilterX size={15} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </section>

      <div className="ss-results-meta">
        <span>
          Showing <strong>{offers.length}</strong> of {state.offers.length} skill offers
        </span>
        {activeBookings.length >= MAX_ACTIVE_BOOKINGS && (
          <span className="ss-pill ss-pill--warn">
            You have {MAX_ACTIVE_BOOKINGS}/{MAX_ACTIVE_BOOKINGS} active bookings
          </span>
        )}
      </div>

      {/* Skill Offers Grid */}
      {offers.length === 0 ? (
        <div className="ss-empty ss-surface-3d">
          <Search size={28} aria-hidden="true" />
          <h3>No matching skill offers</h3>
          <p>Try clearing your search term or widening the category and level filters.</p>
          <button
            type="button"
            className="ss-btn ss-btn--primary"
            onClick={() =>
              setFilter({
                search: '',
                category: 'All',
                level: 'All',
                sortBy: 'featured',
                openOnly: false,
              })
            }
          >
            Show All Offers
          </button>
        </div>
      ) : (
        <div className="ss-offer-grid">
          {offers.map((offer) => {
            const isOwnOffer = offer.mentorId === state.selectedMemberId;
            const chosenSlotId = getChosenSlotId(offer);
            const insufficientCredits = balance < offer.creditCost;

            return (
              <article
                key={offer.id}
                className={`ss-offer-card ss-surface-3d ${
                  offer.isFullyBooked ? 'ss-offer-card--booked' : ''
                }`}
              >
                <div className="ss-offer-card__top">
                  <div className="ss-offer-card__badges">
                    <span className="ss-pill ss-pill--charcoal">{offer.category}</span>
                    <span className={`ss-pill ss-pill--level ss-pill--${offer.level.toLowerCase()}`}>
                      {offer.level}
                    </span>
                  </div>

                  <div
                    className="ss-credit-tag"
                    title={`${offer.creditCost} time credit${offer.creditCost === 1 ? '' : 's'}`}
                  >
                    <Coins size={14} aria-hidden="true" />
                    <span>{offer.creditCost} cr</span>
                  </div>
                </div>

                <div className="ss-offer-card__body">
                  <h2 className="ss-offer-card__title">{offer.title}</h2>
                  <p className="ss-offer-card__desc">{offer.description}</p>
                </div>

                <div className="ss-offer-card__mentor">
                  <div className="ss-avatar-3d" aria-hidden="true">
                    {offer.mentorInitials}
                  </div>
                  <div className="ss-offer-card__mentor-meta">
                    <div className="ss-offer-card__mentor-name">
                      <span>{offer.mentorName}</span>
                      {isOwnOffer && <span className="ss-pill ss-pill--own">Your Offer</span>}
                    </div>
                    <div className="ss-offer-card__mentor-title">{offer.mentorTitle}</div>
                  </div>
                </div>

                <div className="ss-offer-card__stats">
                  <div className="ss-stat-item">
                    <Clock size={14} aria-hidden="true" />
                    <span>{offer.durationMinutes} min</span>
                  </div>
                  <div className="ss-stat-item">
                    <Star size={14} className="ss-star-icon" aria-hidden="true" />
                    <span>
                      {offer.ratingStats.average !== null
                        ? `${offer.ratingStats.average.toFixed(1)} (${offer.ratingStats.count})`
                        : 'New'}
                    </span>
                  </div>
                  <div className="ss-stat-item">
                    <CalendarClock size={14} aria-hidden="true" />
                    {offer.isFullyBooked ? (
                      <span className="ss-text-danger">Fully Booked</span>
                    ) : (
                      <span className="ss-text-open">
                        {offer.openSlotCount} open slot{offer.openSlotCount === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Slot Selection & Booking Action */}
                <div className="ss-offer-card__slots">
                  {offer.isFullyBooked ? (
                    <div className="ss-fully-booked-box">
                      <Lock size={15} aria-hidden="true" />
                      <span>Fully Booked — no open slots in the next 7 days</span>
                    </div>
                  ) : (
                    <>
                      <div className="ss-slot-label">Select an open time slot:</div>
                      <div className="ss-slot-list" role="radiogroup" aria-label={`Slots for ${offer.title}`}>
                        {offer.openSlots.map((slot) => {
                          const selected = slot.id === chosenSlotId;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={`ss-slot-chip ${selected ? 'ss-slot-chip--selected' : ''}`}
                              onClick={() =>
                                setSelectedSlotByOffer((prev) => ({
                                  ...prev,
                                  [offer.id]: slot.id,
                                }))
                              }
                            >
                              <span>{formatShortSlot(slot.startTime)}</span>
                              <span className="ss-slot-chip__rel">
                                {formatRelativeWindow(slot.startTime, now)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                <div className="ss-offer-card__footer">
                  {offer.isFullyBooked ? (
                    <button
                      type="button"
                      className="ss-btn ss-btn--disabled ss-btn--full"
                      disabled
                    >
                      Fully Booked
                    </button>
                  ) : isOwnOffer ? (
                    <button
                      type="button"
                      className="ss-btn ss-btn--secondary ss-btn--full"
                      onClick={() => chosenSlotId && onBookSlot(offer.id, chosenSlotId)}
                    >
                      <UserCheck size={16} aria-hidden="true" />
                      <span>Your Offer (Booking Blocked)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`ss-btn ss-btn--full ${
                        insufficientCredits ? 'ss-btn--secondary' : 'ss-btn--primary'
                      }`}
                      onClick={() => chosenSlotId && onBookSlot(offer.id, chosenSlotId)}
                    >
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>
                        Book Session · {offer.creditCost} Credit{offer.creditCost === 1 ? '' : 's'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
