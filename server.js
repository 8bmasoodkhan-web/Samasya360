// SAMASYA360 server - zero dependencies (Node.js 18+ only).
// Serves the built website AND a small shared database (data/db.json) so that
// a report sent from a phone appears instantly on the admin's laptop.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'samasya360';
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DIST = path.join(__dirname, 'dist');
const DB_FILE = path.join(DATA_DIR, 'db.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- constants ----------
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];
const DEPT = {
  'Electrical': 'Electrical Team',
  'Plumbing': 'Plumbing Team',
  'IT & Network': 'IT Department',
  'Sanitation & Housekeeping': 'Housekeeping',
  'Furniture & Infrastructure': 'Civil / Maintenance',
  'Safety & Security': 'Security Office',
  'Other': 'Campus Administration',
};
const CATEGORIES = Object.keys(DEPT);

// ---------- smart match (keywords; English + Hindi + Marathi) ----------
const KEYWORDS = {
  'Electrical': ['fan','light','bulb','tube','switch','socket','wire','wiring','spark','short circuit','power','electric','projector','ac ','a/c','air condition','bijli','pankha','batti','वीज','बिजली','पंखा','दिवा','बत्ती'],
  'Plumbing': ['leak','tap','pipe','water','flush','drain','tank','seepage','overflow','nal','paani','pani','पाणी','पानी','नल','गळती','टपक'],
  'IT & Network': ['wifi','wi-fi','internet','network','router','computer','pc ','lan','server','projector cable','digital board','smart board','login','नेटवर्क','इंटरनेट','वाईफाई'],
  'Sanitation & Housekeeping': ['dirty','clean','washroom','toilet','restroom','garbage','dustbin','bin','smell','stink','sweep','mop','cockroach','mosquito','गंदा','स्वच्छ','कचरा','घाण','शौचालय'],
  'Furniture & Infrastructure': ['bench','chair','desk','table','door','window','roof','ceiling','wall','crack','floor','stair','railing','lock','broken glass','board','whiteboard','खुर्ची','बेंच','दरवाजा','खिड़की','दरवाज़ा'],
  'Safety & Security': ['fire','smoke','unsafe','theft','stolen','harass','fight','injur','accident','exposed wire','gas','lift stuck','cctv','suspicious','आग','धुआं','धूर'],
};
const CRITICAL = ['fire','smoke','spark','short circuit','exposed wire','gas','injur','accident','electric shock','shock','collapse','आग','धुआं','धूर'];
const HIGH = ['not working','broken','leak','overflow','stuck','no water','no power','blocked','flood','crack','damaged','bad smell','not opening','बंद','टूट','खराब','तुटल'];

function norm(s) { return String(s || '').toLowerCase(); }

function analyseKeywords(text) {
  const t = ' ' + norm(text) + ' ';
  let best = 'Other', bestScore = 0, hits = [];
  for (const [cat, words] of Object.entries(KEYWORDS)) {
    const found = words.filter(w => t.includes(w));
    if (found.length > bestScore) { best = cat; bestScore = found.length; hits = found; }
  }
  let priority = bestScore ? 'Medium' : 'Low';
  if (CRITICAL.some(w => t.includes(w))) priority = 'Critical';
  else if (HIGH.some(w => t.includes(w))) priority = 'High';
  if (best === 'Safety & Security' && priority !== 'Critical') priority = 'High';
  return {
    category: best, priority, department: DEPT[best],
    confidence: bestScore ? Math.min(95, 62 + bestScore * 11) : 30,
    reason: bestScore ? `Matched: ${hits.slice(0, 3).join(', ')}` : 'No clear keywords found',
    source: 'smart-match',
  };
}

