export const STATUSES = ['Submitted','Assigned','In Progress','Resolved']
export const CATEGORIES = ['Electrical','Plumbing','IT & Network','Sanitation & Housekeeping','Furniture & Infrastructure','Other']
export const PRIORITIES = ['Low','Medium','High','Critical']
export const TEAMS = ['Electrical','Plumbing','IT','Housekeeping','Civil']
export const ME = 'Aarav Sharma'

const make = (n, title, category, location, priority, status, day, votes, team, description, reporter = 'Priya Nair', role = 'Student') => {
  const at = `2026-12-${String(day).padStart(2,'0')}T09:30:00`
  const log = STATUSES.slice(0, STATUSES.indexOf(status) + 1).map((s, i) => ({ at, text: i ? `Status changed to ${s}${team ? ` (${team} team)` : ''}` : 'Complaint submitted' }))
  return { id: `CMP-${n}`, title, category, location, priority, status, at, votes, voted: false, team, tech: '', note: status === 'Resolved' ? 'Fault repaired and verified on site.' : '', description, reporter, role, image: '', log, comments: [] }
}
export const SEED = [
  make(1017,'Broken projector in Lecture Hall B','Electrical','Academic Block, Lecture Hall B','High','In Progress',7,14,'Electrical','Projector shuts off after five minutes.',ME),
  make(1018,'Leaking pipe in washroom','Plumbing','Hostel Block A, Floor 1','Critical','Assigned',9,23,'Plumbing','Water is pooling in the corridor.'),
  make(1019,'Wi-Fi outage on reading floor','IT & Network','Central Library, Floor 2','High','Submitted',10,41,'','No access points are visible since morning.',ME),
  make(1020,'Overflowing bins near food counter','Sanitation & Housekeeping','Main Canteen','Medium','Resolved',4,9,'Housekeeping','Bins are not cleared after lunch.'),
  make(1021,'Broken chairs in seminar room','Furniture & Infrastructure','Management Block, Room 105','Low','Submitted',8,3,'','Four chairs have loose backrests.','Dr. Meera Iyer','Faculty'),
  make(1022,'AC not cooling in Computer Lab 3','Electrical','Science Block, Floor 2, Room 204','Medium','Resolved',2,7,'Electrical','Lab gets very warm in afternoons.','R. Fernandes','Staff'),
  make(1023,'Damaged railing on staircase','Furniture & Infrastructure','Hostel Block C, East Stairs','Critical','In Progress',10,18,'Civil','Railing is detached at the second landing.'),
]
