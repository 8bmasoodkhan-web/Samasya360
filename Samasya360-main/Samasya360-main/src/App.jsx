import { useEffect, useMemo, useState } from 'react'
import { Zap, Droplets, Wifi, Trash2, Armchair, HelpCircle, ThumbsUp, X, Check, MapPin, Building2, Sparkles, Mic, Video, QrCode, TrendingUp, AlertTriangle, ShieldCheck, ArrowRight, ClipboardList, Wrench, Download, WandSparkles } from 'lucide-react'
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react'
import { analyseLocal, analyseRemote, TEAM_FOR } from './ai'
import { STATUSES, CATEGORIES, PRIORITIES, TEAMS, ME, SEED } from './data'

const KEY = 'campus-complaints-v1'
const ICONS = [Zap, Droplets, Wifi, Trash2, Armchair, HelpCircle]
const TONE = {
  Submitted: 'bg-gray-100 text-gray-700', Assigned: 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-amber-100 text-amber-800', Resolved: 'bg-emerald-100 text-emerald-700',
  Low: 'bg-slate-100 text-slate-700', Medium: 'bg-blue-100 text-blue-700',
  High: 'bg-orange-100 text-orange-700', Critical: 'bg-red-100 text-red-700',
}
const Badge = ({ v }) => <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${TONE[v] || 'bg-violet-100 text-violet-700'}`}>{v}</span>
const when = d => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || SEED } catch { return SEED } }
const Select = ({ label, options, ...p }) => <label className="block text-sm font-medium">{label}<select className="field" {...p}>{options.map(o => <option key={o}>{o}</option>)}</select></label>
const similar = (a,b) => {
  const words = x => new Set(x.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 3))
  const aa=words(`${a.title} ${a.location} ${a.category}`), bb=words(`${b.title} ${b.location} ${b.category}`)
  const overlap=[...aa].filter(x=>bb.has(x)).length
  return a.location.toLowerCase()===b.location.toLowerCase() && (a.category===b.category || overlap>=2)
}

export default function App() {
  const [items, setItems] = useState(load)
  const [admin, setAdmin] = useState(false)
  const [page, setPage] = useState(() => new URLSearchParams(window.location.search).get('report') === '1' ? 'Report issue' : 'Dashboard')
  const [openId, setOpenId] = useState(null)
  const [toast, setToast] = useState('')
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { setToast('Browser storage is full. Recent changes may be lost on reload.') } }, [items])
  useEffect(() => { const sync=e=>e.key===KEY&&setItems(load()); window.addEventListener('storage',sync); return()=>window.removeEventListener('storage',sync) }, [])
  useEffect(() => { if(!toast)return; const t=setTimeout(()=>setToast(''),3500); return()=>clearTimeout(t) }, [toast])
  const patch=(id,fn)=>setItems(list=>list.map(c=>c.id===id?{...c,...fn(c)}:c))
  const vote=c=>patch(c.id,x=>({voted:!x.voted,votes:x.votes+(x.voted?-1:1)}))
  const submit=data=>{
    const id=`CMP-${Math.max(1023,...items.map(c=>+c.id.slice(4)))+1}`, at=new Date().toISOString()
    const matches=items.filter(x=>similar({...data},x))
    setItems([{...data,id,at,status:'Submitted',votes:0,voted:false,team:data.team||'',tech:'',note:'',proof:'',verified:false,duplicateOf:matches[0]?.id||'',comments:[],log:[{at,text:`Complaint submitted. Smart suggestion: ${data.category}, ${data.priority}, routed to ${data.team||'Campus Administration'}.`}]},...items])
    setToast(matches.length?`Complaint submitted. Possible duplicate of ${matches[0].id}.`:`Complaint ${id} submitted`)
    setPage('Complaints'); setOpenId(id)
  }
  const pages=admin?['Dashboard','Complaints','QR codes','Campus insights']:['Dashboard','Complaints','Report issue','QR codes','Campus insights']
  const open=items.find(c=>c.id===openId)
  return <div className="app min-h-screen text-slate-900">
    <header className="sticky top-0 z-10 topbar shadow-lg"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
      <b className="flex items-center gap-2 text-lg tracking-tight text-indigo-800"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md"><Building2 size={19}/></span><span>SAMASYA<span className="text-violet-600">360</span></span></b>
      <span className="hidden text-xs text-slate-500 sm:block">Every Problem Deserves a Solution.</span>
      <div className="flex rounded-lg bg-slate-100 p-1 text-sm">{['Student / Staff','Admin'].map((r,i)=><button key={r} onClick={()=>{setAdmin(!!i);setPage('Dashboard');setOpenId(null)}} className={`rounded-md px-3 py-1 ${admin===!!i?'bg-indigo-600 text-white':''}`}>{r}</button>)}</div>
      <nav className="flex w-full flex-wrap gap-1 text-sm font-medium">{pages.map(p=><button key={p} onClick={()=>setPage(p)} className={`rounded-lg px-3 py-1.5 ${page===p?'bg-indigo-50 text-indigo-700':'text-slate-600'}`}>{p}</button>)}</nav>
    </div></header>
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      {page==='Dashboard'&&<Dashboard items={items} onOpen={setOpenId}/>}
      {page==='Complaints'&&<List items={items} admin={admin} onOpen={setOpenId} vote={vote}/>}
      {page==='Report issue'&&<Report onSubmit={submit} onError={setToast}/>}
      {page==='Campus insights'&&<Insights items={items}/>}{page==='QR codes'&&<QRCodes/>}
    </main>
    {open&&<Drawer key={open.id} c={open} admin={admin} patch={patch} vote={vote} notify={setToast} close={()=>setOpenId(null)} items={items}/>}
    {toast&&<div role="status" className="fixed bottom-4 left-4 right-4 z-30 rounded-lg bg-slate-900 p-3 text-sm text-white sm:left-auto">{toast}</div>}
  </div>
}

function Dashboard({items,onOpen}) {
  const count=(k,v)=>items.filter(c=>c[k]===v).length
  const urgent=items.filter(c=>['High','Critical'].includes(c.priority)&&c.status!=='Resolved')
  const duplicates=items.filter(c=>c.duplicateOf)
  const kpis=[['Total complaints',items.length],['Pending / open',count('status','Submitted')+count('status','Assigned')],['In progress',count('status','In Progress')],['Resolved',count('status','Resolved')]]
  const chart=(title,key,names)=><section className="card space-y-2"><h2 className="font-semibold">{title}</h2>{names.map(n=><div key={n} className="text-sm"><div className="flex justify-between"><span>{n}</span><b>{count(key,n)}</b></div><div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-gradient-to-r from-indigo-500 to-violet-500" style={{width:`${count(key,n)/(items.length||1)*100}%`}}/></div></div>)}</section>
  return <div className="space-y-4">
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 p-6 text-white shadow-xl shadow-indigo-900/10 sm:p-8"><div className="absolute -right-10 -top-16 h-56 w-56 rounded-full border-[28px] border-white/10"/><div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-violet-400/20 blur-2xl"/><div className="relative"><p className="flex items-center gap-2 text-sm font-semibold text-indigo-100"><Sparkles size={16}/> AI-POWERED CAMPUS ISSUE RESOLUTION</p><h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Every problem deserves a solution.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100">One simple place to report campus issues, follow progress and verify real fixes — powered by smart issue intelligence.</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">Smart routing</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">Duplicate detection</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">Verified resolution</span></div></div></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{kpis.map(([l,n],i)=><div key={l} className={`kpi kpi-${i} rounded-2xl p-4 shadow-sm `}><p className="text-sm font-bold">{l}</p><p className="mt-2 text-4xl font-extrabold">{n}</p></div>)}</div>
    <div className="grid gap-4 md:grid-cols-2">{chart('Status breakdown','status',STATUSES)}{chart('By category','category',CATEGORIES)}</div>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card"><h2 className="flex items-center gap-2 font-semibold"><AlertTriangle size={17} className="text-orange-500"/>Priority attention</h2>{urgent.length?urgent.slice(0,5).map(c=><button key={c.id} onClick={()=>onOpen(c.id)} className="flex w-full items-center justify-between gap-2 border-b py-3 text-left text-sm"><span><b>{c.title}</b><span className="block text-slate-500">{c.location}</span></span><Badge v={c.priority}/></button>):<p className="py-3 text-sm text-slate-500">No open high-priority issues.</p>}</section>
      <section className="card"><h2 className="flex items-center gap-2 font-semibold"><Sparkles size={17} className="text-violet-600"/>AI campus pulse</h2><p className="mt-3 text-sm text-slate-600">{duplicates.length} complaint(s) linked to possible duplicates.</p><p className="mt-2 text-sm text-slate-600">{items.filter(c=>c.status==='Resolved'&&!c.verified).length} resolved issue(s) awaiting student verification.</p><p className="mt-2 text-sm text-slate-600">{items.filter(c=>c.priority==='Critical'&&c.status!=='Resolved').length} critical issue(s) need attention.</p></section>
    </div>
  </div>
}

function List({items,admin,onOpen,vote}) {
  const [f,setF]=useState({q:'',status:'All',category:'All',priority:'All',mine:false})
  const shown=items.filter(c=>`${c.id} ${c.title} ${c.location} ${c.description}`.toLowerCase().includes(f.q.trim().toLowerCase())&&['status','category','priority'].every(k=>f[k]==='All'||c[k]===f[k])&&(admin||!f.mine||c.reporter===ME))
  return <div className="space-y-3"><div className="grid gap-2 sm:grid-cols-4"><label className="text-sm font-medium">Search<input className="field" placeholder="Ticket ID or keyword" value={f.q} onChange={e=>setF({...f,q:e.target.value})}/></label>{[['status',STATUSES],['category',CATEGORIES],['priority',PRIORITIES]].map(([k,o])=><Select key={k} label={k[0].toUpperCase()+k.slice(1)} options={['All',...o]} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}</div>
    {!admin&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.mine} onChange={e=>setF({...f,mine:e.target.checked})}/>Only my complaints ({ME})</label>}
    {!shown.length&&<p className="card text-sm">No complaints match. Clear the search or filters to see more.</p>}
    <div className="grid gap-3 md:grid-cols-2">{shown.map(c=>{const Icon=ICONS[CATEGORIES.indexOf(c.category)];return <article key={c.id} className="card space-y-2"><div className="flex justify-between text-xs text-slate-500"><span>{c.id}, {when(c.at)}</span><Badge v={c.status}/></div><button onClick={()=>onOpen(c.id)} className="flex items-start gap-2 text-left font-semibold hover:text-indigo-700"><span className={`cat cat-${CATEGORIES.indexOf(c.category)}`}><Icon size={18}/></span>{c.title}</button><p className="flex items-center gap-1 text-sm text-slate-600"><MapPin size={14}/>{c.location}</p><div className="flex flex-wrap items-center gap-2"><Badge v={c.priority}/><span className="text-xs text-slate-500">{c.category}</span>{c.duplicateOf&&<Badge v="Possible duplicate"/>}<button disabled={admin} onClick={()=>vote(c)} className={`ml-auto flex items-center gap-1 rounded-lg border px-2 py-1 text-sm ${c.voted&&!admin?'border-indigo-600 text-indigo-700':'border-slate-200'}`}><ThumbsUp size={14}/>Me too {c.votes}</button></div></article>})}</div>
  </div>
}

function Report({onSubmit,onError}) {
  const params=new URLSearchParams(window.location.search), qrLocation=params.get('location')||params.get('room')||''
  const [d,setD]=useState({title:'',category:'Other',location:qrLocation,priority:'Medium',description:'',image:'',mediaName:'',reporter:ME,role:'Student',language:'English'})
  const [listening,setListening]=useState(false)
  const text=`${d.title} ${d.description}`.trim()
  const [remote,setRemote]=useState(null), [touched,setTouched]=useState({})
  useEffect(()=>{if(text.length<12)return;const c=new AbortController();const t=setTimeout(()=>analyseRemote(text,c.signal).then(r=>setRemote({...r,text})).catch(()=>{}),900);return()=>{clearTimeout(t);c.abort()}},[text])
  const ai=useMemo(()=>remote?.text===text?remote:analyseLocal(text),[text,remote])
  const category=touched.category?d.category:ai.category, priority=touched.priority?d.priority:ai.priority
  const choose=k=>({value:k==='category'?category:priority,onChange:e=>{setD({...d,[k]:e.target.value});setTouched({...touched,[k]:true})}})
  const bind=k=>({value:d[k],onChange:e=>setD({...d,[k]:e.target.value})})
  const voice=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return onError('Voice input is not supported in this browser. Try Chrome.');const rec=new SR();rec.lang=({English:'en-IN',Hindi:'hi-IN',Marathi:'mr-IN'})[d.language];rec.interimResults=false;rec.onstart=()=>setListening(true);rec.onend=()=>setListening(false);rec.onerror=()=>{setListening(false);onError('Could not capture voice. Please try again.')};rec.onresult=e=>setD(x=>({...x,description:(x.description+' '+e.results[0][0].transcript).trim()}));rec.start()}
  const pick=e=>{const file=e.target.files?.[0];if(!file)return;if(file.type.startsWith('image/')){const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const scale=Math.min(1,900/Math.max(img.width,img.height));const cv=Object.assign(document.createElement('canvas'),{width:img.width*scale,height:img.height*scale});cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);setD(x=>({...x,image:cv.toDataURL('image/jpeg',.68),mediaName:file.name}));URL.revokeObjectURL(url)};img.onerror=()=>onError('Could not read this image.');img.src=url}else setD(x=>({...x,image:'',mediaName:file.name}))}
  const send=e=>{e.preventDefault();if(['title','location','description','reporter'].some(k=>!d[k].trim()))return onError('Fill in all required fields.');onSubmit({...d,category,priority,team:TEAM_FOR[category],aiSuggestion:ai})}
  const input=(label,k,ph)=><label className="block text-sm font-semibold text-slate-700">{label}<input required className="field" placeholder={ph} {...bind(k)}/></label>
  return <div className="mx-auto max-w-4xl space-y-5">
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 p-6 text-white shadow-xl shadow-indigo-900/10 sm:p-8"><div className="flex items-center gap-2 text-sm font-semibold text-indigo-100"><ClipboardList size={17}/> CAMPUS SUPPORT DESK</div><h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Report an issue.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">Tell us what's happening on campus. Our smart assistant suggests the right category, urgency and department so your report reaches the right team.</p><div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-white/15 px-3 py-1.5">01 · Describe</span><span className="rounded-full bg-white/15 px-3 py-1.5">02 · Smart review</span><span className="rounded-full bg-white/15 px-3 py-1.5">03 · Track resolution</span></div></div>
    <form onSubmit={send} className="grid gap-5 rounded-3xl border border-white bg-white/95 p-5 shadow-xl shadow-slate-900/5 sm:grid-cols-2 sm:p-7">
      {qrLocation&&<div className="sm:col-span-2 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100"><QrCode/></span><span><b>Location detected from QR code</b><span className="block text-emerald-700">{qrLocation}</span></span></div>}
      <div className="sm:col-span-2">{input('Issue title','title','e.g. Ceiling fan is not working in Room 204')}</div><div>{input('Building and room','location','e.g. Academic Block, Room 204')}</div><Select label="Your role" options={['Student','Faculty','Staff']} {...bind('role')}/>
      <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">Describe the problem<textarea required rows="4" className="field" placeholder="What happened? When did you notice it? Is anyone affected?" {...bind('description')}/></label>
      <div className="flex flex-wrap items-end gap-2 sm:col-span-2"><div className="min-w-40 flex-1"><Select label="Voice language" options={['English','Hindi','Marathi']} {...bind('language')}/></div><button type="button" onClick={voice} className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100"><Mic size={16}/>{listening?'Listening...':'Speak description'}</button></div>
      <div className="sm:col-span-2 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2 text-sm font-extrabold text-violet-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-violet-700 shadow-sm"><WandSparkles size={18}/></span> SAMASYA Smart Suggestions</div><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700">{ai.source}</span></div><p className="mt-3 text-xs leading-5 text-violet-800">Category and priority fill in as you type. Change them below if they look wrong.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3"><div className="rounded-xl bg-white p-3"><span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Category</span><p className="mt-1 font-bold text-slate-900">{ai.category}</p></div><div className="rounded-xl bg-white p-3"><span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Suggested urgency</span><p className="mt-1"><Badge v={ai.priority}/></p></div><div className="rounded-xl bg-white p-3"><span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Route to</span><p className="mt-1 font-bold text-slate-900">{ai.team}</p></div></div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-violet-900"><span>{ai.reason}</span><b className="shrink-0">{ai.confidence}% match</b></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-violet-500 transition-all" style={{width:`${ai.confidence}%`}}/></div><button type="button" onClick={()=>{setTouched({});onError('Suggestions applied to category and priority.')}} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800">Use suggestions <ArrowRight size={14}/></button><p className="mt-2 text-[10px] text-violet-700">When Gemini AI is switched on, your title and description are sent to Google for analysis.</p></div>
      <Select label="Category (you can change this)" options={CATEGORIES} {...choose('category')}/><Select label="Priority (you can change this)" options={PRIORITIES} {...choose('priority')}/>{input('Your name','reporter','Enter your name')}
      <label className="block text-sm font-semibold text-slate-700">Photo or video evidence<input type="file" accept="image/*,video/*" onChange={pick} className="field"/>{d.mediaName&&<p className="mt-1 text-xs text-slate-500">Selected: {d.mediaName}</p>}</label>{d.image&&<img src={d.image} alt="Issue preview" className="max-h-52 rounded-2xl object-contain sm:col-span-2"/>}
      <button className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl sm:col-span-2">Submit complaint <ArrowRight size={17}/></button>
    </form></div>
}

function QRCodes() {
  const locations=['Academic Block, Room 101','Academic Block, Room 204','Computer Lab 1','Computer Lab 2','Central Library','Main Canteen','Girls Washroom, Academic Block','Boys Washroom, Academic Block','Seminar Hall','Hostel Block A']
  const [location,setLocation]=useState(locations[0]),[custom,setCustom]=useState('')
  const [baseUrl,setBaseUrl]=useState(()=>{const {origin,hostname,pathname}=window.location;return ['localhost','127.0.0.1'].includes(hostname)&&__LAN_URL__?__LAN_URL__.replace(/:\d+$/,`:${window.location.port}`)+pathname:origin+pathname})
  const local=/\/\/(localhost|127\.0\.0\.1)/.test(baseUrl)
  const active=custom.trim()||location
  const target=`${baseUrl.trim().replace(/\/$/,'')}?report=1&location=${encodeURIComponent(active)}`
  const download=()=>{const svg=document.getElementById('samasya-location-qr');if(!svg)return;const data=new XMLSerializer().serializeToString(svg);const blob=new Blob([data],{type:'image/svg+xml;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`SAMASYA360-${active.replace(/[^a-z0-9]+/gi,'-')}-QR.svg`;a.click();URL.revokeObjectURL(url)}
  const png=()=>{const a=document.createElement('a');a.href=document.getElementById('qr-png').toDataURL('image/png');a.download=`SAMASYA360-${active.replace(/[^a-z0-9]+/gi,'-')}-QR.png`;a.click()}
  return <div className="space-y-5"><div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 p-6 text-white shadow-xl sm:p-8"><div className="flex items-center gap-2 text-sm font-semibold text-indigo-200"><QrCode size={18}/> SMART CAMPUS ACCESS</div><h1 className="mt-3 text-3xl font-extrabold">One scan. One clear report.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">Generate a unique QR code for every classroom, lab or facility. Students scan it with their phone camera and the report form opens with the location already filled in.</p></div>
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]"><section className="rounded-3xl border border-white bg-white p-5 shadow-lg sm:p-6"><h2 className="text-lg font-extrabold">Create a location QR code</h2><p className="mt-1 text-sm text-slate-500">Choose a campus location or enter a custom one.</p><label className="mt-5 block text-sm font-semibold text-slate-700">Campus location<select className="field" value={location} onChange={e=>{setLocation(e.target.value);setCustom('')}}>{locations.map(x=><option key={x}>{x}</option>)}</select></label><label className="mt-4 block text-sm font-semibold text-slate-700">Or enter a custom location<input className="field" value={custom} onChange={e=>setCustom(e.target.value)} placeholder="e.g. Electronics Lab, Room 305"/></label><label className="mt-4 block text-sm font-semibold text-slate-700">Website address used in the QR<input className="field" value={baseUrl} onChange={e=>setBaseUrl(e.target.value)} placeholder="https://your-college-project-site.com"/><span className="mt-1 block text-xs font-normal text-slate-500">Use your deployed website URL, or your laptop’s network URL for phone testing. A localhost QR will only open on the same device.</span></label><div className="mt-5 rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">QR destination</p><p className="mt-1 break-all text-xs text-indigo-700">{target}</p></div><button onClick={download} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"><Download size={16}/> SVG</button><button onClick={png} className="btn ml-2 mt-5">Download PNG</button><button onClick={()=>window.print()} className="btn ml-2 mt-5">Print poster</button>{local&&<p role="alert" className="mt-3 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">This address only works on this computer. Deploy the site, or enter your network address, before printing.</p>}</section>
    <section id="poster" className="flex flex-col items-center justify-center rounded-3xl border border-indigo-100 bg-gradient-to-b from-indigo-50 to-white p-6 text-center shadow-lg"><div className="rounded-2xl bg-white p-4 shadow-md"><QRCodeSVG id="samasya-location-qr" value={target} size={220} level="M" marginSize={4}/><QRCodeCanvas id="qr-png" value={target} size={1024} level="M" marginSize={4} style={{display:'none'}}/></div><h3 className="mt-4 font-extrabold text-slate-900">SAMASYA360</h3><p className="mt-1 text-sm font-semibold text-indigo-700">{active}</p><p className="mt-2 text-xs text-slate-500">Scan to report an issue at this location</p></section></div>
    <section className="rounded-3xl border border-white bg-white p-5 shadow-lg"><h2 className="font-extrabold">How to deploy QR codes around campus</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{[['01','Generate','Choose the exact classroom, lab or facility.'],['02','Print & place','Download the QR and display it near the room entrance.'],['03','Scan & report','Students scan it; the issue form opens with the location pre-filled.']].map(([n,t,d])=><div key={n} className="rounded-2xl bg-slate-50 p-4"><span className="text-xs font-extrabold text-violet-600">{n}</span><h3 className="mt-2 font-bold">{t}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{d}</p></div>)}</div></section></div>
}

function Insights({items}) {
  const locations=Object.entries(items.reduce((a,c)=>{a[c.location]=(a[c.location]||0)+1;return a},{})).sort((a,b)=>b[1]-a[1])
  const recurring=items.filter(c=>locations.find(([loc,n])=>loc===c.location&&n>1))
  return <div className="space-y-4"><div><h1 className="text-xl font-bold">Campus problem intelligence</h1><p className="text-sm text-slate-500">Location clusters, recurring issues and maintenance signals from demo complaint data.</p></div>
    <section className="card"><h2 className="mb-3 flex items-center gap-2 font-semibold"><MapPin size={17}/>Campus problem heatmap</h2><div className="grid gap-2 sm:grid-cols-2">{locations.map(([loc,n])=><div key={loc} className="rounded-lg border p-3"><div className="flex justify-between gap-2 text-sm"><b>{loc}</b><Badge v={n>=3?'High':n===2?'Medium':'Low'}/></div><div className="mt-2 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${n>=3?'bg-red-500':n===2?'bg-amber-500':'bg-indigo-500'}`} style={{width:`${n/Math.max(1,locations[0]?.[1]||1)*100}%`}}/></div><p className="mt-1 text-xs text-slate-500">{n} report(s)</p></div>)}</div></section>
    <section className="card"><h2 className="mb-2 flex items-center gap-2 font-semibold"><TrendingUp size={17}/>Predictive maintenance signals</h2>{recurring.length?recurring.map(c=><p key={c.id} className="border-b py-2 text-sm"><b>{c.location}</b> has repeat reports. Consider a preventive inspection of {c.category.toLowerCase()} facilities.</p>):<p className="text-sm text-slate-500">No repeated location patterns yet. More reports will reveal maintenance trends.</p>}</section>
    <section className="card"><h2 className="mb-2 font-semibold">Duplicate complaint groups</h2>{items.filter(c=>c.duplicateOf).length?items.filter(c=>c.duplicateOf).map(c=><p key={c.id} className="py-1 text-sm">{c.id} may be related to <b>{c.duplicateOf}</b> at {c.location}.</p>):<p className="text-sm text-slate-500">No duplicate groups detected yet.</p>}</section>
  </div>
}

