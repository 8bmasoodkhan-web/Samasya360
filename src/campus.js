// The campus used for the schematic map and location pickers. Edit this to match your college.
export const BLOCKS = [
  { name: 'Academic Block', x: 6, y: 8, w: 31, h: 21, rooms: ['Room 101', 'Room 102', 'Lecture Hall B', 'Computer Lab 3', 'Washroom (Floor 1)', 'Staircase'] },
  { name: 'Library', x: 43, y: 8, w: 23, h: 17, rooms: ['Reading Floor', 'Entrance'] },
  { name: 'Main Canteen', x: 72, y: 12, w: 22, h: 17, rooms: ['Food Counter', 'Seating Area'] },
  { name: 'Hostel Block A', x: 6, y: 38, w: 31, h: 17, rooms: ['Floor 1', 'Common Room'] },
  { name: 'Admin Office', x: 43, y: 34, w: 23, h: 15, rooms: ['Reception'] },
  { name: 'Sports Ground', x: 72, y: 38, w: 22, h: 17, rooms: ['Pavilion'] },
];
export const blockOf = loc => BLOCKS.find(b => (loc || '').startsWith(b.name)) || null;
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];
export const CATEGORIES = ['Electrical', 'Plumbing', 'IT & Network', 'Sanitation & Housekeeping', 'Furniture & Infrastructure', 'Safety & Security', 'Other'];

export const PRIORITY_STYLE = {
  Low: 'bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-200',
  Medium: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80',
  High: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200/90',
  Critical: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
};

export const PRIORITY_DOT = {
  Low: 'bg-stone-400',
  Medium: 'bg-sky-500',
  High: 'bg-orange-500',
  Critical: 'bg-red-600',
};

export const PRIORITY_BORDER = {
  Low: 'border-l-stone-300',
  Medium: 'border-l-sky-500',
  High: 'border-l-orange-500',
  Critical: 'border-l-red-600',
};

export const STATUS_STYLE = {
  Submitted: 'bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-200',
  Assigned: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200',
  'In Progress': 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/90',
  Resolved: 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200/90',
};

export const STATUS_DOT = {
  Submitted: 'bg-stone-400',
  Assigned: 'bg-slate-500',
  'In Progress': 'bg-amber-500',
  Resolved: 'bg-pine',
};

export const ago = t => {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'; return Math.floor(s / 86400) + 'd ago';
};

// Position of a room on the campus diagram (rooms are spread out inside their block).
export function roomPos(loc) {
  const b = blockOf(loc); if (!b) return null;
  const room = loc.slice(b.name.length).replace(/^\s*-\s*/, '');
  const i = Math.max(0, b.rooms.indexOf(room)), n = b.rooms.length;
  const cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols);
  const cx = i % cols, cy = Math.floor(i / cols);
  return { block: b, room, x: b.x + ((cx + 0.5) / cols) * b.w, y: b.y + 2 + ((cy + 0.5) / rows) * (b.h - 7.5) };
}
