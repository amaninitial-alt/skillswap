import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Coins, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import { getMemberBalance, getMemberById, getMemberLedger } from '../engine/skillswap';
import { LedgerTransactionType, SkillSwapState } from '../engine/types';
import { formatDateTime } from '../utils/format';

interface WalletViewProps {
  state: SkillSwapState;
}

const TX_LABELS: Record<LedgerTransactionType, string> = {
  booking: 'Booking',
  refund: 'Refund',
  earning: 'Earning',
};

export const WalletView: React.FC<WalletViewProps> = ({ state }) => {
  const [txFilter, setTxFilter] = useState<'all' | LedgerTransactionType>('all');
  const member = getMemberById(state, state.selectedMemberId);
  const balance = getMemberBalance(state, state.selectedMemberId);
  const ledger = getMemberLedger(state, state.selectedMemberId);

  const filteredLedger =
    txFilter === 'all' ? ledger : ledger.filter((entry) => entry.type === txFilter);

  const totalEarned = ledger
    .filter((e) => e.type === 'earning')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalRefunded = ledger
    .filter((e) => e.type === 'refund')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpent = ledger
    .filter((e) => e.type === 'booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const startingCredits = member?.startingCredits ?? 10;

  return (
    <div className="ss-page">
      <section className="ss-wallet-hero ss-surface-3d" aria-label="Credit wallet summary">
        <div className="ss-wallet-vault">
          <div className="ss-wallet-vault__header">
            <span className="ss-eyebrow-sm">Time Credit Balance</span>
            <span className="ss-pill ss-pill--charcoal">{member?.name}</span>
          </div>

          <div className="ss-wallet-vault__balance">
            <div className="ss-coin-3d ss-coin-3d--lg" aria-hidden="true">
              <Coins size={24} />
            </div>
            <div>
              <div className="ss-wallet-amount">{balance}</div>
              <div className="ss-wallet-unit">Time Credits Available</div>
            </div>
          </div>

          <div className="ss-ledger-proof">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              Ledger verified: {startingCredits} starting + {totalEarned} earned + {totalRefunded}{' '}
              refunded − {totalSpent} booked = <strong>{balance} credits</strong>
            </span>
          </div>
        </div>

        <div className="ss-wallet-stats">
          <div className="ss-wallet-stat-card">
            <span className="ss-wallet-stat-card__label">Starting Grant</span>
            <strong className="ss-wallet-stat-card__val">{startingCredits} cr</strong>
          </div>
          <div className="ss-wallet-stat-card">
            <span className="ss-wallet-stat-card__label">Teaching Earned</span>
            <strong className="ss-wallet-stat-card__val ss-text-open">+{totalEarned} cr</strong>
          </div>
          <div className="ss-wallet-stat-card">
            <span className="ss-wallet-stat-card__label">Cancelled Refunds</span>
            <strong className="ss-wallet-stat-card__val">+{totalRefunded} cr</strong>
          </div>
          <div className="ss-wallet-stat-card">
            <span className="ss-wallet-stat-card__label">Sessions Booked</span>
            <strong className="ss-wallet-stat-card__val ss-text-danger">−{totalSpent} cr</strong>
          </div>
        </div>
      </section>

      <section className="ss-ledger-section ss-surface-3d" aria-label="Transaction ledger">
        <div className="ss-ledger-section__header">
          <div>
            <h2 className="ss-card-heading">Complete Transaction Ledger</h2>
            <p className="ss-page-subtitle">
              Every credit debit, cancellation refund, and completed teaching earning is recorded here.
            </p>
          </div>
          <div className="ss-ledger-controls">
            <div className="ss-filter-pills" role="tablist" aria-label="Filter transactions by type">
              {(
                [
                  { id: 'all', label: `All (${ledger.length})` },
                  { id: 'booking', label: 'Bookings' },
                  { id: 'earning', label: 'Earnings' },
                  { id: 'refund', label: 'Refunds' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={txFilter === tab.id}
                  className={`ss-toggle-pill ${txFilter === tab.id ? 'ss-toggle-pill--active' : ''}`}
                  onClick={() => setTxFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredLedger.length === 0 ? (
          <div className="ss-empty ss-empty--compact">
            <Wallet size={26} aria-hidden="true" />
            <h3>{ledger.length === 0 ? 'No transactions yet' : 'No matching transactions'}</h3>
            <p>
              {ledger.length === 0
                ? `${member?.name} still holds their initial ${startingCredits} starting credits. Book a session or complete a mentored session to record entries here.`
                : 'Try selecting All transactions to view the complete ledger.'}
            </p>
          </div>
        ) : (
          <div className="ss-table-wrap">
            <table className="ss-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Related Session</th>
                  <th>Details</th>
                  <th className="ss-text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredLedger.map((entry) => {
                  const isPositive = entry.amount > 0;
                  const isZero = entry.amount === 0;
                  return (
                    <tr key={entry.id}>
                      <td className="ss-mono-sm">{formatDateTime(entry.createdAt)}</td>
                      <td>
                        <span className={`ss-tx-badge ss-tx-badge--${entry.type}`}>
                          {entry.type === 'booking' && <ArrowUpRight size={13} aria-hidden="true" />}
                          {entry.type === 'refund' && <RefreshCw size={13} aria-hidden="true" />}
                          {entry.type === 'earning' && <ArrowDownLeft size={13} aria-hidden="true" />}
                          <span>{TX_LABELS[entry.type]}</span>
                        </span>
                      </td>
                      <td>
                        <div className="ss-ledger-session">
                          <span className="ss-booking-id">{entry.bookingId}</span>
                          <span>{entry.sessionTitle}</span>
                        </div>
                      </td>
                      <td className="ss-text-muted">{entry.note}</td>
                      <td
                        className={`ss-text-right ss-mono-amount ${
                          isPositive ? 'ss-text-open' : isZero ? 'ss-text-muted' : 'ss-text-danger'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
