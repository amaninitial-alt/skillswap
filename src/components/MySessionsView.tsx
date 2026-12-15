import React, { useState } from 'react';
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Info,
  Star,
  User,
} from 'lucide-react';
import {
  MAX_ACTIVE_BOOKINGS,
  TWO_HOURS_MS,
  getMemberById,
  getMemberLearnerBookings,
  getOfferRatingStats,
} from '../engine/skillswap';
import { BookingStatus, SkillSwapState } from '../engine/types';
import { formatDateTime, formatRelativeWindow } from '../utils/format';

interface MySessionsViewProps {
  state: SkillSwapState;
  now: Date;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
  onExploreMarketplace: () => void;
}

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  state,
  now,
  onCancelBooking,
  onRateBooking,
  onExploreMarketplace,
}) => {
  const [selectedRatingByBooking, setSelectedRatingByBooking] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const bookings = getMemberLearnerBookings(state, state.selectedMemberId);

  const activeCount = bookings.filter((b) => b.status === 'Booked').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;

  const filteredBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="ss-page">
      <header className="ss-section-header ss-surface-3d">
        <div>
          <span className="ss-eyebrow-sm">Learner Schedule</span>
          <h1 className="ss-page-title">My Sessions</h1>
          <p className="ss-page-subtitle">
            Track upcoming bookings, cancel within policy to reopen slots, and rate completed sessions.
          </p>
        </div>
        <div className="ss-summary-pills">
          <div className="ss-summary-chip">
            <span className="ss-summary-chip__label">Active</span>
            <strong>
              {activeCount} / {MAX_ACTIVE_BOOKINGS}
            </strong>
          </div>
          <div className="ss-summary-chip">
            <span className="ss-summary-chip__label">Completed</span>
            <strong>{completedCount}</strong>
          </div>
          <div className="ss-summary-chip">
            <span className="ss-summary-chip__label">Cancelled</span>
            <strong>{cancelledCount}</strong>
          </div>
        </div>
      </header>

      <div className="ss-policy-strip">
        <Info size={16} aria-hidden="true" />
        <span>
          <strong>Cancellation policy:</strong> Cancel at least 2 hours before start for a{' '}
          <strong>100% credit refund</strong>. Less than 2 hours before start refunds{' '}
          <strong>50% rounded down</strong>. Completed sessions cannot be cancelled.
        </span>
      </div>

      {bookings.length > 0 && (
        <div className="ss-filter-pills" role="tablist" aria-label="Filter sessions by status">
          {(
            [
              { id: 'All', label: `All (${bookings.length})` },
              { id: 'Booked', label: `Booked (${activeCount})` },
              { id: 'Completed', label: `Completed (${completedCount})` },
              { id: 'Cancelled', label: `Cancelled (${cancelledCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              className={`ss-toggle-pill ${statusFilter === tab.id ? 'ss-toggle-pill--active' : ''}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="ss-empty ss-surface-3d">
          <Calendar size={30} aria-hidden="true" />
          <h3>No learner sessions yet</h3>
          <p>Browse the Skill Marketplace to book your first peer mentoring session.</p>
          <button type="button" className="ss-btn ss-btn--primary" onClick={onExploreMarketplace}>
            Browse Skill Marketplace
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="ss-empty ss-surface-3d">
          <Calendar size={28} aria-hidden="true" />
          <h3>No {statusFilter.toLowerCase()} sessions</h3>
          <p>Switch filter above to view your other sessions.</p>
          <button
            type="button"
            className="ss-btn ss-btn--secondary"
            onClick={() => setStatusFilter('All')}
          >
            Show All Sessions
          </button>
        </div>
      ) : (
        <div className="ss-session-list">
          {filteredBookings.map((booking) => {
            const mentor = getMemberById(state, booking.mentorId);
            const offerStats = getOfferRatingStats(state, booking.offerId);
            const msUntilStart = new Date(booking.startTime).getTime() - now.getTime();
            const isFullRefund = msUntilStart >= TWO_HOURS_MS;
            const estimatedRefund = isFullRefund
              ? booking.creditCost
              : Math.floor(booking.creditCost * 0.5);
            const pendingRating = selectedRatingByBooking[booking.id] ?? 5;

            return (
              <article key={booking.id} className="ss-session-card ss-surface-3d">
                <div className="ss-session-card__main">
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

                  <h2 className="ss-session-card__title">{booking.skillTitle}</h2>

                  <div className="ss-session-meta">
                    <div className="ss-stat-item">
                      <User size={14} aria-hidden="true" />
                      <span>Mentor: {mentor?.name ?? 'Unknown'}</span>
                    </div>
                    <div className="ss-stat-item">
                      <Calendar size={14} aria-hidden="true" />
                      <span>{formatDateTime(booking.startTime)}</span>
                    </div>
                    <div className="ss-stat-item">
                      <Clock size={14} aria-hidden="true" />
                      <span>{booking.durationMinutes} min</span>
                    </div>
                    <div className="ss-stat-item">
                      <Coins size={14} aria-hidden="true" />
                      <span>
                        {booking.creditCost} credit{booking.creditCost === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="ss-session-card__actions">
                  {booking.status === 'Booked' && (
                    <div className="ss-cancel-box">
                      <span className="ss-policy-hint">
                        {isFullRefund
                          ? `≥ 2h left: cancelling refunds ${estimatedRefund} cr (100%)`
                          : `< 2h left: cancelling refunds ${estimatedRefund} cr (50% floor)`}
                      </span>
                      <button
                        type="button"
                        className="ss-btn ss-btn--danger-outline"
                        onClick={() => onCancelBooking(booking.id)}
                      >
                        <Ban size={15} aria-hidden="true" />
                        <span>Cancel Booking</span>
                      </button>
                    </div>
                  )}

                  {booking.status === 'Completed' && (
                    <div className="ss-rating-box">
                      {booking.rating !== null ? (
                        <div className="ss-rated-summary">
                          <CheckCircle2 size={16} aria-hidden="true" />
                          <span>
                            You rated <strong>{booking.rating}/5</strong>
                          </span>
                          {offerStats.average !== null && (
                            <span className="ss-rated-avg">
                              · Offer avg: {offerStats.average.toFixed(1)} ({offerStats.count})
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="ss-rate-controls">
                          <span className="ss-slot-label">Rate this completed session:</span>
                          <div className="ss-star-row" role="group" aria-label={`Rate ${booking.skillTitle}`}>
                            {[1, 2, 3, 4, 5].map((starValue) => (
                              <button
                                key={starValue}
                                type="button"
                                className={`ss-star-btn ${
                                  starValue <= pendingRating ? 'ss-star-btn--active' : ''
                                }`}
                                onClick={() =>
                                  setSelectedRatingByBooking((prev) => ({
                                    ...prev,
                                    [booking.id]: starValue,
                                  }))
                                }
                                aria-label={`${starValue} star${starValue === 1 ? '' : 's'}`}
                              >
                                <Star
                                  size={16}
                                  fill={starValue <= pendingRating ? 'currentColor' : 'none'}
                                />
                              </button>
                            ))}
                            <button
                              type="button"
                              className="ss-btn ss-btn--primary ss-btn--sm"
                              onClick={() => onRateBooking(booking.id, pendingRating)}
                            >
                              Submit {pendingRating}/5
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {booking.status === 'Cancelled' && (
                    <div className="ss-cancelled-note">
                      Cancelled {booking.cancelledAt ? formatDateTime(booking.cancelledAt) : ''} · Slot reopened
                    </div>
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
