import React, { useMemo, useState } from 'react';
import { Flame, ArrowLeft, MapPin } from 'lucide-react';
import { BLOCKS, roomPos, PRIORITIES } from '../campus.js';
import { PriorityBadge, StatusBadge } from '../ui.jsx';

// calm pine -> warm amber -> terracotta -> crimson
const STOPS = [
  [15, 107, 93],
  [217, 155, 28],
  [217, 78, 40],
  [185, 28, 28],
];
function heatColor(t) {
  const x = Math.min(1, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(x));
  const f = x - i;
  return STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f)).join(',');
}

// Heat score of one location: serious + open + many affected = hotter
function scoreOf(list, openOnly) {
  return list.reduce((s, c) => {
    const isOpen = c.status !== 'Resolved';
    if (openOnly && !isOpen) return s;
    return s + (PRIORITIES.indexOf(c.priority) + 1) * (isOpen ? 1 : 0.35) * (c.duplicateOf ? 0.6 : 1 + 0.25 * Math.min(c.meTooCount, 6));
  }, 0);
}

export default function Heat({ all, open, compact }) {
  const [openOnly, setOpenOnly] = useState(false);
  const [sel, setSel] = useState(null);

  const spots = useMemo(() => {
    const by = {};
    for (const c of all) (by[c.location] ||= []).push(c);
    return Object.entries(by)
      .map(([loc, list]) => {
        const pos = roomPos(loc);
        return { loc, list, pos, score: scoreOf(list, openOnly), open: list.filter(c => c.status !== 'Resolved').length };
      })
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [all, openOnly]);

  const max = Math.max(1, ...spots.map(s => s.score));
  const mapped = spots.filter(s => s.pos);
  const unmapped = spots.filter(s => !s.pos);
  const chosen = spots.find(s => s.loc === sel);

  const handlePinClick = loc => {
    if (compact) {
      const target = spots.find(s => s.loc === loc);
      if (target?.list?.[0]) open(target.list[0].duplicateOf || target.list[0].id);
      return;
    }
    setSel(loc === sel ? null : loc);
  };

  const map = (
    <div>
      <div className="overflow-hidden rounded-xl border border-line bg-[#F1F2EC]">
        <svg viewBox="0 0 100 62" className="block w-full">
          <defs>
            <pattern id="campus-grid" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(20,26,36,0.045)" strokeWidth="0.18" />
            </pattern>
            <filter id="soft-heat" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.35" />
            </filter>
            {mapped.map((s, i) => {
              const c = heatColor(s.score / max);
              return (
                <radialGradient key={i} id={`h-${compact ? 'c' : 'f'}-${i}`}>
                  <stop offset="0%" stopColor={`rgb(${c})`} stopOpacity="0.88" />
                  <stop offset="52%" stopColor={`rgb(${c})`} stopOpacity="0.48" />
                  <stop offset="100%" stopColor={`rgb(${c})`} stopOpacity="0" />
                </radialGradient>
              );
            })}
          </defs>

          {/* Subtle architectural ground grid */}
          <rect width="100" height="62" fill="url(#campus-grid)" />

          {/* Main campus walkways */}
          <rect x="0" y="30" width="100" height="3.6" fill="#E3E1D8" />
          <line x1="0" y1="31.8" x2="100" y2="31.8" stroke="#FFFFFF" strokeWidth="0.25" strokeDasharray="1.6 1.6" />
          <rect x="38.2" y="0" width="3.6" height="62" fill="#E3E1D8" />
          <line x1="40" y1="0" x2="40" y2="62" stroke="#FFFFFF" strokeWidth="0.25" strokeDasharray="1.6 1.6" />
          <rect x="67.8" y="0" width="2.4" height="62" fill="#E6E4DC" />

          {/* Buildings */}
          {BLOCKS.map(b => (
            <g key={b.name}>
              <rect x={b.x + 0.5} y={b.y + 0.7} width={b.w} height={b.h} rx="1.8" fill="rgba(20,26,36,0.06)" />
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="1.8" fill="#FFFFFF" stroke="#D1CCC2" strokeWidth="0.38" />
              <rect x={b.x} y={b.y} width={b.w} height="1.1" rx="0.5" fill="#ECE9E2" />
              <text
                x={b.x + b.w / 2}
                y={b.y + b.h - 1.8}
                fontSize="2.15"
                textAnchor="middle"
                fill="#57534E"
                fontWeight="700"
                letterSpacing="0.06"
              >
                {b.name.toUpperCase()}
              </text>
            </g>
          ))}

          {/* Heat halos */}
          <g filter="url(#soft-heat)" style={{ mixBlendMode: 'multiply' }}>
            {mapped.map((s, i) => (
              <circle
                key={s.loc}
                cx={s.pos.x}
                cy={s.pos.y}
                r={5.2 + 6.8 * Math.sqrt(s.score / max)}
                fill={`url(#h-${compact ? 'c' : 'f'}-${i})`}
              />
            ))}
          </g>

          {/* Interactive markers */}
          {mapped.map(s => {
            const isSel = sel === s.loc;
            const c = heatColor(s.score / max);
            return (
              <g
                key={s.loc}
                onClick={() => handlePinClick(s.loc)}
                className="cursor-pointer"
              >
                {isSel && (
                  <circle cx={s.pos.x} cy={s.pos.y} r="3.4" fill="none" stroke="#141A24" strokeWidth="0.45" strokeDasharray="1 0.8" />
                )}
                <circle
                  cx={s.pos.x}
                  cy={s.pos.y}
                  r={isSel ? '2.35' : '2.05'}
                  fill="#FFFFFF"
                  stroke={isSel ? '#141A24' : `rgb(${c})`}
                  strokeWidth={isSel ? '0.65' : '0.45'}
                />
                <text
                  x={s.pos.x}
                  y={s.pos.y + 0.72}
                  fontSize="2.1"
                  textAnchor="middle"
                  fontWeight="800"
                  fill="#141A24"
                >
                  {s.list.length}
                </text>
                <title>
                  {s.loc}: {s.list.length} report(s), {s.open} open
                </title>
                {s.score / max > 0.52 && !compact && (
                  <text
                    x={s.pos.x}
                    y={s.pos.y - 3.2}
                    fontSize="2.0"
                    textAnchor="middle"
                    fill="#141A24"
                    fontWeight="700"
                    stroke="#FFFFFF"
                    strokeWidth="0.6"
                    paintOrder="stroke"
                  >
                    {s.pos.room}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-stone-600">Low</span>
          <div
            className="h-2 w-32 rounded-full sm:w-40"
            style={{ background: `linear-gradient(90deg, rgb(${STOPS.map(s => s.join(',')).join('), rgb(')}))` }}
          />
          <span className="font-semibold text-stone-600">Critical</span>
        </div>
        <span className="text-stone-400">Score = severity × open status × affected count</span>
      </div>
    </div>
  );

  if (compact) return map;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="card p-5 lg:col-span-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Flame size={16} className="text-brand" /> Campus Hotspot Map
          </h3>
          <div className="inline-flex rounded-lg border border-line bg-stone-50 p-0.5 text-xs font-semibold">
            {[
              [false, 'All reports'],
              [true, 'Open only'],
            ].map(([v, l]) => (
              <button
                key={l}
                onClick={() => setOpenOnly(v)}
                className={`rounded-md px-3 py-1 transition-all ${
                  openOnly === v
                    ? 'bg-white text-ink shadow-sm ring-1 ring-line/80'
                    : 'text-stone-500 hover:text-ink'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        {map}
      </div>

      <div className="card flex flex-col p-5 lg:col-span-2">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-bold text-ink">
            {chosen ? chosen.loc : 'Hottest Locations'}
          </h3>
          {chosen && (
            <button
              className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand hover:underline"
              onClick={() => setSel(null)}
            >
              <ArrowLeft size={12} /> All spots
            </button>
          )}
        </div>

        {!chosen ? (
          <ol className="space-y-2">
            {spots.slice(0, 8).map((s, i) => {
              const ratio = Math.round((s.score / max) * 100);
              const color = `rgb(${heatColor(s.score / max)})`;
              return (
                <li key={s.loc}>
                  <button
                    onClick={() => setSel(s.loc)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white p-2.5 text-left transition hover:border-stone-300 hover:bg-stone-50/70"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white tabular-nums"
                      style={{ background: color }}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <b className="truncate text-[13px] font-semibold text-ink group-hover:text-brand transition-colors">
                          {s.loc}
                        </b>
                        <span className="shrink-0 text-[11px] font-semibold text-stone-500 tabular-nums">
                          {s.open} open
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${ratio}%`, background: color }}
                        />
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
            {spots.length === 0 && (
              <div className="rounded-xl border border-dashed border-line py-10 text-center text-xs text-stone-500">
                <MapPin size={20} className="mx-auto mb-1.5 text-stone-300" />
                No reports match this view yet.
              </div>
            )}
          </ol>
        ) : (
          <ul className="space-y-2">
            {chosen.list.map(c => (
              <li key={c.id}>
                <button
                  onClick={() => open(c.duplicateOf || c.id)}
                  className="w-full rounded-xl border border-line bg-white p-3 text-left transition hover:border-stone-300 hover:bg-stone-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <b className="truncate text-[13px] font-semibold text-ink">{c.title}</b>
                    <PriorityBadge p={c.priority} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-stone-500">
                    <span>{c.category}</span>
                    <StatusBadge s={c.status} verified={c.verified} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}

        {unmapped.length > 0 && !chosen && (
          <p className="mt-auto pt-3 text-[11px] text-stone-400">
            {unmapped.length} custom location(s) aren’t plotted on the diagram but remain tracked in Complaints.
          </p>
        )}
      </div>
    </div>
  );
}
