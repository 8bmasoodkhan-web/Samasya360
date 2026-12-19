import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RefreshCw,
  Users,
  Wrench,
  Activity,
  Sparkles,
} from 'lucide-react';
import { Bar, PriorityBadge } from '../ui.jsx';
import { CATEGORIES, STATUSES, PRIORITIES, PRIORITY_BORDER, ago } from '../campus.js';
import { maintenanceSignals } from '../insights.js';
import Heat from './Heat.jsx';

export default function Dashboard({ items, all, open, go, admin, onReset }) {
  const count = s => items.filter(c => c.status === s).length;
  const total = items.length;
  const pending = count('Submitted') + count('Assigned');
  const inProgress = count('In Progress');
  const resolved = count('Resolved');
  const verified = items.filter(c => c.verified).length;
  const students = items.reduce((n, c) => n + c.affected, 0);
  const resRate = total ? Math.round((resolved / total) * 100) : 0;
  const dupCount = all.length - items.length;

  const urgent = items
    .filter(c => c.status !== 'Resolved')
    .sort((a, b) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority) || b.affected - a.affected)
    .slice(0, 5);

  const signals = maintenanceSignals(all).slice(0, 3);
  const maxCat = Math.max(1, ...CATEGORIES.map(c => items.filter(i => i.category === c).length));

  const ringR = 40;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (ringC * resRate) / 100;

  const kpis = [
    {
      label: 'Total Issues',
      v: total,
      sub: `${students} people affected`,
      icon: Layers,
      iconCls: 'bg-ink/5 text-ink',
      accent: 'bg-ink',
    },
    {
      label: 'Awaiting Action',
      v: pending,
      sub: `${count('Submitted')} new · ${count('Assigned')} assigned`,
      icon: Clock,
      iconCls: 'bg-brand/10 text-brand',
      accent: 'bg-brand',
    },
    {
      label: 'In Progress',
      v: inProgress,
      sub: inProgress ? 'Active with campus teams' : 'No active work orders',
      icon: Wrench,
      iconCls: 'bg-amber-50 text-amber-700',
      accent: 'bg-amber-500',
    },
    {
      label: 'Resolved',
      v: resolved,
      sub: `${verified} confirmed by reporters`,
      icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-pine',
      accent: 'bg-pine',
    },
  ];

  const statusBarColors = {
    Submitted: 'bg-stone-400',
    Assigned: 'bg-slate-600',
    'In Progress': 'bg-amber-500',
    Resolved: 'bg-pine',
  };

  return (
    <div className="space-y-6">
      {/* Editorial Hero */}
      <section className="card blueprint-bg relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand/[0.045] blur-2xl"
        />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/[0.06] px-3 py-1 text-[11px] font-bold tracking-wide text-brand">
              <span>देखो &bull; समझो &bull; सुधारो</span>
            </div>
            <h1 className="mt-3.5 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[34px] sm:leading-[1.12]">
              Every campus problem,
              <br className="hidden sm:block" /> tracked to <span className="text-brand">resolution.</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-600">
              Report an issue from any classroom or corridor in under a minute. Duplicate reports are merged automatically, prioritized by impact, routed to the right team, and verified by you.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button className="btn btn-primary !px-5 !py-2.5" onClick={() => go('report')}>
                <Plus size={16} strokeWidth={2.5} /> Report an issue
              </button>
              <button className="btn btn-ghost !px-5 !py-2.5" onClick={() => go('list')}>
                Browse complaints <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* 360° Resolution Rate Gauge */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-line bg-white/95 p-5 shadow-card md:flex-col md:items-center md:gap-3 md:px-7 md:py-5 md:text-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={ringR} fill="none" stroke="#EAE6DE" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r={ringR}
                  fill="none"
                  stroke="#0F6B5D"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold tracking-tight text-ink tabular-nums">
                  {resRate}<span className="text-sm font-bold text-stone-400">%</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Fixed</span>
              </div>
            </div>
            <div className="space-y-0.5 text-left md:text-center">
              <div className="text-xs font-bold text-ink">Campus Resolution Rate</div>
              <div className="text-[11px] text-stone-500">
                {resolved} of {total} issues closed
              </div>
              {dupCount > 0 && (
                <div className="pt-1 text-[11px] font-semibold text-pine">
                  {dupCount} duplicate{dupCount > 1 ? 's' : ''} merged
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architectural KPI Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map(k => (
          <div key={k.label} className="card relative overflow-hidden p-4 sm:p-5">
            <span className={`absolute inset-x-0 top-0 h-[3px] ${k.accent} opacity-85`} />
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.05em] text-stone-500">
                {k.label}
              </span>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${k.iconCls}`}>
                <k.icon size={16} strokeWidth={2.1} />
              </span>
            </div>
            <div className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink tabular-nums sm:text-[34px]">
              {k.v}
            </div>
            <p className="mt-1 truncate text-xs text-stone-500">{k.sub}</p>
          </div>
        ))}
      </section>

      {/* Middle 3-col: Pipeline, Category, Triage Queue */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Pipeline Status</h3>
            <span className="text-[11px] font-semibold text-stone-400 tabular-nums">{total} total</span>
          </div>
          <div className="space-y-3.5">
            {STATUSES.map(s => (
              <Bar
                key={s}
                label={s}
                value={count(s)}
                max={total}
                color={statusBarColors[s]}
                showPct
              />
            ))}
          </div>
          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between rounded-xl border border-line/80 bg-stone-50/80 px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-stone-600">
                <Users size={13} className="text-stone-400" /> Community impact
              </span>
              <b className="font-bold text-ink tabular-nums">{students} affected</b>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">By Category</h3>
            <span className="text-[11px] font-semibold text-stone-400">{CATEGORIES.length} teams</span>
          </div>
          <div className="space-y-3">
            {CATEGORIES.map(c => (
              <Bar
                key={c}
                label={c}
                value={items.filter(i => i.category === c).length}
                max={maxCat}
                color="bg-brand"
              />
            ))}
          </div>
        </div>

        <div className="card flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <AlertTriangle size={15} className="text-brand" /> Needs Attention
            </h3>
            <button
              onClick={() => go('list')}
              className="flex items-center gap-0.5 text-[11px] font-bold text-brand hover:underline"
            >
              View all <ArrowUpRight size={12} />
            </button>
          </div>
          {urgent.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line py-8 text-center">
              <CheckCircle2 size={24} className="text-pine" />
              <p className="mt-2 text-sm font-semibold text-ink">All clear</p>
              <p className="text-xs text-stone-500">No urgent open complaints right now.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {urgent.map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => open(c.id)}
                    className={`group w-full rounded-xl border border-line border-l-[3px] ${PRIORITY_BORDER[c.priority]} bg-white p-2.5 text-left transition-all hover:border-stone-300 hover:bg-stone-50/70`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <b className="truncate text-[13px] font-semibold text-ink group-hover:text-brand transition-colors">
                        {c.title}
                      </b>
                      <PriorityBadge p={c.priority} />
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-stone-500">
                      <span className="truncate">{c.location}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-stone-600">
                        {c.affected} affected
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Heatmap Preview */}
      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ink">Campus Problem Heatmap</h3>
            <p className="text-xs text-stone-500">Click any numbered pin to inspect reports at that location.</p>
          </div>
          <button
            className="btn btn-ghost !rounded-lg !px-3 !py-1.5 !text-xs"
            onClick={() => go('insights')}
          >
            Open full map <ArrowRight size={13} />
          </button>
        </div>
        <Heat all={all} open={open} compact />
      </section>

      {/* Bottom 2-col: Preventive Maintenance & Activity Timeline */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Sparkles size={15} className="text-brand" /> Preventive Maintenance Signals
            </h3>
            <button
              className="text-[11px] font-bold text-brand hover:underline"
              onClick={() => go('insights')}
            >
              See insights →
            </button>
          </div>
          {signals.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-5 text-center text-xs text-stone-500">
              No repeating problem clusters detected yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {signals.map((s, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-orange-200/70 bg-orange-50/55 p-3.5 text-sm"
                >
                  <div className="font-bold text-ink">{s.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">{s.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Activity size={15} className="text-pine" /> Recent Activity
            </h3>
            <span className="text-[11px] font-medium text-stone-400">Latest updates</span>
          </div>
          <ol className="relative space-y-3 border-l border-line pl-4">
            {all
              .flatMap(c => c.log.map(l => ({ ...l, id: c.id, title: c.title })))
              .sort((a, b) => b.at - a.at)
              .slice(0, 6)
              .map((l, i) => (
                <li key={i} className="relative text-xs">
                  <span
                    className={`absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white ${
                      i === 0 ? 'bg-brand' : 'bg-stone-300'
                    }`}
                  />
                  <button
                    onClick={() => open(l.id)}
                    className="group w-full text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-stone-700">
                        <b className="font-semibold text-ink group-hover:text-brand transition-colors">{l.by}</b>{' '}
                        <span className="text-stone-500">{l.text}</span>
                      </span>
                      <span className="shrink-0 text-[10px] text-stone-400 tabular-nums">{ago(l.at)}</span>
                    </div>
                    <div className="mono-id mt-0.5 text-stone-400">{l.id}</div>
                  </button>
                </li>
              ))}
          </ol>
        </div>
      </section>

      {admin && (
        <div className="flex justify-end">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-400 transition hover:bg-red-50 hover:text-red-600"
          >
            <RefreshCw size={12} /> Reset demo data (admin)
          </button>
        </div>
      )}
    </div>
  );
}
