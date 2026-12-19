import React from 'react';
import { Check, X } from 'lucide-react';
import { PRIORITY_DOT, PRIORITY_STYLE, STATUS_DOT, STATUS_STYLE } from './campus.js';

export const Badge = ({ children, cls = 'bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-200' }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.01em] ${cls}`}>
    {children}
  </span>
);

export const PriorityBadge = ({ p }) => (
  <Badge cls={PRIORITY_STYLE[p] || PRIORITY_STYLE.Low}>
    <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[p] || PRIORITY_DOT.Low}`} />
    {p}
  </Badge>
);

export const StatusBadge = ({ s, verified }) => (
  <Badge cls={STATUS_STYLE[s] || STATUS_STYLE.Submitted}>
    {verified ? (
      <Check size={11} strokeWidth={3} className="text-pine" />
    ) : (
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[s] || STATUS_DOT.Submitted}`} />
    )}
    {s}{verified ? ' · Verified' : ''}
  </Badge>
);

export function Bar({ label, value, max, color = 'bg-brand', showPct = false }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="group">
      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-medium text-stone-600 group-hover:text-ink transition-colors">{label}</span>
        <span className="shrink-0 tabular-nums text-stone-400">
          <b className="font-semibold text-ink">{value}</b>
          {showPct && <span className="ml-1 text-[11px]">({pct}%)</span>}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Modal({ children, onClose, wide, showClose = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className={`pop card relative w-full ${wide ? 'max-w-2xl' : 'max-w-[400px]'} p-6 shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        {showClose && onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-ink"
          >
            <X size={16} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
