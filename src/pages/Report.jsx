import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Mic,
  Sparkles,
  CheckCircle2,
  Users,
  QrCode,
  Loader2,
  X,
  ArrowRight,
  Route,
  Info,
} from 'lucide-react';
import { api, shrinkImage } from '../api.js';
import { BLOCKS, CATEGORIES, PRIORITIES } from '../campus.js';
import { PriorityBadge } from '../ui.jsx';

const LANGS = [
  ['en-IN', 'English'],
  ['hi-IN', 'Hindi'],
  ['mr-IN', 'Marathi'],
];

export default function Report({ user, presetLocation, open, toast }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [loc, setLoc] = useState(presetLocation || '');
  const [custom, setCustom] = useState('');
  const [photo, setPhoto] = useState('');
  const [ai, setAi] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [cat, setCat] = useState('');
  const [pri, setPri] = useState('');
  const [touched, setTouched] = useState({});
  const [lang, setLang] = useState('en-IN');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const rec = useRef(null);
  const timer = useRef(null);
  const location = loc === '__other' ? custom.trim() : loc;
  const fromQR = !!presetLocation;

  // live AI suggestion (debounced) - sends text and photo to the server
  useEffect(() => {
    clearTimeout(timer.current);
    const text = `${title}. ${desc}`.trim();
    if (text.length < 4 && !photo) {
      setAi(null);
      return;
    }
    setThinking(true);
    timer.current = setTimeout(async () => {
      try {
        setAi(await api.analyze(text, photo || undefined));
      } catch {
        /* ignore */
      }
      setThinking(false);
    }, 600);
    return () => clearTimeout(timer.current);
  }, [title, desc, photo]);

  useEffect(() => {
    if (!ai) return;
    if (!touched.cat) setCat(ai.category);
    if (!touched.pri) setPri(ai.priority);
  }, [ai]);

  const speak = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('Voice input needs Chrome or Edge', true);
    if (listening) {
      rec.current?.stop();
      return;
    }
    const r = new SR();
    r.lang = lang;
    r.interimResults = false;
    r.continuous = false;
    r.onresult = e => setDesc(d => (d ? d + ' ' : '') + e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => {
      setListening(false);
      toast('Could not hear anything. Try again.', true);
    };
    rec.current = r;
    setListening(true);
    r.start();
  };

  const pickPhoto = async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setPhoto(await shrinkImage(f));
    } catch (er) {
      toast(er.message, true);
    }
  };

  const submit = async e => {
    e.preventDefault();
    if (!title.trim()) return toast('Please add a short title', true);
    if (!location) return toast('Please choose the location', true);
    setBusy(true);
    try {
      const r = await api.create({
        title,
        description: desc,
        location,
        category: cat || undefined,
        priority: pri || undefined,
        photo: photo || undefined,
        reporterId: user.id,
        reporterName: user.name,
        role: user.role,
      });
      setDone(r);
    } catch (er) {
      toast(er.message, true);
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div className="pop card mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-pine ring-1 ring-inset ring-emerald-200">
          <CheckCircle2 size={30} strokeWidth={2.2} />
        </div>
        <div className="mono-id mt-4 inline-block rounded-full bg-stone-100 px-3 py-1 text-stone-600">
          {done.groupedWith || done.complaint.id}
        </div>
        <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-ink">
          {done.groupedWith ? 'Added to existing report' : 'Complaint submitted'}
        </h2>
        {done.groupedWith ? (
          <div className="mt-3 rounded-xl border border-orange-200/80 bg-orange-50/70 p-4 text-left text-sm text-stone-700">
            <div className="flex items-start gap-2.5">
              <Users size={16} className="mt-0.5 shrink-0 text-brand" />
              <span>
                Someone already reported this issue here. Your report was{' '}
                <b className="text-ink">merged with {done.groupedWith}</b> so the team sees{' '}
                <b className="text-ink">{done.affected} people</b> are affected.
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Automatically routed to <b className="text-ink">{done.complaint.department}</b>. You can track live progress and confirm once the fix is complete.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            className="btn btn-primary"
            onClick={() => open(done.groupedWith || done.complaint.id)}
          >
            Track status <ArrowRight size={15} />
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setDone(null);
              setTitle('');
              setDesc('');
              setPhoto('');
              setAi(null);
              setTouched({});
              setCat('');
              setPri('');
              if (!fromQR) setLoc('');
            }}
          >
            Report another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-ink">Report an issue</h1>
        <p className="mt-0.5 text-sm text-stone-500">
          Reporting privately as <b className="text-ink">{user.name}</b> ({user.role}). Takes under 60 seconds.
        </p>
      </div>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-5">
        <div className="card space-y-5 p-5 sm:p-6 lg:col-span-3">
          <div>
            <label className="label">Location</label>
            {fromQR && (
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-pine">
                <QrCode size={13} /> Pre-filled from scanned QR poster
              </p>
            )}
            <select className="input" value={loc} onChange={e => setLoc(e.target.value)}>
              <option value="">Choose block &amp; room…</option>
              {BLOCKS.map(b => (
                <optgroup key={b.name} label={b.name}>
                  {b.rooms.map(r => (
                    <option key={r} value={`${b.name} - ${r}`}>
                      {b.name} - {r}
                    </option>
                  ))}
                </optgroup>
              ))}
              {loc && loc !== '__other' && !BLOCKS.some(b => loc.startsWith(b.name)) && (
                <option value={loc}>{loc}</option>
              )}
              <option value="__other">Somewhere else…</option>
            </select>
            {loc === '__other' && (
              <input
                className="input mt-2"
                placeholder="Type the exact place or landmark"
                value={custom}
                onChange={e => setCustom(e.target.value)}
              />
            )}
          </div>

          <div>
            <label className="label">Short title</label>
            <input
              className="input"
              placeholder="e.g. Ceiling fan not working in back row"
              value={title}
              maxLength={120}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label !mb-0">Details &amp; voice note (optional)</label>
              <div className="inline-flex rounded-lg border border-line bg-stone-50 p-0.5">
                {LANGS.map(([v, n]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setLang(v)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      lang === v ? 'bg-white text-ink shadow-sm' : 'text-stone-500 hover:text-ink'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              className="input min-h-[92px] resize-y"
              placeholder="Describe what's broken or unsafe, or use voice dictation…"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={speak}
                className={`btn !py-1.5 !text-xs ${listening ? 'btn-primary' : 'btn-ghost'}`}
              >
                <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                  {listening && <span className="pulse-ring absolute inset-0 rounded-full bg-white/60" />}
                  <Mic size={14} />
                </span>
                {listening ? 'Listening… tap to stop' : 'Speak description'}
              </button>

              <label className="btn btn-ghost cursor-pointer !py-1.5 !text-xs">
                <Camera size={14} />
                {photo ? 'Replace photo' : 'Attach photo'}
                <input type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
              </label>
            </div>

            {photo && (
              <div className="relative mt-3 inline-block">
                <img
                  src={photo}
                  alt="Attached issue preview"
                  className="max-h-48 rounded-xl border border-line object-cover shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setPhoto('')}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 rounded-full bg-ink/80 p-1 text-white backdrop-blur transition hover:bg-ink"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-line/70 pt-4">
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={cat}
                onChange={e => {
                  setCat(e.target.value);
                  setTouched(t => ({ ...t, cat: true }));
                }}
              >
                <option value="">Auto-detect</option>
                {CATEGORIES.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Urgency</label>
              <select
                className="input"
                value={pri}
                onChange={e => {
                  setPri(e.target.value);
                  setTouched(t => ({ ...t, pri: true }));
                }}
              >
                <option value="">Auto-detect</option>
                {PRIORITIES.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button className="btn btn-primary w-full !py-3 text-sm" disabled={busy}>
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Submitting report…
              </>
            ) : (
              <>
                Submit complaint <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>

        {/* Right rail: Smart Triage (editorial dark ink) */}
        <aside className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-ink bg-ink p-5 text-white shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-orange-300">
                <Sparkles size={14} /> Smart Triage
              </div>
              {thinking && <Loader2 size={14} className="animate-spin text-stone-400" />}
            </div>

            {!ai ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-xs leading-relaxed text-stone-300">
                  Start typing the issue or attach a photo. SAMASYA360 automatically detects the category, urgency level, and campus team to route it to.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5 text-sm">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs text-stone-400">Category</span>
                  <b className="font-semibold text-white">{ai.category}</b>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs text-stone-400">Urgency</span>
                  <PriorityBadge p={ai.priority} />
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs text-stone-400">Routed to</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <Route size={13} /> {ai.department}
                  </span>
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-stone-400">Confidence</span>
                    <span className="font-bold tabular-nums text-white">{ai.confidence}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: ai.confidence + '%' }}
                    />
                  </div>
                </div>
                <p className="rounded-lg bg-white/[0.06] px-3 py-2 text-xs leading-relaxed text-stone-300">
                  {ai.reason}
                </p>
                <p className="text-[11px] font-medium text-stone-400">
                  {ai.source === 'gemini-vision'
                    ? 'Powered by Gemini Vision (text + photo)'
                    : ai.source === 'gemini'
                    ? 'Powered by Gemini'
                    : 'Built-in smart keyword matcher · Add a Gemini key for photo analysis'}
                </p>
              </div>
            )}
          </div>

          <div className="card p-5">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-stone-500">
              <Info size={13} className="text-stone-400" /> What happens next
            </h4>
            <ol className="mt-3.5 space-y-2.5">
              {[
                'Duplicate reports at the same spot are merged automatically.',
                'The responsible department receives the ticket with priority.',
                'Staff post a resolution note and proof photo once fixed.',
                'You confirm the fix — or reopen it with one tap.',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-stone-600">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[10px] font-bold text-ink tabular-nums">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </form>
    </div>
  );
}
