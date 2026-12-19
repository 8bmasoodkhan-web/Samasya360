import React, { useState } from 'react';
import {
  X,
  MapPin,
  Users,
  ShieldCheck,
  Camera,
  Send,
  CheckCircle2,
  XCircle,
  Sparkles,
  Check,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { api, shrinkImage } from '../api.js';
import { PriorityBadge, StatusBadge } from '../ui.jsx';
import { STATUSES, PRIORITIES, ago } from '../campus.js';

export default function Drawer({ c, admin, user, info, close, refresh, toast }) {
  const [form, setForm] = useState({
    status: c.status,
    department: c.department,
    technician: c.technician || '',
    priority: c.priority,
    resolutionNote: c.resolutionNote || '',
  });
  const [proof, setProof] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const run = async fn => {
    setBusy(true);
    try {
      await fn();
      await refresh();
    } catch (e) {
      toast(e.message, true);
    }
    setBusy(false);
  };
  const step = STATUSES.indexOf(c.status);
  const depts = [...new Set([...(info?.departments ? Object.values(info.departments) : []), c.department].filter(Boolean))];

  const save = () =>
    run(async () => {
      await api.update(c.id, { ...form, proofPhoto: proof || undefined });
      setProof('');
      toast('Changes saved');
    });
  const sendComment = () =>
    comment.trim() &&
    run(async () => {
      await api.comment(c.id, { text: comment, name: user.name });
      setComment('');
    });
  const verify = fixed =>
    run(async () => {
      await api.verify(c.id, { reporterId: user.id, fixed });
      toast(fixed ? 'Thanks for confirming!' : 'Reopened — the team has been notified.');
    });

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      onClick={close}
    >
      <aside
        className="slide-in flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-drawer"
        onClick={e => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="border-b border-line bg-white px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="mono-id rounded bg-stone-100 px-1.5 py-0.5 text-stone-600">{c.id}</span>
                <span className="text-[11px] text-stone-400">{ago(c.createdAt)}</span>
              </div>
              <h2 className="mt-1.5 text-lg font-extrabold leading-snug tracking-tight text-ink">
                {c.title}
              </h2>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                <MapPin size={12} className="shrink-0 text-stone-400" />
                <span className="truncate">{c.location}</span>
              </div>
            </div>
            <button
              onClick={close}
              aria-label="Close panel"
              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <StatusBadge s={c.status} verified={c.verified} />
            <PriorityBadge p={c.priority} />
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
              {c.category}
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Connected Progress Stepper */}
          <div className="rounded-xl border border-line bg-stone-50/70 px-3 py-3.5">
            <div className="relative flex items-start justify-between">
              <div className="absolute left-[12.5%] right-[12.5%] top-3 h-[2px] bg-stone-200" aria-hidden="true" />
              <div
                className="absolute left-[12.5%] top-3 h-[2px] bg-brand transition-all duration-500"
                style={{ width: `${(step / (STATUSES.length - 1)) * 75}%` }}
                aria-hidden="true"
              />
              {STATUSES.map((s, i) => {
                const done = i < step;
                const active = i === step;
                return (
                  <div key={s} className="relative z-10 flex flex-1 flex-col items-center text-center">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition ${
                        done
                          ? 'bg-brand text-white'
                          : active
                          ? 'bg-ink text-white ring-4 ring-brand/15'
                          : 'border border-stone-300 bg-white text-stone-400'
                      }`}
                    >
                      {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] leading-tight ${
                        i <= step ? 'font-bold text-ink' : 'font-medium text-stone-400'
                      }`}
                    >
                      {s}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {c.description && <p className="text-sm leading-relaxed text-stone-700">{c.description}</p>}

          {c.photo && (
            <img
              src={c.photo}
              alt="Reported problem"
              className="max-h-56 w-full rounded-xl border border-line object-cover"
            />
          )}

          {/* Impact bar */}
          <div className="flex items-center gap-2.5 rounded-xl border border-orange-200/70 bg-orange-50/60 px-3.5 py-2.5 text-xs text-stone-700">
            <Users size={15} className="shrink-0 text-brand" />
            <span>
              <b className="text-ink">{c.affected}</b> {c.affected === 1 ? 'person' : 'people'} affected
              {c.duplicateReports.length
                ? ` · ${c.duplicateReports.length} duplicate report${c.duplicateReports.length > 1 ? 's' : ''} merged`
                : ''}
            </span>
          </div>

          {c.ai && (
            <p className="flex items-start gap-1.5 text-[11px] text-stone-400">
              <Sparkles size={12} className="mt-0.5 shrink-0 text-brand/70" />
              <span>
                Triage suggestion: {c.ai.category} · {c.ai.priority} ({c.ai.confidence}% via {c.ai.source})
              </span>
            </p>
          )}

          {c.duplicateReports.length > 0 && (
            <div>
              <h4 className="label">Merged Duplicate Reports</h4>
              <ul className="space-y-1.5 text-xs text-stone-600">
                {c.duplicateReports.map(d => (
                  <li key={d.id} className="rounded-lg border border-line bg-stone-50/70 px-3 py-2">
                    <span className="mono-id text-stone-500">{d.id}</span> · <b className="text-ink">{d.title}</b>
                    <div className="mt-0.5 text-[11px] text-stone-400">
                      {d.reporterName} · {ago(d.createdAt)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(c.resolutionNote || c.proofPhoto) && c.status === 'Resolved' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-pine">
                <ShieldCheck size={15} /> Proof of Resolution
              </div>
              {c.resolutionNote && <p className="mt-1.5 text-sm text-stone-700">{c.resolutionNote}</p>}
              {c.proofPhoto && (
                <img
                  src={c.proofPhoto}
                  alt="Proof of fix"
                  className="mt-2.5 max-h-48 w-full rounded-lg border border-emerald-200/80 object-cover"
                />
              )}
            </div>
          )}

          {c.status === 'Resolved' && !c.verified && c.mine && (
            <div className="rounded-xl border-2 border-brand bg-orange-50/40 p-4">
              <p className="text-sm font-bold text-ink">Is this issue really fixed?</p>
              <p className="mt-0.5 text-xs text-stone-500">Your confirmation closes the ticket permanently.</p>
              <div className="mt-3 flex gap-2">
                <button disabled={busy} onClick={() => verify(true)} className="btn btn-pine flex-1 !text-xs">
                  <CheckCircle2 size={15} /> Yes, fixed
                </button>
                <button disabled={busy} onClick={() => verify(false)} className="btn btn-ghost flex-1 !text-xs">
                  <XCircle size={15} /> Reopen
                </button>
              </div>
            </div>
          )}

          {c.status === 'Resolved' && !c.verified && !c.mine && !admin && (
            <p className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">
              Waiting for the original reporter to confirm the fix.
            </p>
          )}

          {c.verified && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs font-semibold text-pine">
              <CheckCircle2 size={15} /> Confirmed fixed by the original reporter.
            </div>
          )}

          {/* Admin Panel */}
          {admin && (
            <div className="space-y-3 rounded-2xl border border-line bg-paper/70 p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-ink">
                <ShieldCheck size={14} className="text-brand" /> Staff Resolution Panel
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                    {STATUSES.map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                    {PRIORITIES.map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Department</label>
                <select className="input" value={form.department} onChange={e => set('department', e.target.value)}>
                  {depts.map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Assigned Technician</label>
                <input
                  className="input"
                  placeholder="Name of person assigned"
                  value={form.technician}
                  onChange={e => set('technician', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Resolution Note</label>
                <textarea
                  className="input min-h-[72px]"
                  placeholder="Describe what was repaired or replaced…"
                  value={form.resolutionNote}
                  onChange={e => set('resolutionNote', e.target.value)}
                />
              </div>
              <div>
                <label className="btn btn-ghost cursor-pointer !text-xs">
                  <Camera size={14} /> {proof ? 'Proof selected' : c.proofPhoto ? 'Replace proof photo' : 'Upload proof photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async e => {
                      const f = e.target.files?.[0];
                      if (f) setProof(await shrinkImage(f));
                    }}
                  />
                </label>
                {proof && <img src={proof} alt="Proof preview" className="mt-2 max-h-32 rounded-lg border border-line" />}
              </div>
              <button disabled={busy} className="btn btn-primary w-full" onClick={save}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          )}

          {/* Activity Log */}
          <div>
            <h4 className="label flex items-center gap-1.5">
              <Clock size={12} /> Timeline
            </h4>
            <ol className="relative space-y-2.5 border-l border-line pl-4">
              {[...c.log].reverse().map((l, i) => (
                <li key={i} className="relative text-xs">
                  <span
                    className={`absolute -left-[20.5px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white ${
                      i === 0 ? 'bg-brand' : 'bg-stone-300'
                    }`}
                  />
                  <b className="font-semibold text-ink">{l.by}</b>{' '}
                  <span className="text-stone-600">{l.text}</span>
                  <div className="mt-0.5 text-[10px] text-stone-400">{ago(l.at)}</div>
                </li>
              ))}
            </ol>
          </div>

          {/* Comments */}
          <div>
            <h4 className="label flex items-center gap-1.5">
              <MessageSquare size={12} /> Comments ({c.comments.length})
            </h4>
            <ul className="space-y-2">
              {c.comments.length === 0 && (
                <li className="rounded-lg border border-dashed border-line py-4 text-center text-xs text-stone-400">
                  No comments yet.
                </li>
              )}
              {c.comments.map((m, i) => (
                <li
                  key={i}
                  className={`rounded-xl px-3 py-2.5 text-xs ${
                    m.admin
                      ? 'border border-emerald-200/80 bg-emerald-50/70'
                      : 'border border-line bg-stone-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <b className="font-bold text-ink">{m.by}</b>
                      {m.admin && (
                        <span className="rounded bg-pine px-1.5 py-0.5 text-[9px] font-bold leading-none uppercase text-white">
                          Staff
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-stone-400">{ago(m.at)}</span>
                  </div>
                  <div className="mt-1 leading-relaxed text-stone-700">{m.text}</div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <input
                className="input"
                placeholder="Write a comment…"
                value={comment}
                onChange={e => setComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendComment()}
              />
              <button className="btn btn-dark !px-3.5" onClick={sendComment} aria-label="Send comment" disabled={busy}>
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