async function analyseGemini(text, imageDataUrl) {
  const prompt = `You triage campus maintenance complaints. Categories: ${CATEGORIES.join(' | ')}. Priorities: ${PRIORITIES.join(' | ')}. ` +
    `Look at the text${imageDataUrl ? ' and the photo' : ''} and reply with JSON only: {"category":"","priority":"","reason":"max 12 words","confidence":0-100,"what_is_visible":"max 12 words or empty"}. Complaint text: "${text || '(no text)'}"`;
  const parts = [{ text: prompt }];
  const m = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(imageDataUrl || '');
  if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }),
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw new Error('Gemini ' + r.status);
  const j = await r.json();
  const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  const o = JSON.parse(raw.replace(/```json|```/g, '').trim());
  const category = CATEGORIES.includes(o.category) ? o.category : 'Other';
  const priority = PRIORITIES.includes(o.priority) ? o.priority : 'Medium';
  return {
    category, priority, department: DEPT[category],
    confidence: Math.max(0, Math.min(100, Number(o.confidence) || 70)),
    reason: [o.what_is_visible, o.reason].filter(Boolean).join(' - ') || 'Analysed by Gemini',
    source: m ? 'gemini-vision' : 'gemini',
  };
}

async function analyse(text, image) {
  if (GEMINI_KEY && (text || image)) {
    try { return await analyseGemini(text, image); } catch (e) { console.log('Gemini failed, using smart match:', e.message); }
  }
  return analyseKeywords(text);
}

// ---------- database (a JSON file) ----------
function seed() {
  const now = Date.now(), H = 3600e3, D = 24 * H;
  const mk = (n, o) => ({
    id: 'CMP-' + n, title: '', description: '', category: 'Other', priority: 'Medium', location: '', reporterId: 'seed',
    reporterName: 'Demo student', role: 'Student', status: 'Submitted', department: '', technician: '', resolutionNote: '',
    photo: '', proofPhoto: '', meToo: [], duplicateOf: null, duplicates: [], verified: false, reopened: 0,
    createdAt: now, updatedAt: now, log: [], comments: [], ...o,
  });
  const L = (t, by, text) => ({ at: t, by, text });
  const list = [
    mk(1001, { title: 'Ceiling fan not working', description: 'Fan makes noise and stops after a few minutes.', category: 'Electrical', priority: 'High', location: 'Academic Block - Room 101', status: 'In Progress', department: DEPT['Electrical'], technician: 'R. Patil', meToo: ['a','b','c'], createdAt: now - 4 * D,
      log: [L(now - 4 * D, 'System', 'Complaint submitted'), L(now - 3 * D, 'Admin', 'Assigned to Electrical Team'), L(now - 2 * D, 'Admin', 'Status changed to In Progress')] }),
    mk(1002, { title: 'Leaking pipe in washroom', description: 'Water on the floor near the wash basin.', category: 'Plumbing', priority: 'Critical', location: 'Hostel Block A - Floor 1', status: 'Assigned', department: DEPT['Plumbing'], meToo: ['a','b','c','d','e'], createdAt: now - 3 * D,
      log: [L(now - 3 * D, 'System', 'Complaint submitted'), L(now - 2.5 * D, 'Admin', 'Assigned to Plumbing Team')] }),
    mk(1003, { title: 'Wi-Fi not working on reading floor', description: 'No internet since morning.', category: 'IT & Network', priority: 'High', location: 'Library - Reading Floor', status: 'Resolved', department: DEPT['IT & Network'], technician: 'IT helpdesk', resolutionNote: 'Router restarted and access point replaced.', meToo: ['a','b','c','d'], createdAt: now - 6 * D,
      log: [L(now - 6 * D, 'System', 'Complaint submitted'), L(now - 5 * D, 'Admin', 'Assigned to IT Department'), L(now - 4 * D, 'Admin', 'Marked Resolved: Router restarted and access point replaced.')] }),
    mk(1004, { title: 'Overflowing dustbins near counter', description: 'Bins are full and smelling bad.', category: 'Sanitation & Housekeeping', priority: 'Medium', location: 'Main Canteen - Food Counter', status: 'Resolved', department: DEPT['Sanitation & Housekeeping'], resolutionNote: 'Bins emptied, pickup frequency increased.', verified: true, meToo: ['a'], createdAt: now - 7 * D,
      log: [L(now - 7 * D, 'System', 'Complaint submitted'), L(now - 6 * D, 'Admin', 'Marked Resolved: Bins emptied, pickup frequency increased.'), L(now - 5 * D, 'Demo student', 'Confirmed the issue is fixed')] }),
    mk(1005, { title: 'Broken projector in Lecture Hall B', description: 'Projector shows no signal.', category: 'Electrical', priority: 'High', location: 'Academic Block - Lecture Hall B', status: 'Submitted', department: DEPT['Electrical'], meToo: ['a','b'], createdAt: now - 2 * D,
      log: [L(now - 2 * D, 'System', 'Complaint submitted')] }),
    mk(1006, { title: 'Broken benches', description: 'Two benches have broken legs.', category: 'Furniture & Infrastructure', priority: 'Medium', location: 'Academic Block - Room 102', status: 'Submitted', department: DEPT['Furniture & Infrastructure'], createdAt: now - 20 * H,
      log: [L(now - 20 * H, 'System', 'Complaint submitted')] }),
    mk(1007, { title: 'Damaged railing on staircase', description: 'Railing is loose and shaky.', category: 'Furniture & Infrastructure', priority: 'Critical', location: 'Academic Block - Staircase', status: 'In Progress', department: DEPT['Furniture & Infrastructure'], technician: 'Civil team', meToo: ['a','b','c'], createdAt: now - 5 * D,
      log: [L(now - 5 * D, 'System', 'Complaint submitted'), L(now - 4 * D, 'Admin', 'Assigned to Civil / Maintenance'), L(now - 1 * D, 'Admin', 'Status changed to In Progress')] }),
    mk(1008, { title: 'Fan not working', description: 'Fan stopped working properly.', category: 'Electrical', priority: 'High', location: 'Academic Block - Room 101', status: 'In Progress', department: DEPT['Electrical'], duplicateOf: 'CMP-1001', createdAt: now - 3 * D,
      log: [L(now - 3 * D, 'System', 'Complaint submitted. Grouped with CMP-1001')] }),
  ];
  list[0].duplicates = ['CMP-1008'];
  return { counter: 1009, complaints: list };
}
let db;
try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { db = seed(); save(); }
function save() { fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db)); fs.renameSync(DB_FILE + '.tmp', DB_FILE); }

