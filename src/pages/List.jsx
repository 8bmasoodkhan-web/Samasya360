import React, { useState } from 'react';
import {
  MapPin,
  ThumbsUp,
  Users,
  Image as Img,
  Search,
  RotateCcw,
  Plus,
  Inbox,
  Check,
} from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../ui.jsx';
import { CATEGORIES, STATUSES, PRIORITIES, PRIORITY_BORDER, ago } from '../campus.js';

export default function List({ items, open, onMeToo, go }) {
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [cat, setCat] = useState('');
  const [pr, setPr] = useState('');
  const [mine, setMine] = useState(false);

  const hasFilters = !!(q || st || cat || pr || mine);
  const clearFilters = () => {
    setQ('');
    setSt('');
    setCat('');
    setPr('');
    setMine(false);
  };

  const rows = items.filter(
    c =>
      (!st || c.status === st) &&
      (!cat || c.category === cat) &&
      (!pr || c.priority === pr) &&
      (!mine || c.mine) &&
      (!q || (c.id + c.title + c.location + c.description).toLowerCase().includes(q.toLowerCase()))
  );

  const sel = (v, set, opts, ph) => (
    <select className="input !py-2 text-xs font-medium" value={v} onChange={e => set(e.target.value)}>
      <option value="">{ph}</option>
      {opts.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-ink">Complaints</h1>
          <p className="mt-0.5 text-sm text-stone-500">
            Track campus issues, filter by team or priority, and upvote problems affecting you.
          </p>
        </div>
        {go && (
          <button className="btn btn-primary !text-xs" onClick={() => go('report')}>
            <Plus size={14} strokeWidth={2.5} /> Report issue
          </button>
        )}
      </div>

      {/* Filter toolbar */}
      <div className="card p-3.5">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              className="input !pl-9 !py-2 text-sm"
              placeholder="Search ID, problem, or location…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">{sel(st, setSt, STATUSES, 'All statuses')}</div>
          <div className="lg:col-span-3">{sel(cat, setCat, CATEGORIES, 'All categories')}</div>
          <div className="lg:col-span-3">{sel(pr, setPr, PRIORITIES, 'All priorities')}</div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMine(v => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                mine
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-stone-600 hover:border-stone-300 hover:text-ink'
              }`}
            >
              {mine && <Check size={12} strokeWidth={3} />}
              Only my reports
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-ink"
              >
                <RotateCcw size={12} /> Clear filters
              </button>
            )}
          </div>
          <span className="text-xs font-medium text-stone-500 tabular-nums">
            Showing <b className="font-bold text-ink">{rows.length}</b> of {items.length} issues
          </span>
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid gap-3.5 md:grid-cols-2">
        {rows.map(c => (
          <article
            key={c.id}
            onClick={() => open(c.id)}
            className={`card-interactive pop group cursor-pointer border-l-[3px] ${PRIORITY_BORDER[c.priority]} p-4`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="mono-id rounded bg-stone-100 px-1.5 py-0.5 text-stone-600">{c.id}</span>
                  <span className="text-[11px] text-stone-400">{ago(c.createdAt)}</span>
                  {c.mine && (
                    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-bold text-brand">
                      Yours
                    </span>
                  )}
                </div>
                <h3 className="mt-2 truncate text-[15px] font-bold text-ink transition-colors group-hover:text-brand">
                  {c.title}
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                  <MapPin size={12} className="shrink-0 text-stone-400" />
                  <span className="truncate">{c.location}</span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <StatusBadge s={c.status} verified={c.verified} />
                <PriorityBadge p={c.priority} />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/70 pt-3">
              <div className="flex min-w-0 items-center gap-2.5 text-xs text-stone-500">
                <span className="truncate rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
                  {c.category}
                </span>
                <span className="flex shrink-0 items-center gap-1 font-medium tabular-nums">
                  <Users size={12} className="text-stone-400" />
                  {c.affected}
                </span>
                {c.photo && (
                  <span className="flex shrink-0 items-center gap-1 text-stone-400" title="Photo attached">
                    <Img size={13} />
                  </span>
                )}
              </div>

              <button
                disabled={c.mine || c.iVoted || c.status === 'Resolved'}
                onClick={e => {
                  e.stopPropagation();
                  onMeToo(c);
                }}
                className={`btn !rounded-lg !px-2.5 !py-1 !text-xs ${
                  c.iVoted ? 'btn-dark' : 'btn-ghost'
                }`}
                title={
                  c.mine
                    ? 'You reported this issue'
                    : c.status === 'Resolved'
                    ? 'Issue already resolved'
                    : c.iVoted
                    ? 'You marked Me too'
                    : 'Upvote if this affects you too'
                }
              >
                <ThumbsUp size={12} />
                <span>{c.iVoted ? 'Affected' : 'Me too'}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                    c.iVoted ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {c.meTooCount}
                </span>
              </button>
            </div>
          </article>
        ))}

        {rows.length === 0 && (
          <div className="card col-span-full flex flex-col items-center justify-center py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
              <Inbox size={22} />
            </span>
            <p className="mt-3 text-sm font-bold text-ink">No matching complaints</p>
            <p className="mt-1 text-xs text-stone-500">
              Try adjusting your search or clearing the active filters.
            </p>
            {hasFilters && (
              <button onClick={clearFilters} className="btn btn-ghost mt-4 !text-xs">
                <RotateCcw size={13} /> Reset filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
