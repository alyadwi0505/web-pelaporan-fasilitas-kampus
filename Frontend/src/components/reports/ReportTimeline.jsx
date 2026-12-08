import React from 'react';
import { Check, Clock, Eye, Wrench, CheckCircle2 } from 'lucide-react';
import { REPORT_STATUSES } from '../../services/reportLabels';

const STEPS = [
  { key: 'Diajukan', icon: Clock },
  { key: 'Diverifikasi', icon: Eye },
  { key: 'Diproses', icon: Wrench },
  { key: 'Selesai', icon: CheckCircle2 },
];

export function ReportTimeline({ currentStatus }) {
  const currentIndex = STEPS.findIndex(
    (step) => step.key.toLowerCase() === (currentStatus || 'Diajukan').toLowerCase()
  );

  return (
    <div className="timeline-track" role="list" aria-label="Tahapan penanganan laporan">
      {STEPS.map((step, idx) => {
        const isCompleted = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const Icon = step.icon;

        return (
          <div
            key={step.key}
            role="listitem"
            aria-current={isCurrent ? 'step' : undefined}
            className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
          >
            <div className="timeline-node" aria-hidden="true">
              {isCompleted ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
            </div>
            <span className="timeline-label">{REPORT_STATUSES[step.key].label}</span>
          </div>
        );
      })}
    </div>
  );
}