// ---------- helpers ----------
const tokens = new Set();
const isAdmin = req => tokens.has(req.headers['x-admin-token']);
const whoami = req => String(req.headers['x-user-id'] || '');
const slug = s => norm(s).replace(/[^a-z0-9]/g, '');
const words = s => new Set(norm(s).replace(/[^a-z0-9\u0900-\u097f ]/g, ' ').split(/\s+/).filter(w => w.length > 2));
function jaccard(a, b) { const i = [...a].filter(x => b.has(x)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; }
const addLog = (c, by, text) => { c.log.push({ at: Date.now(), by, text }); c.updatedAt = Date.now(); };
const affected = c => 1 + c.meToo.length + c.duplicates.length;

function publicView(c, forAdmin, me) {
  const mine = !!me && me === c.reporterId;
  const show = forAdmin || mine;
  const dups = c.duplicates.map(id => db.complaints.find(x => x.id === id)).filter(Boolean)
    .map(d => ({ id: d.id, title: d.title, reporterName: (forAdmin || (me && me === d.reporterId)) ? d.reporterName : 'Another ' + d.role.toLowerCase(), createdAt: d.createdAt }));
  const { reporterId, meToo, ...rest } = c;
  return { ...rest, reporterName: show ? c.reporterName : 'A ' + c.role.toLowerCase(), meTooCount: meToo.length, affected: affected(c), duplicateReports: dups, mine, iVoted: !!me && meToo.includes(me) };
}

function saveImage(dataUrl, prefix) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(dataUrl || '');
  if (!m) return '';
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 6e6) return '';
  const name = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${m[1].replace('jpeg', 'jpg')}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return '/uploads/' + name;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', ch => { size += ch.length; if (size > 12e6) { reject(new Error('Too large')); req.destroy(); } else chunks.push(ch); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}); } catch { reject(new Error('Bad JSON')); } });
    req.on('error', reject);
  });
}
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
const fail = (res, code, error) => send(res, code, { error });

function lanUrls() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const i of list || [])
    if (i.family === 'IPv4' && !i.internal) out.push(`http://${i.address}:${PORT}`);
  return out;
}

