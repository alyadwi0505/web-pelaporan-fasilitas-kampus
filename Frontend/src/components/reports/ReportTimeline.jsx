import React from 'react';
import { Check, Clock, Eye, Wrench, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { key: 'Diajukan', label: 'Diajukan', icon: Clock },
  { key: 'Diverifikasi', label: 'Diverifikasi', icon: Eye },
  { key: 'Diproses', label: 'Diproses', icon: Wrench },
  { key: 'Selesai', label: 'Selesai', icon: CheckCircle2 },
];

export function ReportTimeline({ currentStatus }) {
  const currentIndex = STEPS.findIndex(
    (step) => step.key.toLowerCase() === (currentStatus || 'Diajukan').toLowerCase()
  );

  return (
    <div className="timeline-track">
      {STEPS.map((step, idx) => {
        const isCompleted = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const Icon = step.icon;

        return (
          <div
            key={step.key}
            className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
          >
            <div className="timeline-node">
              {isCompleted ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
            </div>
            <span className="timeline-label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}
