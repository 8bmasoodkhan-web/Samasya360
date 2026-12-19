import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ListChecks,
  Plus,
  QrCode,
  Map,
  Shield,
  ShieldCheck,
  UserRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api, getUser, setUser, getToken, setToken } from './api.js';
import { Modal } from './ui.jsx';
import { Logo, LogoMark } from './Logo.jsx';
import Dashboard from './pages/Dashboard.jsx';
import List from './pages/List.jsx';
import Report from './pages/Report.jsx';
import QR from './pages/QR.jsx';
import Insights from './pages/Insights.jsx';
import Drawer from './pages/Drawer.jsx';

const NAV = [
  ['dashboard', 'Overview', LayoutDashboard],
  ['list', 'Complaints', ListChecks],
  ['qr', 'QR Posters', QrCode],
  ['insights', 'Heatmap', Map],
];
const params = new URLSearchParams(window.location.search);
const presetLocation = params.get('location') || '';

export default function App() {
  const [all, setAll] = useState([]);
  const [page, setPage] = useState(params.get('report') ? 'report' : 'dashboard');
  const [openId, setOpenId] = useState(null);
  const [user, setU] = useState(getUser());
  const [admin, setAdmin] = useState(!!getToken());
  const [info, setInfo] = useState(null);
  const [modal, setModal] = useState(null); // 'name' | 'login'
  const [msg, setMsg] = useState(null);
  const [online, setOnline] = useState(true);

  const toast = (text, bad) => {
    setMsg({ text, bad });
    setTimeout(() => setMsg(null), 3200);
  };
  const refresh = useCallback(async () => {
    try {
      setAll(await api.list());
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, []);

  useEffect(() => {
    api.info().then(setInfo).catch(() => {});
    refresh();
  }, [refresh, admin]);
  useEffect(() => {
    const t = setInterval(() => !document.hidden && refresh(), 4000);
    return () => clearInterval(t);
  }, [refresh]);
  useEffect(() => {
    if (!user) setModal('name');
  }, [user]);

  const items = useMemo(() => all.filter(c => !c.duplicateOf), [all]);
  const openCount = useMemo(() => items.filter(c => c.status !== 'Resolved').length, [items]);
  const open = id => setOpenId(id);
  const go = p => {
    setPage(p);
    setOpenId(null);
    window.scrollTo(0, 0);
  };
  const current = items.find(c => c.id === openId) || all.find(c => c.id === openId);

  const meToo = async c => {
    try {
      await api.metoo(c.id, { reporterId: user.id, name: user.name });
      await refresh();
      toast('Added your vote — the team can now see higher impact.');
    } catch (e) {
      toast(e.message, true);
    }
  };
  const logout = () => {
    setToken('');
    setAdmin(false);
    toast('Switched to student view');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line/90 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              onClick={() => go('dashboard')}
              className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              aria-label="SAMASYA360 Home"
            >
              <Logo size={34} />
            </button>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {NAV.map(([k, label, Icon]) => {
                const active = page === k;
                return (
                  <button
                    key={k}
                    onClick={() => go(k)}
                    className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      active
                        ? 'bg-stone-100 text-ink'
                        : 'text-stone-500 hover:bg-stone-50 hover:text-ink'
                    }`}
                  >
                    <Icon size={15} strokeWidth={active ? 2.2 : 1.85} className={active ? 'text-brand' : ''} />
                    <span>{label}</span>
                    {k === 'list' && openCount > 0 && (
                      <span
                        className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                          active ? 'bg-ink text-white' : 'bg-stone-200/80 text-stone-600'
                        }`}
                      >
                        {openCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold lg:flex ${
                online
                  ? 'border-emerald-200/80 bg-emerald-50/70 text-pine'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
              title={online ? 'Connected to shared campus server' : 'Cannot reach server'}
            >
              <span className="relative flex h-2 w-2">
                {online && <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${online ? 'bg-pine' : 'bg-red-500'}`} />
              </span>
              {online ? 'Live sync' : 'Offline'}
            </div>

            {user && (
              <button
                onClick={() => setModal('name')}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
                title="Switch profile"
              >
                <UserRound size={13} className="text-stone-400" />
                <span className="max-w-[96px] truncate sm:max-w-[130px]">{user.name}</span>
              </button>
            )}

            {admin ? (
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#232C3C]"
                title="Exit admin mode"
              >
                <ShieldCheck size={13} className="text-emerald-400" />
                <span className="hidden sm:inline">Admin</span>
                <LogOut size={12} className="opacity-70" />
              </button>
            ) : (
              <button
                onClick={() => setModal('login')}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-stone-300 hover:text-ink"
              >
                <Shield size={13} />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <button
              onClick={() => go('report')}
              className="btn btn-primary !rounded-lg !px-3 !py-1.5 !text-xs"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span className="hidden sm:inline">Report issue</span>
              <span className="sm:hidden">Report</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav
          className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-line/70 px-4 py-1.5 md:hidden"
          aria-label="Mobile Navigation"
        >
          {NAV.map(([k, label, Icon]) => {
            const active = page === k;
            return (
              <button
                key={k}
                onClick={() => go(k)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'bg-ink text-white' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <Icon size={13} />
                {label}
                {k === 'list' && openCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {openCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {user && page === 'dashboard' && (
          <Dashboard
            items={items}
            all={all}
            open={open}
            go={go}
            admin={admin}
            onReset={async () => {
              if (confirm('Reset all data back to the demo set?')) {
                try {
                  await api.reset();
                  await refresh();
                  toast('Demo data restored');
                } catch (e) {
                  toast(e.message, true);
                }
              }
            }}
          />
        )}
        {user && page === 'list' && <List items={items} open={open} onMeToo={meToo} go={go} />}
        {user && page === 'report' && (
          <Report
            user={user}
            presetLocation={presetLocation}
            onDone={refresh}
            open={id => {
              refresh();
              setPage('list');
              setOpenId(id);
            }}
            toast={toast}
          />
        )}
        {page === 'qr' && <QR info={info} />}
        {user && page === 'insights' && <Insights all={all} items={items} open={open} />}
      </main>

      <footer className="border-t border-line/80 bg-white/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-stone-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <LogoMark size={20} variant="dark" />
            <span className="font-bold tracking-tight text-ink">
              SAMASYA<span className="text-brand">360</span>
            </span>
            <span className="text-stone-300">|</span>
            <span>Every Problem Deserves a Solution</span>
          </div>
          <div className="font-medium tracking-wide text-stone-400">देखो &bull; समझो &bull; सुधारो</div>
        </div>
      </footer>

      {current && user && (
        <Drawer
          key={current.id}
          c={current}
          admin={admin}
          user={user}
          info={info}
          close={() => setOpenId(null)}
          refresh={refresh}
          toast={toast}
        />
      )}
      {modal === 'name' && (
        <NameModal
          user={user}
          onSave={u => {
            setUser(u);
            setU(u);
            setModal(null);
          }}
          onClose={user ? () => setModal(null) : null}
        />
      )}
      {modal === 'login' && (
        <LoginModal
          onClose={() => setModal(null)}
          onOk={() => {
            setAdmin(true);
            setModal(null);
            toast('Logged in as admin');
          }}
        />
      )}
      {msg && (
        <div
          className={`pop fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-xl ${
            msg.bad ? 'bg-red-700' : 'bg-ink'
          }`}
        >
          {msg.bad ? <AlertCircle size={15} /> : <CheckCircle2 size={15} className="text-emerald-400" />}
          <span>{msg.text}</span>
        </div>
      )}
    </div>
  );
}

function NameModal({ user, onSave, onClose }) {
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'Student');
  const save = () =>
    name.trim() &&
    onSave({
      id: user?.id || 'u-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      name: name.trim().slice(0, 40),
      role,
    });
  return (
    <Modal onClose={onClose || (() => {})} showClose={!!onClose}>
      <div className="mb-4">
        <Logo size={38} showTagline />
      </div>
      <h3 className="text-lg font-extrabold tracking-tight text-ink">
        {user ? 'Update your profile' : 'Welcome to your campus desk'}
      </h3>
      <p className="mt-1 mb-5 text-xs leading-relaxed text-stone-500">
        Your name stays private — only you and campus admins can see who submitted a report.
      </p>
      <label className="label">Full name</label>
      <input
        autoFocus
        className="input mb-4"
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && save()}
        placeholder="e.g. Aarav Sharma"
      />
      <label className="label">I am a</label>
      <div className="mb-5 grid grid-cols-2 gap-2">
        {['Student', 'Staff'].map(r => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`btn ${role === r ? 'btn-dark' : 'btn-ghost'}`}
          >
            {r}
          </button>
        ))}
      </div>
      <button className="btn btn-primary w-full !py-2.5" onClick={save} disabled={!name.trim()}>
        {user ? 'Save changes' : 'Enter SAMASYA360'}
      </button>
    </Modal>
  );
}

function LoginModal({ onClose, onOk }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const r = await api.login(pw);
      setToken(r.token);
      onOk();
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };
  return (
    <Modal onClose={onClose} showClose>
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Shield size={18} strokeWidth={2.2} />
        </span>
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-ink">Admin access</h3>
          <p className="text-xs text-stone-500">Facilities &amp; management console</p>
        </div>
      </div>
      <p className="mb-4 text-xs leading-relaxed text-stone-500">
        Sign in to assign maintenance teams, change priority, update status, and attach proof of resolution.
      </p>
      <label className="label">Admin password</label>
      <input
        autoFocus
        type="password"
        className="input mb-2"
        placeholder="Enter password"
        value={pw}
        onChange={e => {
          setPw(e.target.value);
          setErr('');
        }}
        onKeyDown={e => e.key === 'Enter' && go()}
      />
      {err && <p className="mb-2 text-xs font-semibold text-red-600">{err}</p>}
      <button className="btn btn-dark mt-2 w-full !py-2.5" onClick={go} disabled={busy || !pw}>
        {busy ? 'Checking…' : 'Sign in as admin'}
      </button>
    </Modal>
  );
}