// ---------- API ----------
async function api(req, res, url) {
  const p = url.pathname, method = req.method;
  let m;

  if (p === '/api/info' && method === 'GET')
    return send(res, 200, { lan: lanUrls(), port: PORT, gemini: !!GEMINI_KEY, categories: CATEGORIES, departments: DEPT });

  if (p === '/api/admin/login' && method === 'POST') {
    const b = await readBody(req);
    if (b.password !== ADMIN_PASSWORD) return fail(res, 401, 'Wrong password');
    const t = crypto.randomBytes(16).toString('hex'); tokens.add(t);
    return send(res, 200, { token: t });
  }

  if (p === '/api/admin/reset' && method === 'POST') {
    if (!isAdmin(req)) return fail(res, 403, 'Admin only');
    db = seed(); save(); return send(res, 200, { ok: true });
  }

  if (p === '/api/analyze' && method === 'POST') {
    const b = await readBody(req);
    return send(res, 200, await analyse(String(b.text || '').slice(0, 800), b.image));
  }

  if (p === '/api/complaints' && method === 'GET') {
    const admin = isAdmin(req);
    return send(res, 200, db.complaints.slice().sort((a, b) => b.createdAt - a.createdAt).map(c => publicView(c, admin, whoami(req))));
  }

  if (p === '/api/complaints' && method === 'POST') {
    const b = await readBody(req);
    const title = String(b.title || '').trim().slice(0, 120);
    const location = String(b.location || '').trim().slice(0, 120);
    if (!title || !location) return fail(res, 400, 'Title and location are required');
    const description = String(b.description || '').trim().slice(0, 1000);
    const ai = await analyse(`${title}. ${description}`, b.photo);
    const category = CATEGORIES.includes(b.category) ? b.category : ai.category;
    let priority = PRIORITIES.includes(b.priority) ? b.priority : ai.priority;
    const c = {
      id: 'CMP-' + db.counter++, title, description, category, priority, location,
      reporterId: String(b.reporterId || 'anon'), reporterName: String(b.reporterName || 'Student').slice(0, 40), role: b.role === 'Staff' ? 'Staff' : 'Student',
      status: 'Submitted', department: DEPT[category], technician: '', resolutionNote: '',
      photo: saveImage(b.photo, 'issue'), proofPhoto: '', meToo: [], duplicateOf: null, duplicates: [], verified: false, reopened: 0,
      createdAt: Date.now(), updatedAt: Date.now(), log: [], comments: [],
      ai: { category: ai.category, priority: ai.priority, confidence: ai.confidence, source: ai.source, reason: ai.reason },
    };
    addLog(c, 'System', `Complaint submitted. Suggested ${ai.category} / ${ai.priority} (${ai.source})`);
    // duplicate intelligence: same place AND (same category OR similar words) among open complaints
    const w = words(title + ' ' + description);
    const match = db.complaints.find(o => !o.duplicateOf && !o.verified && o.status !== 'Resolved' && slug(o.location) === slug(location) &&
      (o.category === category || jaccard(w, words(o.title + ' ' + o.description)) >= 0.34));
    if (match) {
      c.duplicateOf = match.id; c.status = match.status; c.department = match.department; c.priority = match.priority;
      match.duplicates.push(c.id);
      addLog(c, 'System', `Grouped with ${match.id}`);
      addLog(match, 'System', `${c.reporterName} reported the same problem (${c.id}). ${affected(match)} students affected`);
      if (affected(match) >= 3 && PRIORITIES.indexOf(match.priority) < 2) {
        const old = match.priority; match.priority = 'High'; c.priority = 'High';
        addLog(match, 'System', `Urgency raised ${old} to High because ${affected(match)} students are affected`);
      }
    }
    db.complaints.push(c); save();
    return send(res, 201, { complaint: publicView(c, false, whoami(req)), groupedWith: match ? match.id : null, affected: match ? affected(match) : 1 });
  }

  if ((m = p.match(/^\/api\/complaints\/(CMP-\d+)\/(metoo|comments|verify)$/)) && method === 'POST') {
    const c = db.complaints.find(x => x.id === m[1]); if (!c) return fail(res, 404, 'Not found');
    const b = await readBody(req);
    if (m[2] === 'metoo') {
      const id = String(b.reporterId || '');
      if (!id) return fail(res, 400, 'Missing user');
      if (id === c.reporterId) return fail(res, 400, 'You reported this one');
      if (c.meToo.includes(id)) return fail(res, 400, 'Already added');
      c.meToo.push(id); addLog(c, String(b.name || 'Student'), 'Also affected (Me too)');
    } else if (m[2] === 'comments') {
      const text = String(b.text || '').trim().slice(0, 400); if (!text) return fail(res, 400, 'Empty comment');
      const admin = isAdmin(req);
      c.comments.push({ at: Date.now(), by: admin ? 'Admin' : String(b.name || 'Student').slice(0, 40), text, admin }); c.updatedAt = Date.now();
    } else { // verify: only the person who reported it
      if (String(b.reporterId) !== c.reporterId) return fail(res, 403, 'Only the person who reported this can confirm');
      if (c.status !== 'Resolved') return fail(res, 400, 'Not marked resolved yet');
      if (b.fixed) { c.verified = true; addLog(c, c.reporterName, 'Confirmed the issue is fixed'); }
      else { c.status = 'In Progress'; c.verified = false; c.reopened++; addLog(c, c.reporterName, 'Says the issue is NOT fixed. Reopened'); }
      for (const id of c.duplicates) { const d = db.complaints.find(x => x.id === id); if (d) { d.status = c.status; d.verified = c.verified; } }
    }
    save(); return send(res, 200, publicView(c, isAdmin(req), whoami(req)));
  }

  if ((m = p.match(/^\/api\/complaints\/(CMP-\d+)$/)) && method === 'PATCH') {
    if (!isAdmin(req)) return fail(res, 403, 'Admin login required');
    const c = db.complaints.find(x => x.id === m[1]); if (!c) return fail(res, 404, 'Not found');
    const b = await readBody(req);
    if (b.department !== undefined && b.department !== c.department) { c.department = String(b.department).slice(0, 60); addLog(c, 'Admin', `Assigned to ${c.department}`); }
    if (b.technician !== undefined && b.technician !== c.technician) { c.technician = String(b.technician).slice(0, 60); if (c.technician) addLog(c, 'Admin', `Technician: ${c.technician}`); }
    if (PRIORITIES.includes(b.priority) && b.priority !== c.priority) { addLog(c, 'Admin', `Priority changed to ${b.priority}`); c.priority = b.priority; }
    if (b.resolutionNote !== undefined) c.resolutionNote = String(b.resolutionNote).slice(0, 500);
    if (b.proofPhoto) { const f = saveImage(b.proofPhoto, 'proof'); if (f) { c.proofPhoto = f; addLog(c, 'Admin', 'Uploaded proof of resolution'); } }
    if (STATUSES.includes(b.status) && b.status !== c.status) {
      if (b.status === 'Resolved' && !c.resolutionNote.trim()) return fail(res, 400, 'Add a resolution note before marking Resolved');
      c.status = b.status; c.verified = false;
      addLog(c, 'Admin', b.status === 'Resolved' ? `Marked Resolved: ${c.resolutionNote}` : `Status changed to ${b.status}`);
    }
    for (const id of c.duplicates) { const d = db.complaints.find(x => x.id === id); if (d) { d.status = c.status; d.department = c.department; d.verified = c.verified; d.updatedAt = Date.now(); } }
    save(); return send(res, 200, publicView(c, true, whoami(req)));
  }

  return fail(res, 404, 'Unknown API route');
}

// ---------- static files ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.json': 'application/json', '.ico': 'image/x-icon' };
function serveFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': file.includes('uploads') ? 'public, max-age=3600' : 'no-cache' });
    res.end(data);
  });
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname.startsWith('/uploads/')) {
      const f = path.join(UPLOAD_DIR, path.basename(url.pathname));
      return serveFile(res, f);
    }
    let f = path.join(DIST, decodeURIComponent(url.pathname));
    if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('Frontend not built. Run: npm install && npm run build'); }
    serveFile(res, f);
  } catch (e) { console.error(e); if (!res.headersSent) fail(res, 500, e.message || 'Server error'); }
}).listen(PORT, '0.0.0.0', () => {
  console.log('\n  SAMASYA360 is running\n');
  console.log('  On this computer : http://localhost:' + PORT);
  for (const u of lanUrls()) console.log('  On your phone    : ' + u + '   (same Wi-Fi)');
  console.log('  Admin password   : ' + ADMIN_PASSWORD);
  console.log('  AI mode          : ' + (GEMINI_KEY ? 'Gemini (' + GEMINI_MODEL + ')' : 'Smart match (no API key set)') + '\n');
});