function Drawer({c,admin,patch,vote,notify,close,items}) {
  const [a,setA]=useState({status:c.status,team:c.team,tech:c.tech,note:c.note})
  const [text,setText]=useState('')
  const step=STATUSES.indexOf(c.status)
  const bind=k=>({value:a[k],onChange:e=>setA({...a,[k]:e.target.value})})
  const save=()=>{if(a.status!=='Submitted'&&!a.team)return notify('Choose a team first.');if(a.status==='Resolved'&&!a.note.trim())return notify('Add a resolution / proof-of-fix note.');const msg=`Status: ${a.status}. Team: ${a.team||'none'}${a.tech?`, ${a.tech}`:''}.${a.note?` Note: ${a.note}`:''}`;patch(c.id,x=>({...a,log:[...x.log,{at:new Date().toISOString(),text:msg}]}));notify(`${c.id} updated`)}
  const comment=e=>{e.preventDefault();if(!text.trim())return;patch(c.id,x=>({comments:[...x.comments,{at:new Date().toISOString(),by:admin?'Admin':ME,text:text.trim()}]}));setText('')}
  const verify=()=>{patch(c.id,x=>({verified:true,log:[...x.log,{at:new Date().toISOString(),text:'Student confirmed that the reported issue is resolved.'}]}));notify('Resolution verified. Thank you!')}
  const proof=e=>{const f=e.target.files?.[0];if(!f)return;patch(c.id,x=>({proof:f.name,log:[...x.log,{at:new Date().toISOString(),text:`Staff uploaded resolution evidence: ${f.name}`}]}));notify('Resolution evidence recorded')}
  const related=items.filter(x=>x.id!==c.id&&similar(c,x))
  return <div className="fixed inset-0 z-20 flex justify-end bg-slate-900/40" onClick={close}><aside onClick={e=>e.stopPropagation()} className="h-full w-full max-w-md space-y-4 overflow-y-auto bg-slate-50 p-4">
    <div className="flex justify-between"><span className="text-sm text-slate-500">{c.id}</span><button aria-label="Close" onClick={close}><X/></button></div>
    <div><h2 className="text-lg font-bold">{c.title}</h2><p className="text-sm text-slate-600">{c.location}. Reported by {c.reporter} ({c.role}).</p></div>
    <div className="flex flex-wrap gap-2"><Badge v={c.priority}/><Badge v={c.status}/>{!admin&&<button onClick={()=>vote(c)} className="ml-auto text-sm text-indigo-700">{c.voted?'Remove my vote':'Me too'} ({c.votes})</button>}</div>
    <p className="text-sm">{c.description}</p>{c.image&&<img src={c.image} alt="Reported issue" className="rounded-lg"/>}
    {c.mediaName&&<p className="text-xs text-slate-500">Attached media: {c.mediaName}</p>}
    {c.duplicateOf&&<p className="rounded-lg bg-violet-50 p-3 text-sm text-violet-800"><Sparkles className="mr-1 inline" size={15}/>Possible duplicate of {c.duplicateOf}. Reports at the same location may be grouped by staff.</p>}
    {related.length>0&&<p className="text-xs text-slate-500">Related reports at this location: {related.map(x=>x.id).join(', ')}</p>}
    <ol className="grid grid-cols-4 text-center text-xs">{['Submitted','Assigned','In progress','Resolved'].map((s,i)=><li key={s}><span className={`mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full ${i<=step?'bg-indigo-600 text-white':'bg-slate-200'}`}>{i<=step?<Check size={14}/>:i+1}</span>{s}</li>)}</ol>
    {c.team&&<p className="text-sm">Assigned to {c.team} team{c.tech&&`, ${c.tech}`}</p>}
    {c.status==='Resolved'&&<section className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm"><h3 className="flex items-center gap-2 font-semibold text-emerald-800"><ShieldCheck size={16}/>Resolution evidence</h3><p>{c.note||'Staff marked this issue as resolved.'}</p>{c.proof&&<p className="text-xs">Evidence file: {c.proof}</p>}{!admin&&!c.verified&&<button onClick={verify} className="rounded-lg bg-emerald-700 px-3 py-2 font-semibold text-white">Confirm issue is fixed</button>}{c.verified&&<p className="font-semibold text-emerald-800">Student verified this resolution ✓</p>}</section>}
    {admin&&<section className="card space-y-2"><h3 className="font-semibold">Staff resolution panel</h3><Select label="Status" options={STATUSES} {...bind('status')}/><label className="block text-sm font-medium">Department<select className="field" {...bind('team')}><option value="">Unassigned</option>{TEAMS.map(t=><option key={t}>{t}</option>)}</select></label><label className="block text-sm font-medium">Assigned technician<input className="field" {...bind('tech')}/></label><label className="block text-sm font-medium">Resolution note<textarea className="field" {...bind('note')}/></label><label className="block text-sm font-medium">Upload proof photo<input type="file" accept="image/*" onChange={proof} className="field"/></label><button onClick={save} className="btn w-full">Save changes</button></section>}
    <section className="card text-sm"><h3 className="font-semibold">Activity log</h3>{c.log.map((l,i)=><p key={i} className="mt-2">{l.text}<span className="block text-xs text-slate-500">{when(l.at)}</span></p>)}</section>
    <section className="card text-sm"><h3 className="font-semibold">Comments</h3>{!c.comments.length&&<p className="mt-2 text-slate-500">No comments yet.</p>}{c.comments.map((m,i)=><p key={i} className="mt-2"><b>{m.by}:</b> {m.text}<span className="block text-xs text-slate-500">{when(m.at)}</span></p>)}{(admin||c.reporter===ME)?<form onSubmit={comment} className="mt-2 flex items-end gap-2"><input aria-label="Comment" className="field" value={text} onChange={e=>setText(e.target.value)}/><button className="btn">Send</button></form>:<p className="mt-2 text-xs text-slate-500">Only the reporter and admin can comment.</p>}</section>
  </aside></div>
}
