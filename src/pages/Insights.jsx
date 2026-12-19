import React from 'react';
import { TrendingUp, Layers, ArrowUpRight, Users } from 'lucide-react';
import { maintenanceSignals } from '../insights.js';
import Heat from './Heat.jsx';

export default function Insights({ all, items, open }) {
  const signals = maintenanceSignals(all);
  const groups = items.filter(c => c.duplicateReports.length > 0);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-ink">Heatmap &amp; Insights</h1>
        <p className="mt-0.5 text-sm text-stone-500">
          Spot recurring campus bottlenecks, merged duplicate clusters, and preventive maintenance signals.
        </p>
      </div>

      <Heat all={all} open={open} />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <TrendingUp size={16} className="text-brand" /> Predictive Maintenance
            </h3>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-500">
              Rule-based
            </span>
          </div>
          {signals.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-stone-500">
              No recurring problem patterns detected yet. Repeat issues at the same place will surface here automatically.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {signals.map((s, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-orange-200/75 bg-orange-50/55 p-3.5 text-sm"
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
              <Layers size={16} className="text-pine" /> Merged Duplicate Clusters
            </h3>
            <span className="text-[11px] font-semibold text-stone-400 tabular-nums">
              {groups.length} group{groups.length === 1 ? '' : 's'}
            </span>
          </div>
          {groups.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-stone-500">
              No grouped duplicate reports yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {groups.map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => open(c.id)}
                    className="group w-full rounded-xl border border-line bg-white p-3.5 text-left transition hover:border-stone-300 hover:bg-stone-50/70"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <b className="text-sm font-bold text-ink transition-colors group-hover:text-brand">
                        {c.title}
                      </b>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand tabular-nums">
                        <Users size={11} /> {c.affected}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-stone-500">
                      <span className="truncate">
                        {c.location} · {c.duplicateReports.length + 1} reports merged into{' '}
                        <span className="mono-id text-stone-600">{c.id}</span>
                      </span>
                      <ArrowUpRight size={13} className="shrink-0 text-stone-300 group-hover:text-brand" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
