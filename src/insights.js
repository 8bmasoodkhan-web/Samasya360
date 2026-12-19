// Simple rules that turn many complaints into "campus intelligence".
import { blockOf } from './campus.js';

export function maintenanceSignals(all) {
  const out = [];
  const byPlaceCat = {};
  for (const c of all) { const k = c.location + '|' + c.category; (byPlaceCat[k] ||= []).push(c); }
  for (const [k, list] of Object.entries(byPlaceCat)) {
    if (list.length >= 2) {
      const [loc, cat] = k.split('|');
      out.push({ score: list.length * 2, title: `${cat} problems keep returning at ${loc}`, detail: `${list.length} reports. Schedule a full ${cat.toLowerCase()} inspection instead of fixing one complaint at a time.` });
    }
  }
  const byBlockCat = {};
  for (const c of all) { const b = blockOf(c.location); if (b) { const k = b.name + '|' + c.category; (byBlockCat[k] ||= []).push(c); } }
  for (const [k, list] of Object.entries(byBlockCat)) {
    if (list.length >= 3) { const [b, cat] = k.split('|'); out.push({ score: list.length * 1.5, title: `${b}: ${list.length} ${cat} reports`, detail: `A block-wide ${cat.toLowerCase()} check is likely cheaper than repeated repairs.` }); }
  }
  const reopened = all.filter(c => c.reopened > 0);
  for (const c of reopened) out.push({ score: 5, title: `${c.title} was reopened`, detail: `${c.location}: the student said the fix did not work. Re-inspect with proof.` });
  return out.sort((a, b) => b.score - a.score);
}

export function hotspots(all) {
  const map = {};
  for (const c of all) {
    const b = blockOf(c.location); const key = b ? b.name : 'Other places';
    const e = (map[key] ||= { name: key, block: b, count: 0, open: 0, worst: 0, items: [] });
    e.count++; if (c.status !== 'Resolved') e.open++; e.items.push(c);
    e.worst = Math.max(e.worst, ['Low', 'Medium', 'High', 'Critical'].indexOf(c.priority));
  }
  return Object.values(map).sort((a, b) => b.count - a.count);
}
