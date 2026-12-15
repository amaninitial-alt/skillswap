import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass } from 'lucide-react';

interface DemoGuideBarProps {
  onQuickSwitch: (memberId: string) => void;
  selectedMemberId: string;
}

const SCENARIOS = [
  {
    memberId: 'maya',
    label: 'Maya Lin (10 cr)',
    summary: 'Book a 3-cr offer (10 → 7), block own offer, or mark BK-1001 Completed on Mentor Desk.',
  },
  {
    memberId: 'liam',
    label: 'Liam Vance (4 cr)',
    summary: 'Block 5-cr offers (4 < 5), test <2h 50% refund on BK-1002, or rate Completed BK-1009.',
  },
  {
    memberId: 'priya',
    label: 'Priya Nair (5 cr · 3/3 active)',
    summary: 'Triggers 3-active-booking limit on 4th booking; cancel ≥2h session for 100% refund.',
  },
  {
    memberId: 'sofia',
    label: 'Sofia Reyes (4 cr · Tomorrow 14:00)',
    summary: 'Triggers time-overlap block on "Python Data Storytelling" (Tomorrow 14:30).',
  },
];

export const DemoGuideBar: React.FC<DemoGuideBarProps> = ({
  onQuickSwitch,
  selectedMemberId,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="ss-demo-guide">
      <button
        type="button"
        className="ss-demo-guide__toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="ss-demo-guide__title">
          <Compass size={15} aria-hidden="true" />
          <span>Demo Scenarios Guide</span>
          <span className="ss-demo-guide__hint">Switch members to test every validation rule</span>
        </span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div className="ss-demo-guide__grid">
          {SCENARIOS.map((item) => {
            const active = item.memberId === selectedMemberId;
            return (
              <button
                key={item.memberId}
                type="button"
                className={`ss-demo-card ${active ? 'ss-demo-card--active' : ''}`}
                onClick={() => onQuickSwitch(item.memberId)}
              >
                <div className="ss-demo-card__head">
                  <strong>{item.label}</strong>
                  {active && <span className="ss-pill ss-pill--own">Active</span>}
                </div>
                <p>{item.summary}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
