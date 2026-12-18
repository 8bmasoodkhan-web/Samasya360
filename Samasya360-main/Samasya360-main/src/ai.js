// Built-in classifier (works offline). If /api/analyze is deployed with an API key, Gemini refines it.
export const TEAM_FOR = { Electrical:'Electrical', Plumbing:'Plumbing', 'IT & Network':'IT', 'Sanitation & Housekeeping':'Housekeeping', 'Furniture & Infrastructure':'Civil', Other:'Campus Administration' }
const RULES = {
  Electrical: 'fan|lights?|tubelight|bulb|ac|a/c|air ?condition\\w*|cool(ing)?|power|electric\\w*|switch\\w*|socket|wir(e|es|ing)|spark\\w*|lift|elevator|bijli|pankha|पंखा|बिजली|बत्ती|लाइट|वीज|दिवा',
  Plumbing: 'leak\\w*|pipes?|taps?|faucet|water|drain\\w*|flush\\w*|sink|basin|tank|sewage|paani|pani|nal|पानी|पाणी|नल|नळ|गळती',
  'IT & Network': 'wi-?fi|internet|network|router|lan|computers?|pcs?|laptop|login|server|projector|printer|software|keyboard|mouse|monitor|smart ?board|इंटरनेट|प्रोजेक्टर|संगणक|कंप्यूटर',
  'Sanitation & Housekeeping': 'dirty|dust\\w*|garbage|trash|waste|bins?|dustbin|toilet|washroom|unclean|clean\\w*|smell\\w*|stink\\w*|pest|mosquito\\w*|cockroach\\w*|rats?|kachra|कचरा|गंदा|घाण|स्वच्छता',
  'Furniture & Infrastructure': 'chairs?|desks?|bench\\w*|tables?|doors?|windows?|glass|railing|crack\\w*|stairs?|staircase|ceiling|wall|floor tiles?|roof|cupboard|black ?board|कुर्सी|खुर्ची|दरवाजा|खिड़की|भिंत|दीवार',
}
const boundary = p => new RegExp(`(?<![\\p{L}\\p{N}])(?:${p})(?![\\p{L}\\p{M}\\p{N}])`, 'giu')
const CRITICAL = boundary('fire|smoke|spark\\w*|exposed wires?|live wire|short circuit|flood\\w*|collaps\\w*|falling|injur\\w*|unsafe|gas (smell|leak)|electric shock|आग|धुआं|धूर')
const HIGH = boundary('not working|broken|leak\\w*|overflow\\w*|no water|no power|outage|down|blocked|urgent|danger\\w*|damaged|kharab|खराब|टूट\\w*|बंद')

export function analyseLocal(text) {
  const scores = Object.entries(RULES).map(([c, p]) => [c, new Set((text.toLowerCase().match(boundary(p)) || [])).size]).sort((a, b) => b[1] - a[1])
  const [category, score] = scores[0][1] ? scores[0] : ['Other', 0]
  const critical = !!text.match(CRITICAL), high = !!text.match(HIGH)
  const priority = critical ? 'Critical' : high ? 'High' : score ? 'Medium' : 'Low'
  const reason = !text.trim() ? 'Type a title or description to get suggestions.' : critical ? 'Safety risk wording found. Alert campus security too.' : score ? `Looks like a ${category.toLowerCase()} issue.` : 'Add what is broken (for example fan, tap or Wi-Fi).'
  return { category, priority, team: TEAM_FOR[category], reason, confidence: !text.trim() ? 0 : score ? Math.min(95, 62 + score * 11) : 30, source: 'Built-in smart match' }
}

export async function analyseRemote(text, signal) {
  const r = await fetch('/api/analyze', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ text }), signal })
  if (!r.ok) throw new Error('unavailable')
  const d = await r.json()
  if (!TEAM_FOR[d.category] || !['Low','Medium','High','Critical'].includes(d.priority)) throw new Error('bad reply')
  return { category:d.category, priority:d.priority, team:TEAM_FOR[d.category], reason:String(d.reason || ''), confidence:Math.round(Math.max(0, Math.min(100, +d.confidence || 80))), source:'Gemini AI' }
}
