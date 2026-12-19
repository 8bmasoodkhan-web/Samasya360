import React, { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Printer, Link2, MapPin } from 'lucide-react';
import { BLOCKS } from '../campus.js';
import { Logo, LOGO_SVG_MARKUP } from '../Logo.jsx';

export default function QR({ info }) {
  const [loc, setLoc] = useState('Academic Block - Room 101');
  const [custom, setCustom] = useState('');
  const onLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const defaultBase = onLocal && info?.lan?.[0] ? info.lan[0] : window.location.origin;
  const [base, setBase] = useState(defaultBase);
  useEffect(() => setBase(defaultBase), [defaultBase]);

  const place = custom.trim() || loc;
  const url = `${base.replace(/\/$/, '')}/?report=1&location=${encodeURIComponent(place)}`;
  const ref = useRef(null);
  const png = () => ref.current.querySelector('canvas').toDataURL('image/png');

  const download = () => {
    const a = document.createElement('a');
    a.href = png();
    a.download = `SAMASYA360-${place.replace(/[^a-z0-9]+/gi, '-')}.png`;
    a.click();
  };

  const print = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>SAMASYA360 QR Poster — ${place}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; background: #F5F4EF; margin: 0; padding: 48px 24px; display: flex; justify-content: center; }
  .poster { background: #fff; border: 2px solid #141A24; border-radius: 24px; max-width: 440px; width: 100%; overflow: hidden; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.08); }
  .head { background: #141A24; color: #fff; padding: 28px 24px; }
  .brand { display: inline-flex; align-items: center; gap: 10px; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
  .brand span { color: #F27144; }
  .body { padding: 32px 24px; }
  .lead { font-size: 15px; color: #57534E; margin: 0 0 20px; }
  .qr { display: inline-block; padding: 16px; border: 3px solid #141A24; border-radius: 18px; background: #fff; }
  .loc { margin: 22px 0 6px; font-size: 20px; font-weight: 800; color: #141A24; }
  .motto { font-size: 12px; color: #78716C; letter-spacing: 0.08em; margin-top: 24px; padding-top: 16px; border-top: 1px solid #E4E0D8; }
  @media print { body { background: #fff; padding: 0; } .poster { box-shadow: none; margin: 24px auto; } }
</style></head>
<body>
  <div class="poster">
    <div class="head">
      <div class="brand">${LOGO_SVG_MARKUP}<div>SAMASYA<span>360</span></div></div>
    </div>
    <div class="body">
      <p class="lead">Something broken or unsafe here?<br/>Scan to report it in under a minute.</p>
      <div class="qr"><img src="${png()}" width="240" height="240" alt="QR Code"/></div>
      <div class="loc">${place}</div>
      <p style="font-size:12px;color:#78716C;margin:0">No app install required · Auto-fills this location</p>
      <div class="motto">देखो • समझो • सुधारो</div>
    </div>
  </div>
  <script>setTimeout(()=>print(),300)<\/script>
</body></html>`);
    w.document.close();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-ink">QR Posters</h1>
        <p className="mt-0.5 text-sm text-stone-500">
          Place printable QR cards in classrooms, labs, and washrooms so students can report issues in one scan.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-5">
        <div className="card space-y-5 p-5 sm:p-6 md:col-span-3">
          <div>
            <label className="label">Campus location</label>
            <select
              className="input"
              value={loc}
              onChange={e => {
                setLoc(e.target.value);
                setCustom('');
              }}
            >
              {BLOCKS.map(b => (
                <optgroup key={b.name} label={b.name}>
                  {b.rooms.map(r => (
                    <option key={r} value={`${b.name} - ${r}`}>
                      {b.name} - {r}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Or custom room / landmark</label>
            <input
              className="input"
              placeholder="e.g. Electronics Lab, Room 305"
              value={custom}
              onChange={e => setCustom(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Server address encoded in QR</label>
            <input className="input font-mono text-xs" value={base} onChange={e => setBase(e.target.value)} />
            <p className="mt-1.5 text-xs text-stone-500">
              {onLocal
                ? 'Using your local Wi-Fi address so phones on the same network can open it directly.'
                : 'Using the current deployed domain.'}
            </p>
          </div>

          <div className="rounded-xl border border-line bg-stone-50/80 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              <Link2 size={11} /> Target URL
            </div>
            <div className="break-all font-mono text-[11px] text-stone-600">{url}</div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button className="btn btn-dark" onClick={download}>
              <Download size={15} /> Download PNG
            </button>
            <button className="btn btn-primary" onClick={print}>
              <Printer size={15} /> Print Poster
            </button>
          </div>
        </div>

        {/* Live Poster Mockup */}
        <div className="md:col-span-2">
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-card-hover">
            <div className="flex items-center justify-center bg-ink px-5 py-4">
              <Logo size={32} invert />
            </div>
            <div className="flex flex-col items-center px-6 py-6 text-center">
              <p className="text-xs font-medium leading-relaxed text-stone-500">
                Something broken or unsafe here?
                <br />
                Scan to report in seconds.
              </p>
              <div ref={ref} className="mt-4 rounded-2xl border-[3px] border-ink bg-white p-3">
                <QRCodeCanvas value={url} size={180} level="M" includeMargin={false} fgColor="#141A24" />
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/[0.06] px-3 py-1 text-xs font-bold text-brand">
                <MapPin size={12} /> {place}
              </div>
              <span className="mt-2 text-[11px] text-stone-400">No app install required</span>
              <div className="mt-5 w-full border-t border-line pt-3 text-[11px] font-medium tracking-wider text-stone-400">
                देखो &bull; समझो &bull; सुधारो
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
