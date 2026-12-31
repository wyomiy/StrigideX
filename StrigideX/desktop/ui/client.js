
(function(){
"use strict";
function mobileBrief(){
 const limit=new Date();limit.setHours(24,0,0,0);
 const tasks=V.tasks.filter(x=>!x.done&&x.due&&x.due<+limit&&proj(x.projectId)).sort((a,b)=>a.due-b.due);
 const open=new Map();
 for(const l of V.links)if(l.status==='unscreened')open.set(l.projectId,(open.get(l.projectId)||0)+1);
 const queue=V.projects.filter(p=>open.has(p.id));
 const recents=[...V.projects].sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));
 const link=(href,icon,label,sub)=>`<a href="#/${esc(href)}">${ic(icon,17)}<span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</span>${ic('cr',15)}</a>`;
 const section=(title,n,body)=>`<section><h2>${esc(title)}<span>${n}</span></h2>${body}</section>`;
 return section(dual('To screen','Perlu disaring'),queue.reduce((n,p)=>n+open.get(p.id),0),queue.slice(0,2).map(p=>link('screening/'+p.id,'checksq',p.name,open.get(p.id)+' '+t('pending'))).join('')||link('discover','search',t('findLit'),dual('Queue clear','Antrean kosong')))+
 section(dual('Due today & overdue','Hari ini & terlewat'),tasks.length,tasks.slice(0,3).map(x=>link('project/'+x.projectId+'?tab=tasks','cal',x.title,fmtD(x.due))).join('')||link('calendar','cal',dual('No tasks due','Tidak ada tenggat'),t('calendar')))+
 section(dual('Recent projects','Proyek terbaru'),recents.length,recents.slice(0,3).map(p=>link('project/'+p.id,'grid',p.name,fmtD(p.updatedAt||p.createdAt))).join('')||link('projects','grid',t('projects'),''))
}

const IS_WEB=false;
let offerInstall;
function installAction(container){
 if(!IS_WEB||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 const el=document.createElement('details');
 el.className='install34';
 el.innerHTML='<summary>Install app</summary><p role="status"></p>';
 const message=el.querySelector('p');
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 message.textContent=ios?'In Safari, use Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.':'Use the Install command in Chrome or Edge. On Android, look under Add to Home screen. On a Mac, use Safari → File → Add to Dock.';
 el.querySelector('summary').onclick=async e=>{
  if(!offerInstall||el.open)return;
  e.preventDefault();const prompt=offerInstall;offerInstall=null;
  try{await prompt.prompt();if((await prompt.userChoice).outcome==='accepted')el.hidden=true;else el.open=true}
  catch{el.open=true}
 };
 container.append(el)
}
if(IS_WEB){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offerInstall=e});
 window.addEventListener('appinstalled',()=>{offerInstall=null;document.querySelectorAll('.install34').forEach(n=>n.remove())})
}

/* ══════════════ 01 · UTILITIES ══════════════ */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'id'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const now=()=>Date.now(),DAY=864e5;
const deb=(f,ms)=>{let t;return function(){const a=arguments,c=this;clearTimeout(t);t=setTimeout(()=>f.apply(c,a),ms);};};
const thr=(f,ms)=>{let l=0;return function(){const t=now();if(t-l>=ms){l=t;f.apply(this,arguments);}};};
const idle=window.requestIdleCallback||(cb=>setTimeout(()=>cb({timeRemaining:()=>8}),1));
const fmtD=ts=>ts?new Date(ts).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'—';
const fmtDT=ts=>ts?new Date(ts).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const isoD=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const num=(n,d)=>Number.isFinite(n)?n.toFixed(d==null?2:d):'—';
const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const toks=s=>norm(s).split(' ').filter(w=>w.length>2);
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const csvC=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
const csvR=r=>r.map(x=>x.map(csvC).join(',')).join('\r\n');
const daysLeft=ts=>Math.ceil((ts-now())/DAY);
function dl(name,content,mime){const b=content instanceof Blob?content:new Blob([content],{type:mime||'text/plain;charset=utf-8'});
if(location.hostname==='appassets.androidplatform.net'){
if(b.size>11500000)return toast('Android export limit is 11 MB. Export smaller selections.','warning');
readF(b,'data').then(v=>{if(prompt('strigidex.native',JSON.stringify({cmd:'export',name,data:v.split(',')[1]}))!=='ok')toast('Could not start export','error')}).catch(()=>toast('Export failed','error'));return;}
const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
function copy(t){if(navigator.clipboard)return navigator.clipboard.writeText(t).then(()=>true).catch(()=>fb(t));return Promise.resolve(fb(t));
function fb(x){const a=document.createElement('textarea');a.value=x;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let o=false;try{o=document.execCommand('copy');}catch(e){}a.remove();return o;}}
const readF=(f,as)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('Read failed'));as==='data'?r.readAsDataURL(f):r.readAsText(f);});
function reveal(root){const els=$$('[data-reveal]',root||document);if(!els.length)return;
if(!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in'));return;}
const io=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{threshold:.12});
els.forEach(e=>io.observe(e));}
function kinetic(text){return '<span class="kinetic">'+String(text).split('').map((c,i)=>`<span style="animation-delay:${i*18}ms">${c===' '?'&nbsp;':esc(c)}</span>`).join('')+'</span>';}
/* ══════════════ 02 · ICONS ══════════════ */
const IC={home:'M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5z',
check:'M20 6L9 17l-5-5',checksq:'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
search:'M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z',
rocket:'M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
users:'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
cog:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M18 6L6 18M6 6l12 12',
cd:'M6 9l6 6 6-6',cl:'M15 18l-6-6 6-6',cr:'M9 18l6-6-6-6',cu:'M18 15l-6-6-6 6',
ar:'M5 12h14M12 5l7 7-7 7',au:'M12 19V5M5 12l7-7 7 7',ad:'M12 5v14M19 12l-7 7-7-7',
sun:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
moon:'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
cmd:'M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z',
down:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
upload:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8',
tag:'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8zM7 7h.01',
star:'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8l-6.2 3.2L7 14.2 2 9.3l6.9-1z',
trash:'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6',
undo:'M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13',
play:'M5 3l14 9-14 9z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
zi:'M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM11 8v6M8 11h6',
zo:'M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM8 11h6',
fit:'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3',
list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
panel:'M3 3h18v18H3zM15 3v18',
globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z',
link:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
alert:'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
spark:'M12 3l1.9 5.8L20 10l-5.8 1.9L12 18l-2.2-6.1L4 10l6.1-1.2zM19 15l.9 2.6L22 18l-2.1.7L19 21l-.9-2.3L16 18l2.1-.4z',
grip:'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',
edit:'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
eye:'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
eyeoff:'M17.9 17.9A10 10 0 0 1 12 20C5 20 1 12 1 12a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2m-6.7-1.1a3 3 0 1 1-4.2-4.2M1 1l22 22',
copy:'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
ext:'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
filter:'M22 3H2l8 9.5V19l4 2v-8.5z',
kbd:'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8',
help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
more:'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
refresh:'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15',
save:'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8',
note:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
circle:'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3',
folder:'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
bell:'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
archive:'M21 8v13H3V8M1 3h22v5H1zM10 12h4',
table:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
chart:'M3 3v18h18M7 16l4-6 4 3 5-8',
cards:'M4 6h11v14H4zM8 3h12v14',
lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
scale:'M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
hist:'M3 3v6h6M3.5 15a9 9 0 1 0 2.1-9.4L3 9M12 7v5l4 2',
network:'M12 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM20 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 10v4M12 14l-6 3M12 14l6 3',
tree:'M12 3v6M12 9H6v6M12 9h6v6M6 15v6M18 15v6M12 15v6',
chord:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4 8c6 2 10 6 12 12M20 8C14 10 10 14 8 20',
send:'M22 2L11 13M22 2l-7 20-4-9-9-4z',
target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
flask:'M9 2v6L4 20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L15 8V2M9 2h6M7 14h10',
bulb:'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z',
box:'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8'};
const ic=(n,s)=>`<svg viewBox="0 0 24 24" width="${s||16}" height="${s||16}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||IC.info}"/></svg>`;
const hydrate=r=>$$('[data-i]',r||document).forEach(e=>e.innerHTML=ic(e.dataset.i,e.dataset.s?+e.dataset.s:16));
const EMPTY=`<svg class="hero" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="60" cy="60" r="44" opacity=".25" stroke-dasharray="4 6"/><circle cx="60" cy="60" r="28" opacity=".4"/><circle cx="60" cy="60" r="8" fill="currentColor" opacity=".5" stroke="none"/><circle cx="90" cy="46" r="3.5" fill="currentColor" stroke="none"/><circle cx="34" cy="76" r="3" fill="currentColor" stroke="none"/><circle cx="76" cy="88" r="2.4" fill="currentColor" stroke="none"/><path d="M90 46L60 60 34 76M60 60l16 28" opacity=".4"/><path d="M100 20l1.5 4.2L106 26l-4.5 1.8L100 32l-1.5-4.2L94 26l4.5-1.8z" fill="currentColor" stroke="none" opacity=".6"/></svg>`;
/* ══════════════ 03 · STORAGE ══════════════ */
let IDB=null,MODE='local';
function openIDB(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));let done=false;
const r=indexedDB.open('strigidex'+accountScope,4);
r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('blobs'))d.createObjectStore('blobs');};
r.onsuccess=()=>{done=true;res(r.result);};r.onerror=()=>{done=true;rej(r.error);};r.onblocked=()=>{done=true;rej(new Error('blocked'));};
setTimeout(()=>{if(!done)rej(new Error('timeout'));},3500);});}
const ireq=(s,m,f)=>new Promise((res,rej)=>{const t=IDB.transaction(s,m),r=f(t.objectStore(s));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const lg=k=>{try{const v=localStorage.getItem('sx.'+accountScope+k);return v?JSON.parse(v):null;}catch(e){return null;}};
const ls=(k,v)=>{try{localStorage.setItem('sx.'+accountScope+k,JSON.stringify(v));return true;}catch(e){toast('Storage full — export a backup, then remove large PDFs.','error',8000);return false;}};
const sGet=k=>IDB?ireq('kv','readonly',o=>o.get(k)).catch(()=>lg(k)):Promise.resolve(lg(k));
const sSet=(k,v)=>{if(IDB)return ireq('kv','readwrite',o=>o.put(v,k)).catch(()=>ls(k,v));ls(k,v);return Promise.resolve();};
const bGet=k=>IDB?ireq('blobs','readonly',o=>o.get(k)).catch(()=>lg('b.'+k)):Promise.resolve(lg('b.'+k));
const bSet=(k,v)=>{if(IDB)return ireq('blobs','readwrite',o=>o.put(v,k));if(v.length>2.6e6)return Promise.reject(new Error('Without IndexedDB attachments are limited to ~2 MB.'));ls('b.'+k,v);return Promise.resolve();};
const bDel=k=>{if(IDB)return ireq('blobs','readwrite',o=>o.delete(k)).catch(()=>{});try{localStorage.removeItem('sx.'+accountScope+'b.'+k);}catch(e){}return Promise.resolve();};
/* ══════════════ 04 · DOMAIN ══════════════ */
const TYPES={paper:{l:'Research paper',c:'info',i:'file',h:90},review:{l:'Systematic review',c:'violet',i:'checksq',h:130},
scoping:{l:'Scoping review',c:'magenta',i:'globe',h:90},poster:{l:'Scientific poster',c:'teal',i:'grid',h:35},
video:{l:'Video / film',c:'warm',i:'play',h:50},essay:{l:'Essay / policy',c:'green',i:'edit',h:25},
case:{l:'Case report',c:'amber',i:'note',h:30},business:{l:'Innovation plan',c:'magenta',i:'rocket',h:60},
oral:{l:'Oral / debate',c:'teal',i:'users',h:25},infographic:{l:'Infographic / campaign',c:'live',i:'bulb',h:30},
other:{l:'Custom project',c:'live',i:'star',h:40}};
const SECTORS=[{id:'health',l:'Medicine & health',c:'teal'},{id:'methods',l:'Methods & evidence',c:'info'},
{id:'comm',l:'Communication',c:'warm'},{id:'data',l:'Data & AI',c:'live'},{id:'policy',l:'Policy & society',c:'violet'},
{id:'env',l:'Environment',c:'green'},{id:'edu',l:'Education',c:'amber'},{id:'other',l:'Other',c:'magenta'}];
const secOf=s=>SECTORS.find(x=>x.id===s)||SECTORS[7];
const CSSC=c=>getComputedStyle(document.documentElement).getPropertyValue('--'+c).trim()||'#F5B764';
const REASONS=['Wrong topic','Wrong study design','Wrong population','Wrong outcome','Duplicate report','Not primary research','Language','Full text unavailable','No abstract','Other'];
const ROB=['Randomisation process','Deviations from interventions','Missing outcome data','Measurement of outcome','Selection of reported result'];
const GRADE=['Risk of bias','Inconsistency','Indirectness','Imprecision','Publication bias'];
const DEF_SET={theme:'dark',motion:'full',lang:'en',left:1,right:1,perPage:25,email:'',notify:true,greet:true,blind:false,reviewer:'r1',auto:true,rank:true,
g:{scale:1,link:.55,labels:1,spin:.45,glow:.65,curve:.5,spread:1,dpr:2,grid:true,cluster:true}};
const DEF_PROF={name:'',handle:'researcher',headline:'Curious mind · learning research',inst:'',bio:'',interests:[],skills:[],
avatar:null,banner:'nebula',frame:'aurora',show:[],joined:now(),orcid:'',avail:'open',
vis:{bio:'members',interests:'members',skills:'members',show:'members',contact:'private'}};
function blank(){return{v:4,projects:[],refs:[],links:[],notes:[],tasks:[],searches:[],trash:[],views:[],cards:[],pages:[],
history:[],runs:[],opportunities:[],deliverables:[],
reviewers:[{id:'r1',name:'Reviewer 1'},{id:'r2',name:'Reviewer 2'}],
model:{pos:{},neg:{},np:0,nn:0},
profile:{...DEF_PROF,joined:now(),vis:{...DEF_PROF.vis}},settings:{...DEF_SET,g:{...DEF_SET.g}},read:[],first:false,usage:{req:0}};}
let V=null,saveT=0,dirtySave=false;
let writes=0,writeError=false,editing=false,changeId=0;
function commitVault(){
 dirtySave=false;writes++;
 const revision=changeId;
 const done=IDB?new Promise((resolve,reject)=>{
  const tx=IDB.transaction('kv','readwrite');
  tx.oncomplete=resolve;tx.onabort=reject;tx.objectStore('kv').put(V,'vault')
 }):Promise.resolve(ls('vault',V)).then(ok=>{if(!ok)throw Error('Storage full')});
 return done.then(()=>{
  writeError=false;
  if(revision===changeId)editing=false;
  pulseSave();deviceSync.schedule()
 }).catch(()=>{writeError=true;toast('Save failed. Keep this window open and export a backup.','error',10000)}).finally(()=>writes--)
}
function save(im){dirtySave=true;clearTimeout(saveT);if(im)commitVault();else saveT=setTimeout(commitVault,170)}
document.addEventListener('input',e=>{
 if(V&&!e.target.closest('#teamPage,.account')&&e.target.closest('#app')&&e.target.matches('input,textarea,[contenteditable]')){editing=true;changeId++}
},true);
addEventListener('beforeunload',e=>{if(dirtySave||writes||writeError){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirtySave){clearTimeout(saveT);commitVault()}});
function maintenance(){
 if(!IS_WEB)return;
 navigator.storage?.persist?.().catch(()=>{});
 const since=lg('backupReminder');
 if(!since)ls('backupReminder',Date.now());
 else if(Date.now()-since>604800000){
  toast(dual('Keep an offline backup of your work.','Simpan cadangan pekerjaan Anda.'),'info',18000,{label:dual('Back up','Cadangkan'),fn:()=>location.hash='#/settings'});
  ls('backupReminder',Date.now())
 }
}
function updates(){
 if(!IS_WEB||!('serviceWorker' in navigator))return;
 let activating=false,snapshot;
 const blocked=()=>!V||dirtySave||writes||writeError||editing||cloudBusy||!!document.querySelector('.mwrap,.dwrap,.pwrap,form:focus-within,#nbB')||!!document.activeElement?.matches('input,textarea,[contenteditable]');
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!activating)return;
  activating=false;
  if(!blocked()&&snapshot===changeId)location.reload();
  else toast('Update ready. Finish editing and reopen the app.','info',16000)
 });
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  function offer(){
   if(!reg.waiting||!navigator.serviceWorker.controller)return;
   if(!V){setTimeout(offer,2500);return}
   toast(dual('Update available','Pembaruan tersedia'),'info',120000,{label:dual('Reload','Muat ulang'),fn:()=>{
    if(blocked()){toast(dual('Finish saving and close editors first.','Selesaikan penyimpanan dan tutup editor.'),'warning');setTimeout(offer,5000);return}
    snapshot=changeId;activating=true;reg.waiting?.postMessage('activate')
   }})
  }
  function watch(w){if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')setTimeout(offer,100)})}
  offer();watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
  addEventListener('online',()=>reg.update().catch(()=>{}))
 }).catch(()=>console.warn('Offline installation unavailable'))
}

function pulseSave(){const s=$('#sync');if(!s)return;s.classList.add('save');$('#syncT').textContent=t('saved');clearTimeout(pulseSave._t);pulseSave._t=setTimeout(paintSync,900);}
function paintSync(){const s=$('#sync');if(!s)return;s.classList.remove('save');s.classList.toggle('off',!navigator.onLine);$('#syncT').textContent=navigator.onLine?t('local'):t('offline');}
const proj=id=>V.projects.find(p=>p.id===id),ref=id=>V.refs.find(r=>r.id===id);
const link=(p,r)=>V.links.find(l=>l.projectId===p&&l.refId===r);
const linksOf=p=>V.links.filter(l=>l.projectId===p);
const tasksOf=p=>V.tasks.filter(x=>x.projectId===p).sort((a,b)=>(a.order||0)-(b.order||0));
const notesOf=o=>V.notes.filter(n=>o.refId?n.refId===o.refId:(n.projectId===o.projectId&&!n.refId));
function canon(r){if(r.doi)return 'doi:'+String(r.doi).toLowerCase().replace(/^https?:\/\/doi\.org\//,'').trim();
if(r.pmid)return 'pmid:'+r.pmid;return (r.provider||'src')+':'+(r.nativeId||norm(r.title).slice(0,60)||uid());}
function hist(entity,id,before){V.history.unshift({id:uid(),entity,id,ts:now(),before:JSON.parse(JSON.stringify(before))});if(V.history.length>140)V.history.length=140;}
function guessSector(s){const x=norm(s);
if(/med|health|clinic|patient|sleep|disease|nurs|drug/.test(x))return 'health';
if(/method|review|prisma|grade|bias|stat|meta/.test(x))return 'methods';
if(/poster|video|communic|design|film|oral|campaign/.test(x))return 'comm';
if(/data|ai|comput|machine|soft|algorithm|model/.test(x))return 'data';
if(/policy|social|ethic|law|public|govern/.test(x))return 'policy';
if(/env|climate|water|eco|bio|energy/.test(x))return 'env';
if(/edu|school|student|learn|teach/.test(x))return 'edu';return 'other';}
function mkProject(d){const p={id:uid(),name:d.name||'Untitled',type:d.type||'other',sector:d.sector||guessSector((d.field||'')+' '+(d.theme||'')),
field:d.field||'',theme:d.theme||'',desc:d.desc||'',deadline:d.deadline||null,createdAt:now(),updatedAt:now(),
kwIn:d.kwIn||[],kwEx:d.kwEx||[],sample:!!d.sample,stats:d.stats||{identified:0,dupes:0},blueprint:d.blueprint||null,
extraction:null,appraisal:null,grade:null,analysis:null,protocol:null,rubric:null};
V.projects.unshift(p);save();return p;}
function upProject(id,patch,h){const p=proj(id);if(!p)return;if(h)hist('project',id,p);Object.assign(p,patch,{updatedAt:now()});save();}
function trashPush(kind,label,payload){V.trash.unshift({id:uid(),kind,label,ts:now(),payload});}
function delProject(id){const p=proj(id);if(!p)return null;
const L=linksOf(id),T=V.tasks.filter(x=>x.projectId===id),N=V.notes.filter(n=>n.projectId===id&&!n.refId),D=V.deliverables.filter(d=>d.projectId===id);
trashPush('project',p.name,{p,L,T,N,D});
V.projects=V.projects.filter(x=>x.id!==id);V.links=V.links.filter(l=>l.projectId!==id);
V.tasks=V.tasks.filter(x=>x.projectId!==id);V.notes=V.notes.filter(n=>!(n.projectId===id&&!n.refId));
V.deliverables=V.deliverables.filter(d=>d.projectId!==id);save();
return()=>{V.projects.unshift(p);V.links=V.links.concat(L);V.tasks=V.tasks.concat(T);V.notes=V.notes.concat(N);V.deliverables=V.deliverables.concat(D);
V.trash=V.trash.filter(x=>!(x.kind==='project'&&x.payload.p.id===id));save();rerender();};}
function addRefs(recs,pid){const res={added:0,skipped:0,ids:[]};const have=new Set(V.refs.map(r=>r.id));
const pmids=new Map(V.refs.filter(r=>r.pmid).map(r=>[String(r.pmid),r.id]));
recs.forEach(rec=>{const id=(rec.pmid&&pmids.get(String(rec.pmid)))||rec.id||canon(rec);
if(rec.pmid)pmids.set(String(rec.pmid),id);
if(have.has(id))res.skipped++;else{const r={tags:[],pdf:null,sample:false,oa:null,citedBy:0,authors:[],providers:[rec.provider||'import'],fav:false,...rec,id,addedAt:now()};
V.refs.unshift(r);have.add(id);res.added++;res.ids.push(id);}
if(pid&&!link(pid,id))V.links.push({id:pid+':'+id,projectId:pid,refId:id,status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null});});
if(pid){const p=proj(pid);if(p){p.stats=p.stats||{identified:0,dupes:0};p.stats.identified+=recs.length;p.stats.dupes+=res.skipped;p.updatedAt=now();}}
idxDirty=true;save();return res;}
function delRefs(ids){const S=new Set(ids);
const R=V.refs.filter(r=>S.has(r.id)),L=V.links.filter(l=>S.has(l.refId)),N=V.notes.filter(n=>S.has(n.refId));
trashPush('refs',R.length===1?R[0].title:R.length+' references',{R,L,N});
ids.forEach(id=>{const r=ref(id);if(r&&r.pdf)bDel(r.pdf.key);});
V.refs=V.refs.filter(r=>!S.has(r.id));V.links=V.links.filter(l=>!S.has(l.refId));
V.notes=V.notes.filter(n=>!S.has(n.refId));V.cards=V.cards.filter(c=>!S.has(c.refId));idxDirty=true;save();
return()=>{V.refs=V.refs.concat(R);V.links=V.links.concat(L);V.notes=V.notes.concat(N);
V.trash=V.trash.filter(x=>!(x.kind==='refs'&&x.payload.R===R));idxDirty=true;save();rerender();};}
const reviewer=()=>V.settings.reviewer||'r1';
function vote(l,status,reason){const rid=reviewer();l.votes=l.votes||{};l.history=l.history||[];
l.history.push({r:rid,s:(l.votes[rid]||{}).status||l.status,reason:(l.votes[rid]||{}).reason||l.reason,ts:now()});
l.votes[rid]={status,reason:reason||'',ts:now()};
const vs=Object.values(l.votes),need=V.settings.blind?2:1;
if(vs.length>=need){const a=vs.map(v=>v.status);
if(a.every(s=>s===a[0])){l.status=a[0];l.reason=(l.votes[rid]||{}).reason||'';l.conflict=false;}
else{l.conflict=true;l.status='maybe';}}
else{l.status=V.settings.blind?'unscreened':status;l.reason=reason||'';}
l.decidedAt=now();trainModel(l.refId,status);save();}
function unvote(l){if(!l.history||!l.history.length)return false;const h=l.history.pop();l.votes=l.votes||{};
if(h.s&&h.s!=='unscreened')l.votes[h.r||reviewer()]={status:h.s,reason:h.reason,ts:h.ts};else delete l.votes[reviewer()];
const vs=Object.values(l.votes);
if(!vs.length){l.status='unscreened';l.reason='';l.conflict=false;}
else if(vs.every(v=>v.status===vs[0].status)){l.status=vs[0].status;l.conflict=false;}
else{l.conflict=true;l.status='maybe';}save();return true;}
function kappa(pid){const ls=linksOf(pid).filter(l=>l.votes&&l.votes.r1&&l.votes.r2),n=ls.length;
if(n<2)return{n,k:null};const cats=['include','maybe','exclude'];let ag=0;const c1={},c2={};
cats.forEach(c=>{c1[c]=0;c2[c]=0;});
ls.forEach(l=>{const a=l.votes.r1.status,b=l.votes.r2.status;if(a===b)ag++;c1[a]=(c1[a]||0)+1;c2[b]=(c2[b]||0)+1;});
const po=ag/n;let pe=0;cats.forEach(c=>pe+=(c1[c]/n)*(c2[c]/n));
return{n,k:pe>=1?(po>=1?1:0):(po-pe)/(1-pe),po,pe};}
function mkTask(pid,title,due){const x={id:uid(),projectId:pid,title,due:due||null,done:false,order:tasksOf(pid).length,createdAt:now(),doneAt:null};V.tasks.push(x);save();return x;}
function mkNote(d){const n={id:uid(),refId:d.refId||null,projectId:d.projectId||null,page:d.page||null,quote:d.quote||'',text:d.text||'',createdAt:now()};V.notes.push(n);save();return n;}
function startRun(label,steps){const r={id:uid(),label,steps:steps.map(s=>({t:s,state:'pending'})),started:now(),ended:null,state:'run'};
V.runs.unshift(r);if(V.runs.length>14)V.runs.length=14;save();return r;}
function runStep(r,i,state,detail){if(!r||!r.steps[i])return;r.steps[i].state=state;if(detail)r.steps[i].d=detail;
if(r.steps.every(s=>['done','fail','block'].includes(s.state))){r.state=r.steps.some(s=>s.state==='fail')?'fail':r.steps.some(s=>s.state==='block')?'block':'done';r.ended=now();}save();}
const activeRun=()=>V.runs.find(r=>r.state==='run')||null;
/* ══════════════ 05 · LOCAL RANKING MODEL ══════════════ */
function trainModel(refId,status){const r=ref(refId);if(!r||status==='unscreened'||status==='maybe')return;
const M=V.model,words=new Set(toks((r.title||'')+' '+(r.abstract||'').slice(0,900)));
const pos=status==='include';const bag=pos?M.pos:M.neg;
words.forEach(w=>bag[w]=(bag[w]||0)+1);
if(pos)M.np++;else M.nn++;}
function rankScore(r){if(!r)return null;const M=V.model;if(!M.np||!M.nn)return null;
const words=new Set(toks((r.title||'')+' '+(r.abstract||'').slice(0,900)));

let s=Math.log((M.np+1)/(M.nn+1));
words.forEach(w=>{const a=(M.pos[w]||0)+1,b=(M.neg[w]||0)+1;s+=Math.log(a/b);});
return 1/(1+Math.exp(-clamp(s,-30,30)));}
function resetModel(){V.model={pos:{},neg:{},np:0,nn:0};save();}
/* ══════════════ 06 · SEED + MIGRATION ══════════════ */
const SEED_REFS=[
{title:'The PRISMA 2020 statement: an updated guideline for reporting systematic reviews',authors:['Matthew J Page','Joanne E McKenzie','Patrick M Bossuyt','Isabelle Boutron','Tammy C Hoffmann','Cynthia D Mulrow'],year:2021,venue:'BMJ',type:'article',doi:'10.1136/bmj.n71',url:'https://doi.org/10.1136/bmj.n71',abstract:'The PRISMA 2020 statement replaces the 2009 statement and includes new reporting guidance reflecting advances in methods to identify, select, appraise and synthesise studies. It comprises a 27-item checklist, an expanded checklist, an abstract checklist and revised flow diagrams.',oa:true,nativeId:'prisma2020'},
{title:'Preferred reporting items for systematic reviews and meta-analyses: the PRISMA statement',authors:['David Moher','Alessandro Liberati','Jennifer Tetzlaff','Douglas G Altman'],year:2009,venue:'PLoS Medicine',type:'article',doi:'10.1371/journal.pmed.1000097',url:'https://doi.org/10.1371/journal.pmed.1000097',abstract:'The original PRISMA statement: a 27-item checklist and a four-phase flow diagram for transparent reporting of systematic reviews and meta-analyses. Superseded by PRISMA 2020.',oa:true,nativeId:'prisma2009'},
{title:'GRADE: an emerging consensus on rating quality of evidence and strength of recommendations',authors:['Gordon H Guyatt','Andrew D Oxman','Gunn E Vist','Regina Kunz','Yngve Falck-Ytter','Pablo Alonso-Coello','Holger J Schünemann'],year:2008,venue:'BMJ',type:'article',doi:'10.1136/bmj.39489.470347.ad',url:'https://doi.org/10.1136/bmj.39489.470347.ad',abstract:'The GRADE approach rates quality of evidence across four levels and strength of recommendations as strong or weak, considering risk of bias, inconsistency, indirectness, imprecision and publication bias.',oa:true,nativeId:'grade'},
{title:'RoB 2: a revised tool for assessing risk of bias in randomised trials',authors:['Jonathan A C Sterne','Jelena Savović','Matthew J Page','Roy G Elbers','Natalie S Blencowe','Isabelle Boutron'],year:2019,venue:'BMJ',type:'article',doi:'10.1136/bmj.l4898',url:'https://doi.org/10.1136/bmj.l4898',abstract:'RoB 2 assesses risk of bias across five domains for randomised trials: the randomisation process, deviations from intended interventions, missing outcome data, measurement of the outcome, and selection of the reported result.',oa:true,nativeId:'rob2'},
{title:'Cochrane Handbook for Systematic Reviews of Interventions (Version 6)',authors:['Julian P T Higgins','James Thomas','Jacqueline Chandler','Miranda Cumpston','Tianjing Li','Matthew J Page','Vivian A Welch'],year:2019,venue:'Cochrane',type:'book',doi:null,url:'https://training.cochrane.org/handbook',abstract:'The standard methodological reference for conducting systematic reviews of interventions: protocol, searching, screening, extraction, risk of bias, synthesis and reporting.',oa:true,nativeId:'handbook'}];
function welcomeChoice(){
 const id=lang()==='id';
 modal({title:id?'Mulai di StrigideX':'Start with StrigideX',size:'sm',
 body:'<p>'+(id?'Mulai dengan ruang kosong, atau tambahkan dua proyek contoh berlabel dan lima referensi.':'Start with a blank workspace, or explore two labeled sample projects with five references. You can add examples later in Settings.')+'</p>',
 actions:[{label:id?'Muat contoh':'Load examples',onClick:close=>{close();seed();rerender()}},
 {label:id?'Mulai kosong':'Start empty',kind:'primary',onClick:close=>close()}]});
}
function seed(){if(V.projects.some(p=>p.sample))return;
addRefs(SEED_REFS.map(r=>({...r,sample:true,provider:'sample',providers:['sample'],pmid:null,citedBy:0})));
const ids={};V.refs.forEach(r=>{if(r.sample)ids[r.nativeId]=r.id;});
const p1=mkProject({name:'Sample · Review Methods Toolkit',type:'review',sector:'methods',field:'Research methods',theme:'How to run a transparent systematic review',sample:true,stats:{identified:6,dupes:1},kwIn:['PRISMA','GRADE','systematic'],kwEx:['editorial'],desc:'Labelled sample built on five real methodological papers. Delete anytime from Settings.'});
const p2=mkProject({name:'Sample · Poster Primer',type:'poster',sector:'comm',field:'Research communication',theme:'Turning evidence into a clear scientific poster',sample:true,deadline:now()+21*DAY,stats:{identified:3,dupes:0},kwIn:['poster','checklist'],desc:'Shows a poster foundation, word budgets and a backward timeline.'});
Object.keys(ids).forEach(k=>V.links.push({id:p1.id+':'+ids[k],projectId:p1.id,refId:ids[k],status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null}));
['prisma2020','grade','handbook'].forEach(k=>{if(ids[k])V.links.push({id:p2.id+':'+ids[k],projectId:p2.id,refId:ids[k],status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null});});
const vt=(pid,k,s,r)=>{const l=link(pid,ids[k]);if(l){l.votes={r1:{status:s,reason:r||'',ts:now()}};l.status=s;l.reason=r||'';l.decidedAt=now();trainModel(ids[k],s);}};
vt(p1.id,'prisma2020','include');vt(p1.id,'grade','include');vt(p1.id,'rob2','maybe');
vt(p1.id,'prisma2009','exclude','Superseded report');vt(p2.id,'prisma2020','include');
mkTask(p1.id,'Define the PICO question',now()+3*DAY);
mkTask(p1.id,'Draft database search strings',now()+7*DAY);
const tk=mkTask(p2.id,'Pick the single key message',now()-1*DAY);tk.done=true;tk.doneAt=now()-DAY;
mkTask(p2.id,'Draft the methods block (≤100 words)',now()+5*DAY);
mkTask(p2.id,'Export the foundation pack',now()+14*DAY);
mkTask(p2.id,'Confirm rubric with organizer',now()-2*DAY);
if(ids.prisma2020)mkNote({refId:ids.prisma2020,projectId:p1.id,page:1,text:'Use the 27-item checklist when drafting; the flow diagram comes from our real screening counts.'});
V.pages.push({id:uid(),title:'Welcome to your notebook',body:'# Welcome\n\nWrite in Markdown-lite. Link pages with [[Research questions]].\n\n- Attach notes to references from the Library\n- Turn any note into a flashcard\n- Everything stays on this device\n\n> StrigideX never invents findings. It organises yours.\n',createdAt:now(),updatedAt:now()});
V.pages.push({id:uid(),title:'Research questions',body:'# Research questions\n\nName a population, an exposure or intervention, a comparator and an outcome.\n\nA question you can answer beats a topic you admire.\n\nBack to [[Welcome to your notebook]].\n',createdAt:now(),updatedAt:now()});
V.cards.push({id:uid(),refId:ids.prisma2020,front:'How many items are in the PRISMA 2020 checklist?',back:'27 items, plus an expanded checklist, an abstract checklist and revised flow diagrams.',ef:2.5,ivl:0,reps:0,due:now()});
V.cards.push({id:uid(),refId:ids.grade,front:'What are the four GRADE certainty levels?',back:'High, moderate, low, very low.',ef:2.5,ivl:0,reps:0,due:now()});
V.deliverables.push({id:uid(),projectId:p2.id,name:'Final poster (external design)',kind:'link',url:'',status:'pending',updatedAt:now(),note:'Design in Canva / Figma / PowerPoint. StrigideX prepares the foundation only.'});
save(true);}
function migrate(){if(accountScope)return {f:0,pc:0,rc:0};const keys=['LocalSR1','sr.vault','sr.state','sr.projects','sr.library','LocalSR'];let f=0,pc=0,rc=0;
keys.forEach(k=>{let raw=null;try{raw=localStorage.getItem(k);}catch(e){}if(!raw)return;let d;try{d=JSON.parse(raw);}catch(e){return;}f++;
const pools=[];(function c(o){if(Array.isArray(o))pools.push(o);else if(o&&typeof o==='object')Object.values(o).forEach(v=>{if(Array.isArray(v))pools.push(v);});})(d);
pools.forEach(a=>a.forEach(it=>{if(!it||typeof it!=='object')return;
if((it.title||it.name)&&(it.authors||it.doi||it.abstract||it.year)){const id=String(it.id||(it.doi?'doi:'+it.doi:uid()));if(ref(id))return;
V.refs.unshift({id,title:String(it.title||it.name),authors:Array.isArray(it.authors)?it.authors.map(x=>typeof x==='string'?x:(x.name||'')):[],year:+it.year||null,venue:it.venue||it.journal||'',type:it.type||'article',doi:(it.doi||'').toLowerCase()||null,pmid:it.pmid?String(it.pmid):null,url:it.url||'',abstract:it.abstract||'',oa:!!it.oa,citedBy:0,provider:'legacy',providers:['legacy'],tags:[],pdf:null,addedAt:now(),migrated:true});rc++;}
else if(it.name&&(it.type||it.description!==undefined||it.createdAt)){const id=String(it.id||uid());if(proj(id))return;
V.projects.unshift({id,name:String(it.name),type:TYPES[(it.type||'').toLowerCase()]?it.type.toLowerCase():'other',sector:guessSector(it.field||''),field:it.field||'',theme:'',desc:it.description||'',deadline:it.deadline||null,createdAt:it.createdAt||now(),updatedAt:now(),kwIn:[],kwEx:[],sample:false,migrated:true,stats:{identified:0,dupes:0},blueprint:null,extraction:null,appraisal:null,grade:null,analysis:null,protocol:null,rubric:null});pc++;}}));});
if(f)save(true);return{f,pc,rc};}
/* ══════════════ 07 · SEARCH INDEX ══════════════ */
let IDX=new Map(),DF=new Map(),idxDirty=true,idxBusy=false,idxStat={terms:0,ms:0};
function buildIdx(force){if(idxBusy||(!force&&!idxDirty))return;idxBusy=true;idxDirty=false;
const t0=performance.now(),idx=new Map(),df=new Map(),refs=V.refs.slice();let i=0;
const step=d=>{while(i<refs.length){const r=refs[i++];
const txt=(r.title||'')+' '+(r.authors||[]).join(' ')+' '+(r.abstract||'')+' '+(r.tags||[]).join(' ')+' '+(r.venue||'')+' '+(r.doi||'');
const seen=new Set();toks(txt).forEach(w=>{let p=idx.get(w);if(!p){p=[];idx.set(w,p);}p.push(r.id);if(!seen.has(w)){seen.add(w);df.set(w,(df.get(w)||0)+1);}});
if(i%300===0&&d.timeRemaining()<=1)break;}
if(i<refs.length)idle(step);else{IDX=idx;DF=df;idxBusy=false;idxStat={terms:idx.size,ms:Math.round(performance.now()-t0)};}};
idle(step);}
function searchRefs(q,limit){const qs=toks(q);if(!qs.length)return V.refs.slice(0,limit||60);
if(idxDirty||!IDX.size)buildIdx(true);
const sc=new Map(),N=Math.max(1,V.refs.length);
qs.forEach(w=>{const p=IDX.get(w);if(!p)return;const idf=Math.log(1+N/(1+(DF.get(w)||0)));p.forEach(id=>sc.set(id,(sc.get(id)||0)+idf));});
return Array.from(sc.entries()).sort((a,b)=>b[1]-a[1]).slice(0,limit||200).map(e=>ref(e[0])).filter(Boolean);}
/* ══════════════ 08 · I18N ══════════════ */
const DICT={local:['Local','Lokal'],offline:['Offline','Offline'],saved:['Saved','Tersimpan'],
home:['Home','Beranda'],atlas:['Atlas','Atlas'],projects:['Projects','Proyek'],library:['Library','Pustaka'],screening:['Screening','Skrining'],
discover:['Discover','Jelajah'],launchpad:['Launchpad','Launchpad'],notebook:['Notebook','Catatan'],cards:['Flashcards','Kartu'],
calendar:['Calendar','Kalender'],opportunities:['Opportunities','Peluang'],profile:['Profile','Profil'],teams:["Team reviews","Team reviews"],network:['Network','Jaringan'],
vault:['Vault','Vault'],settings:['Settings','Pengaturan'],trash:['Trash','Sampah'],help:['Help','Bantuan'],more:['More','Lainnya'],
gWork:['Workspace','Ruang kerja'],gKnow:['Knowledge','Pengetahuan'],gDisc:['Discover','Jelajah'],gYou:['You','Kamu'],gSys:['System','Sistem'],
today:['Today','Hari ini'],upcoming:['Upcoming · 14 days','Akan datang · 14 hari'],progress:['This week','Minggu ini'],overdue:['Overdue','Terlewat'],
activity:['Activity record','Catatan aktivitas'],backlog:['Pipeline backlog','Antrean pipeline'],
next:['Next action','Aksi berikutnya'],waiting:['Waiting on you','Menunggu kamu'],quick:['Quick actions','Aksi cepat'],routines:['Routines','Rutinitas'],
inspector:['Inspector','Inspektur'],related:['Related','Terkait'],stats:['Statistics','Statistik'],notes:['Notes','Catatan'],analysis:['Strix analysis','Analisis Strix'],
newProject:['New project','Proyek baru'],findLit:['Find literature','Cari literatur'],startComp:['Start a competition','Mulai kompetisi'],resume:['Resume work','Lanjutkan'],
save:['Save','Simpan'],cancel:['Cancel','Batal'],del:['Delete','Hapus'],restore:['Restore','Pulihkan'],undo:['Undo','Urungkan'],close:['Close','Tutup'],
exp:['Export','Ekspor'],imp:['Import','Impor'],add:['Add','Tambah'],back:['Back','Kembali'],next2:['Next','Lanjut'],skip:['Skip','Lewati'],
open:['Open','Buka'],reset:['Reset','Atur ulang'],list:['List view','Tampilan daftar'],edit:['Edit','Ubah'],
rings:['Rings','Cincin'],tree:['Tree','Pohon'],chord:['Chord','Kord'],galaxy:['Galaxy','Galaksi'],
pending:['Pending','Tertunda'],include:['Include','Terima'],maybe:['Maybe','Mungkin'],exclude:['Exclude','Tolak'],
included:['Included','Diterima'],excluded:['Excluded','Ditolak'],conflicts:['Conflicts','Konflik'],agreement:['Agreement','Kesepakatan'],
tasks:['Tasks','Tugas'],sources:['Sources','Sumber'],extraction:['Extraction','Ekstraksi'],appraisal:['Appraisal','Penilaian'],
protocol:['Protocol','Protokol'],blueprint:['Blueprint','Cetak biru'],deliverables:['Deliverables','Luaran'],
completed:['Completed','Selesai'],inprogress:['In progress','Berjalan'],failed:['Failed','Gagal'],blocked:['Blocked','Terblokir'],
askStrix:['Ask Strix…','Tanya Strix…'],deterministic:['Deterministic · no model','Deterministik · tanpa model'],
emptyAtlas:['No nodes match the filters','Tidak ada simpul yang cocok'],firstProject:['Create your first project','Buat proyek pertamamu'],
noData:['Nothing here yet','Belum ada apa-apa'],render:['Render controls','Kontrol render'],scale:['Node scale','Skala simpul'],
links:['Link opacity','Opasitas tautan'],labels:['Labels','Label'],spin:['Orbit speed','Kecepatan orbit'],glow:['Glow','Cahaya'],
curve:['Curvature','Kelengkungan'],spread:['Sector spread','Sebaran sektor'],quality:['Quality','Kualitas'],grid:['Guides','Panduan'],
cluster:['Cluster','Klaster'],randomize:['Randomize','Acak'],exportPng:['Export PNG','Ekspor PNG'],selectAll:['Select page','Pilih halaman'],
selected:['selected','dipilih'],autosave:['Autosave on — every change is written to the local vault.','Simpan otomatis aktif — setiap perubahan ditulis ke vault lokal.'],
notAvailable:['Not available yet','Belum tersedia'],sample:['Sample','Contoh'],reason:['Exclusion reason','Alasan penolakan'],
notifications:['Notifications','Notifikasi'],rank:['Priority suggestion','Saran prioritas'],searchPh:['Search workspace…','Cari ruang kerja…']};
const lang=()=>V&&V.settings.lang==='id'?'id':'en';
const t=(k,v)=>{const r=DICT[k];let s=r?r[lang()==='id'?1:0]:k;if(v)Object.keys(v).forEach(x=>s=s.split('{'+x+'}').join(v[x]));return s;};
/* ══════════════ 09 · UI PRIMITIVES ══════════════ */
function toast(msg,type,dur,action){const root=$('#toasts');if(!root)return;
while(root.children.length>=3)root.firstChild.remove();
const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');
const d=dur||4200,col=type==='error'?'danger':type==='warning'?'warm':type==='success'?'teal':'info';
el.innerHTML=`<span style="color:var(--${col});display:flex">${ic(type==='error'||type==='warning'?'alert':type==='success'?'circle':'info',15)}</span>
<div class="m">${esc(msg)}</div>${action?`<button class="a">${esc(action.label)}</button>`:''}<button class="x" aria-label="Dismiss">${ic('x',13)}</button><span class="tb" style="animation-duration:${d}ms"></span>`;
root.appendChild(el);
const kill=()=>{el.classList.add('out');setTimeout(()=>el.remove(),220);};
let tm=setTimeout(kill,d);
el.addEventListener('mouseenter',()=>{clearTimeout(tm);const b=el.querySelector('.tb');if(b)b.style.animationPlayState='paused';});
el.addEventListener('mouseleave',()=>{tm=setTimeout(kill,1600);const b=el.querySelector('.tb');if(b)b.style.animationPlayState='running';});
el.querySelector('.x').onclick=kill;
if(action)el.querySelector('.a').onclick=()=>{try{action.fn();}finally{kill();}};}
const vis=e=>e.getClientRects().length>0&&!e.disabled;
function modal(o){o=o||{};const root=$('#modals'),op=document.activeElement;
const w=document.createElement('div');w.className='mwrap'+(o.size==='sheet'?' sheet':'');
w.innerHTML=`<div class="back"></div><div class="modal ${o.size||''}" role="dialog" aria-modal="true" aria-label="${esc(o.title||'')}">
<div class="mhead"><h3>${esc(o.title||'')}</h3><button class="btn ghost ico sm mx" aria-label="Close">${ic('x',14)}</button></div>
<div class="mbody"></div><div class="mfoot"></div></div>`;
const body=w.querySelector('.mbody');
if(typeof o.body==='string')body.innerHTML=o.body;else if(o.body)body.appendChild(o.body);
const foot=w.querySelector('.mfoot');if(!o.actions||!o.actions.length)foot.remove();
let closed=false;
const close=()=>{if(closed)return;closed=true;w.classList.add('out');setTimeout(()=>w.remove(),200);
document.removeEventListener('keydown',key,true);try{op&&op.focus();}catch(e){}o.onClose&&o.onClose();};
(o.actions||[]).forEach(a=>{const b=document.createElement('button');
b.className='btn '+(a.kind==='primary'?'pri':a.kind==='danger'?'dgr':'');b.textContent=a.label;
b.onclick=()=>a.onClick?a.onClick(close):close();foot.appendChild(b);});
w.querySelector('.mx').onclick=close;
w.querySelector('.back').onclick=()=>{if(o.dismiss!==false)close();};
function key(e){if(e.key==='Escape'&&o.dismiss!==false){e.stopPropagation();close();}
else if(e.key==='Tab'){const f=$$('button,input,select,textarea,a[href]',w).filter(vis);if(!f.length)return;
if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus();}
else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus();}}}
document.addEventListener('keydown',key,true);
root.appendChild(w);hydrate(w);requestAnimationFrame(()=>w.classList.add('in'));
setTimeout(()=>{const f=w.querySelector('input,textarea,select')||w.querySelector('.mx');f&&f.focus();},50);
return{close,body,el:w};}
function confirmD(msg,o){o=o||{};return new Promise(res=>{let done=false;
modal({title:o.title||'Confirm',size:'sm',body:`<p class="t12" style="line-height:1.6">${esc(msg)}</p>`,
actions:[{label:t('cancel'),onClick:c=>{done=true;c();res(false);}},
{label:o.label||'Confirm',kind:o.danger?'danger':'primary',onClick:c=>{done=true;c();res(true);}}],
onClose:()=>{if(!done)res(false);}});});}
function drawer(o){o=o||{};const root=$('#drawers');
const w=document.createElement('div');w.className='dwrap';
w.innerHTML=`<div class="back"></div><div class="drawer" role="dialog" aria-modal="true" aria-label="${esc(o.title||'')}">
<div class="mhead"><h3 style="flex:1;line-height:1.4">${esc(o.title||'')}</h3><button class="btn ghost ico sm dx" aria-label="Close">${ic('x',14)}</button></div><div class="dbody"></div></div>`;
const body=w.querySelector('.dbody');
if(typeof o.body==='string')body.innerHTML=o.body;else if(o.body)body.appendChild(o.body);
let closed=false;
const close=()=>{if(closed)return;closed=true;w.classList.add('out');setTimeout(()=>w.remove(),220);document.removeEventListener('keydown',key,true);o.onClose&&o.onClose();};
const key=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
w.querySelector('.dx').onclick=close;w.querySelector('.back').onclick=close;
document.addEventListener('keydown',key,true);root.appendChild(w);hydrate(w);
requestAnimationFrame(()=>w.classList.add('in'));return{close,body,el:w};}
function sheet(title,items){const b=document.createElement('div');b.className='menu';
const m=modal({title,body:b,size:'sheet'});
items.forEach(i=>{const x=document.createElement('button');x.innerHTML=ic(i.icon||'ar',16)+`<span>${esc(i.label)}</span>`;
x.onclick=()=>{m.close();i.run();};b.appendChild(x);});return m;}
let palEl=null;
function palette(){if(palEl)return;const root=$('#pals');
palEl=document.createElement('div');palEl.className='pwrap';
palEl.innerHTML=`<div class="back"></div><div class="pal" role="dialog" aria-label="Command palette">
<div class="pin">${ic('cmd',15)}<input placeholder="Pages, projects, references, notes, actions…" aria-label="Command palette"><kbd>Esc</kbd></div><div class="plist" role="listbox"></div></div>`;
root.appendChild(palEl);
const inp=palEl.querySelector('input'),list=palEl.querySelector('.plist'),items=palItems();
let idx=0,shown=[];
function paint(){const q=inp.value.toLowerCase().trim();
shown=(q?items.filter(i=>(i.label+' '+(i.hint||'')).toLowerCase().includes(q)):items).slice(0,14);
idx=clamp(idx,0,Math.max(0,shown.length-1));
let h='',g='';
shown.forEach((i,n)=>{if(i.group&&i.group!==g){h+=`<div class="pgrp">${esc(i.group)}</div>`;g=i.group;}
h+=`<button class="pitem${n===idx?' on':''}" data-n="${n}" role="option"><span style="display:flex;color:var(--muted)">${ic(i.icon||'ar',15)}</span><span class="trunc" style="flex:1">${esc(i.label)}</span><span class="h">${esc(i.hint||'')}</span></button>`;});
if(q.length>2){const hits=searchRefs(q,5);
if(hits.length){h+='<div class="pgrp">Indexed library</div>'+hits.map(r=>`<button class="pitem" data-ref="${esc(r.id)}"><span style="display:flex;color:var(--muted)">${ic('book',15)}</span><span class="trunc" style="flex:1">${esc(r.title)}</span><span class="h">${r.year||''}</span></button>`).join('');}}
list.innerHTML=h||'<div style="padding:22px;text-align:center;color:var(--muted);font-size:12px">No matches</div>';
$$('.pitem[data-n]',list).forEach(b=>{b.onclick=()=>{const i=shown[+b.dataset.n];close();i&&i.run();};
b.onmouseenter=()=>{idx=+b.dataset.n;$$('.pitem[data-n]',list).forEach((x,m)=>x.classList.toggle('on',m===idx));};});
$$('.pitem[data-ref]',list).forEach(b=>b.onclick=()=>{const id=b.dataset.ref;close();location.hash='#/library?ref='+encodeURIComponent(id);});}
function close(){if(palEl){palEl.remove();palEl=null;}document.removeEventListener('keydown',key,true);}
function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
else if(e.key==='ArrowDown'){e.preventDefault();idx=Math.min(idx+1,shown.length-1);paint();}
else if(e.key==='ArrowUp'){e.preventDefault();idx=Math.max(idx-1,0);paint();}
else if(e.key==='Enter'){e.preventDefault();const i=shown[idx];if(i){close();i.run();}}}
document.addEventListener('keydown',key,true);
palEl.querySelector('.back').onclick=close;
inp.oninput=()=>{idx=0;paint();};paint();
requestAnimationFrame(()=>palEl&&palEl.classList.add('in'));inp.focus();}
function tip(html,x,y){const e=$('#tip');if(!e)return;e.innerHTML=html;e.classList.add('in');
const r=e.getBoundingClientRect();e.style.left=clamp(x+13,8,innerWidth-r.width-8)+'px';e.style.top=clamp(y+13,8,innerHeight-r.height-8)+'px';}
const untip=()=>{const e=$('#tip');e&&e.classList.remove('in');};
// Compact navigation, disclosures and spatial feedback
const openedGroups=new Map();
const dual=(en,id)=>lang()==='id'?id:en;
function foldItems(label,nodes,key,expanded=false,inline=false){
 const items=nodes.filter(Boolean);if(!items.length)return;
 const d=document.createElement('details'),sm=document.createElement('summary'),body=document.createElement('div');
 d.className='fold'+(inline?' inlineTools':'');body.className=inline?'foldBody':'foldContents';
 sm.textContent=label;d.append(sm,body);
 items[0].before(d);body.append(...items);
 d.open=key&&openedGroups.has(key)?openedGroups.get(key):expanded;
 sm.addEventListener('click',()=>{if(key)openedGroups.set(key,!d.open)});
 return d
}
function compactNav(rail){
 const nav=$('#navList',rail),sections=[...rail.querySelectorAll(':scope>.sec')];
 if(!nav)return;
 const at=rail.scrollTop;
 sections[0].after(nav);
 const groups=[...nav.querySelectorAll('.grp')];
 groups.forEach((head,i)=>{
  let rows=[],n=head.nextElementSibling;
  while(n&&n.tagName==='A'){rows.push(n);n=n.nextElementSibling}
  const d=foldItems(head.textContent,rows,'nav'+i,i===0||i===2);
  if(d&&rows.some(a=>a.classList.contains('on')))d.open=true;
  head.remove();
 });
 for(const s of sections.slice(1,-1)){
  const h=s.querySelector('.lbl');if(!h)continue;
  const title=h.textContent.trim();h.remove();foldItems(title,[s],'metric'+title);
 }
 rail.scrollTop=at;
}
function compactInspector(rail){
 for(const h of rail.querySelectorAll('.insp>div>.lbl')){
  const parent=h.parentElement;
  if(parent.classList.contains('hd'))continue;
  const title=h.textContent.trim();
  if(title===t('waiting'))continue;
  h.remove();foldItems(title,[parent],'inspect'+title)
 }
}
function compactProject(el){
 const tabs=$('.tabs',el);if(!tabs)return;
 const secondary=[...tabs.children].filter(b=>!['tasks','sources','extract'].includes(b.dataset.tab)&&!b.classList.contains('on'));
 foldItems(dual('More stages','Tahap lain'),secondary,null,false,true)
}
function compactPage(el,k){
 const by=id=>el.querySelector('#'+id);
 if(k==='home'){
  const start=by('hmNew'),bar=start.parentElement;
  const resume=bar.querySelector('.gold');
  resume.before(start);bar.append(resume);
  const items=[...bar.querySelectorAll('a:not(.gold)')];
  if(resume.hash==='#/projects'&&!V.projects.length)resume.remove();
  else if(resume.hash==='#/discover'){resume.textContent=t('findLit');items.shift()?.remove()}
  if(items.length){bar.append(...items);foldItems(dual('More','Lainnya'),items,null,false,true)}
  const teams=document.createElement('a');teams.className='btn sm';teams.href='#/teams';teams.textContent='Team reviews';start.after(teams);
  const options=document.createElement('button');
  options.className='btn ghost ico sm';options.id='moreOrbit';options.innerHTML=ic('filter',14);
  options.setAttribute('aria-label',dual('More graph tools','Alat grafik lainnya'));options.setAttribute('aria-expanded','false');
  by('gPng').after(options);
  options.onclick=()=>options.setAttribute('aria-expanded',String(by('gstage').classList.toggle('expandedTools')));
 }
 if(k==='atlas'){
  const strip=el.querySelector('.gctrl'),toggle=document.createElement('button');
  toggle.className='btn sm';toggle.id='graphToggle';strip.id='atlasControls';toggle.setAttribute('aria-controls',strip.id);toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML=ic('ar',13)+' '+dual('Graph controls','Pengaturan grafik');
  strip.before(toggle);toggle.onclick=()=>{let open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));if(open)strip.scrollIntoView({block:'nearest'})};
  foldItems(dual('Tools','Alat'),['aZi','aZo','aFit','aPng'].map(by),null,false,true);
  foldItems(dual('Filter map','Filter peta'),[by('aChips')],null,false,true)
 }
 if(k==='discover'){
  foldItems(dual('Search tools','Alat pencarian'),['dPico','dSaved','dSave'].map(by),null,false,true);
  const src=el.querySelector('[data-pv]')?.parentElement;
  const filter=foldItems(dual('Sources & filters','Sumber & filter'),[src,by('fY1')?.closest('.row'),by('dCaps')],null);
  if(filter)filter.id='sourceFilters';
  const searchRow=by('dQ').parentElement;
  searchRow.parentElement.before(searchRow);
 }
 if(k==='library'){
  foldItems(dual('More','Lainnya'),[by('lbE'),el.querySelector('.acts a')],null,false,true);
  foldItems(dual('Filters & order','Filter & urutan'),['lbP','lbS','lbF','lbV2','lbO'].map(by),null,false,true)
 }
 if(k==='projects'){
  const a=el.querySelector('.acts');if(a&&a.children.length>2)foldItems(dual('More','Lainnya'),[...a.children].filter(x=>!x.classList.contains('pri')),null,false,true)
 }
}
let originBox=null,trail=null,trailAnimation=null;
function canMove(){return document.documentElement.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion:reduce)').matches}
function glowAt(dest){
 if(!canMove()||!dest)return;
 const end=dest.getBoundingClientRect();
 if(!end.width||end.bottom<0||end.top>innerHeight)return;
 const start=originBox&&performance.now()-originBox.time<600?originBox.rect:null;
 originBox=null;
 if(!start||document.documentElement.dataset.motion!=='full'||!dest.animate){
  dest.animate?.([{opacity:.68},{opacity:1}],{duration:150});return
 }
 trailAnimation?.cancel();trail?.remove();
 const node=document.createElement('div');node.className='sxTrail';node.setAttribute('aria-hidden','true');
 const w=Math.max(25,Math.min(end.width,390)),h=Math.min(end.height,54);
 Object.assign(node.style,{left:end.left+'px',top:end.top+'px',width:w+'px',height:h+'px'});
 document.body.append(node);trail=node;
 const dx=start.left+start.width/2-end.left-w/2,dy=start.top+start.height/2-end.top-h/2;
 const sx=Math.min(1.3,Math.max(.12,start.width/w)),sy=Math.min(1.2,start.height/h);
 trailAnimation=node.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.75},{transform:'none',opacity:.66,offset:.7},{transform:'none',opacity:0}],{duration:245,easing:'cubic-bezier(.2,.78,.22,1)'});
 trailAnimation.onfinish=()=>node.remove()
}
function wireCompact(){
 const menu=$('#displayPanel');
 for(const id of ['theme','lang','sync']){
  const node=document.getElementById(id);menu.append(node);
  node.addEventListener('click',()=>{if(!menu.hidden)$('#displayMode').click()})
 }
 const settings=document.createElement('a');settings.className='btn';settings.href='#/settings';settings.textContent=t('settings');
 settings.onclick=()=>$('#displayMode').click();menu.append(settings);
 const pick=e=>e.target.closest?.('button,a[href],summary,.vrow,.lrow,[role="button"]');
 document.addEventListener('pointerdown',e=>{
  const n=pick(e);if(!n||!canMove()||e.button!==0||n.disabled)return;
  if(n.animate)n.animate([{filter:'brightness(1.26)'},{filter:'brightness(1)'}],{duration:170})
 },true);
 document.addEventListener('click',e=>{
  const n=pick(e);if(!n||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const rect=n.getBoundingClientRect();if(rect.width)originBox={rect,time:performance.now()};
  if(n.matches('a[href^="#/"],[data-go]')&&(n.getAttribute('href')||n.dataset.go)===location.hash){
   e.preventDefault();
   if(n.closest('#sxA')&&location.hash.includes('?ref=')){refDrawer(new URLSearchParams(location.hash.split('?')[1]).get('ref'));return}
   if(innerWidth<=900)document.body.dataset.l='0';if(innerWidth<=1279)document.body.dataset.r='0';
   $('#center').scrollTop=0;glowAt($('#center h1')||$('#center .gbar')||$('#center'));return
  }
  if(n.matches('[data-ty],#lpN,#lpB,[data-id].ideaChoice')){requestAnimationFrame(()=>{if(originBox)glowAt($('#ideaBody [aria-pressed=true]')||$('#ideaBody h2')||$('#ideaBody'))})}
  if(n.matches('summary,[data-tab],[data-m],[data-rel],#graphToggle,#displayMode,#sxG,[data-pick],#owlFab,#tgR,#tgL')){
   requestAnimationFrame(()=>{
    if(!originBox)return;
    const target=n.matches('summary')?(n.parentElement?.open?n.nextElementSibling:n):n.id==='sxG'?$('#sxA'):n.id==='graphToggle'?n.nextElementSibling:n.id==='displayMode'?menu:n.matches('[data-tab]')?$('#dtB')||$('#dR'):n.matches('[data-rel],#owlFab,#tgR')?$('#railR .hd'):n.id==='tgL'?$('#navList'):n;
    if(target?.isConnected)glowAt(target)
   })
  }
 },true);
 const observer=new MutationObserver(records=>{
  if(!originBox)return;
  for(const record of records)for(const n of record.addedNodes){
   if(n.nodeType!==1)continue;
   const head=n.querySelector('.mhead,.dhead,.drawer h3,.modal h3,.drawer,.palette');
   if(head){requestAnimationFrame(()=>glowAt(head));return}
  }
 });
 for(const layer of ['modals','drawers','pals'])observer.observe(document.getElementById(layer),{childList:true,subtree:true});
}

function motionInit(){
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{if(V)applySettings()});
document.addEventListener('pointermove',thr(e=>{
 if(document.documentElement.dataset.motion!=='full'||e.pointerType==='touch')return;
 const b=e.target.closest?.('.btn');if(!b)return;
 const r=b.getBoundingClientRect();b.style.setProperty('--pointerX',(e.clientX-r.left)+'px');b.style.setProperty('--pointerY',(e.clientY-r.top)+'px');
},36),{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?e.target.closest('.btn'):null;
if(!b||document.documentElement.dataset.motion==='off')return;
const r=b.getBoundingClientRect(),s=document.createElement('span'),sz=Math.max(r.width,r.height);
s.className='rip';s.style.width=s.style.height=sz+'px';s.style.left=(e.clientX-r.left-sz/2)+'px';s.style.top=(e.clientY-r.top-sz/2)+'px';
b.appendChild(s);setTimeout(()=>s.remove(),560);});
if(matchMedia('(pointer:fine)').matches){
const mv=thr(e=>{const c=e.target.closest?e.target.closest('[data-tilt]'):null;if(!c)return;
if(document.documentElement.dataset.motion!=='full')return;
const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
c.style.transform=`perspective(760px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-2px)`;},32);
document.addEventListener('pointermove',mv,{passive:true});
document.addEventListener('pointerout',e=>{const c=e.target.closest?e.target.closest('[data-tilt]'):null;
if(c&&(!e.relatedTarget||!c.contains(e.relatedTarget)))c.style.transform='';});}}
function vlist(host,items,rowH,render){host.classList.add('vlist');host.innerHTML='<div class="vin"></div>';
const inner=host.firstElementChild;inner.style.height=items.length*rowH+'px';
let f=-1,l=-1,pool=[];
function paint(force){const h=host.clientHeight||400,st=host.scrollTop,ov=4;
const nf=Math.max(0,Math.floor(st/rowH)-ov),nl=Math.min(items.length,Math.ceil((st+h)/rowH)+ov);
if(!force&&nf===f&&nl===l)return;f=nf;l=nl;const need=l-f;
while(pool.length<need){const d=document.createElement('div');d.className='vrow';inner.appendChild(d);pool.push(d);}
while(pool.length>need)pool.pop().remove();
for(let i=0;i<need;i++){const it=items[f+i],el=pool[i];el.style.transform=`translateY(${(f+i)*rowH}px)`;el.dataset.id=it.id;render(el,it);}}
const onS=()=>requestAnimationFrame(()=>paint(false));
host.addEventListener('scroll',onS,{passive:true});
const ro=new ResizeObserver(()=>paint(true));ro.observe(host);paint(true);
return{refresh:()=>paint(true),destroy(){host.removeEventListener('scroll',onS);ro.disconnect();}};}
/* ══════════════ 10 · ATLAS DATA ══════════════ */
function buildAtlas(){
const nodes=[],links=[],seen=new Set();
const add=n=>{if(seen.has(n.id))return;seen.add(n.id);nodes.push(n);};
add({id:'u:me',kind:'person',ref:'me',label:V.profile.name||'You',sector:'other',status:'owner',count:V.projects.length,meta:V.profile});
V.projects.forEach(p=>{add({id:'p:'+p.id,kind:'project',ref:p.id,label:p.name,sector:p.sector,status:p.deadline&&p.deadline<now()?'overdue':'active',count:linksOf(p.id).length,meta:p});
links.push({a:'u:me',b:'p:'+p.id,w:1,type:'owns'});});
V.refs.slice(0,240).forEach(r=>{const ls=V.links.filter(l=>l.refId===r.id);
add({id:'r:'+r.id,kind:'ref',ref:r.id,label:r.title,sector:ls.length?(proj(ls[0].projectId)||{}).sector||'other':'other',
status:r.pdf?'fulltext':r.oa?'oa':'meta',count:ls.length,meta:r});
ls.forEach(l=>links.push({a:'p:'+l.projectId,b:'r:'+r.id,w:1,type:l.status}));});
V.pages.forEach(p=>{add({id:'n:'+p.id,kind:'note',ref:p.id,label:p.title,sector:'other',status:'note',count:0,meta:p});
const back=V.pages.filter(q=>q.id!==p.id&&q.body.toLowerCase().includes('[['+p.title.toLowerCase()+']]'));
back.forEach(q=>links.push({a:'n:'+q.id,b:'n:'+p.id,w:.6,type:'wikilink'}));
if(V.projects[0])links.push({a:'p:'+V.projects[0].id,b:'n:'+p.id,w:.4,type:'note'});});
V.tasks.filter(x=>!x.done).slice(0,70).forEach(x=>{add({id:'t:'+x.id,kind:'task',ref:x.id,label:x.title,sector:(proj(x.projectId)||{}).sector||'other',status:x.due&&x.due<now()?'overdue':'pending',count:0,meta:x});
links.push({a:'p:'+x.projectId,b:'t:'+x.id,w:.6,type:'task'});});
PROVIDERS.forEach(p=>{add({id:'v:'+p.id,kind:'provider',ref:p.id,label:p.name,sector:'methods',status:'tool',count:V.searches.filter(s=>s.providers.includes(p.id)).length,meta:p});
V.projects.forEach(pr=>{if(V.searches.some(s=>s.providers.includes(p.id)))links.push({a:'p:'+pr.id,b:'v:'+p.id,w:.4,type:'tool'});});});
V.opportunities.forEach(o=>{add({id:'o:'+o.id,kind:'opportunity',ref:o.id,label:o.name,sector:guessSector(o.category||''),status:o.deadline&&o.deadline<now()?'closed':'open',count:0,meta:o});});
const counts={};nodes.forEach(n=>counts[n.sector]=(counts[n.sector]||0)+1);
return{nodes,links:links.filter(l=>seen.has(l.a)&&seen.has(l.b)),counts};}
/* ══════════════ 11 · GRAPH ENGINE ══════════════ */
function createGraph(host,opt){
const cv=document.createElement('canvas');cv.className='gcanvas'+(opt.mask?' mask':'');cv.tabIndex=0;
cv.setAttribute('role','application');cv.setAttribute('aria-label','Interactive graph. Arrow keys move selection, Enter opens it. A list view is available.');
host.insertBefore(cv,host.firstChild);
const ctx=cv.getContext('2d',{alpha:true});
let W=2,H=2,alive=true,raf=0,last=0,slow=0;
let mode=opt.mode||'rings',data=opt.data||{nodes:[],links:[]},sel=opt.sel||null,hover=null,filters=new Set(opt.filters||[]),seedN=7;
const cam={x:0,y:0,z:1,tx:0,ty:0,tz:1};
const P=()=>V.settings.g;
let stars=null,sprites=new Map(),dirty=true,paused=false,listMode=false,L=null,angle=0;
const ptrs=new Map();let moved=0,pinch=0;
const dpr=()=>clamp(P().dpr,.75,2);
const rnd=s=>{const x=Math.sin(s*12.9898+seedN)*43758.5453;return x-Math.floor(x);};
function resize(){const r=host.getBoundingClientRect();W=Math.max(2,r.width);H=Math.max(2,r.height);
const d=dpr();cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';
ctx.setTransform(d,0,0,d,0,0);stars=null;sprites.clear();dirty=true;}
function starLayer(){const c=document.createElement('canvas');c.width=Math.max(2,Math.round(W*1.3));c.height=Math.max(2,Math.round(H*1.3));
const g=c.getContext('2d'),dark=document.documentElement.dataset.theme!=='light';
for(let i=0;i<220;i++){const a=(dark?.16:.09)+rnd(i*3.1)*(dark?.52:.22);
g.fillStyle=(dark?'rgba(200,220,255,':'rgba(40,70,120,')+a.toFixed(2)+')';
const s=rnd(i*7.7)<.86?1.1:1.9;g.fillRect(rnd(i*1.3)*c.width,rnd(i*2.7)*c.height,s,s);}return c;}
function hexA(h,a){if(!h||h[0]!=='#')return 'rgba(127,127,127,'+a+')';const n=parseInt(h.slice(1),16);
return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
function mix(h,t2,f){const p=x=>{const n=parseInt(x.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const a=p(h),b=p(t2);return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')';}
function sprite(color,radius){const b=Math.max(4,Math.round(radius/2)*2),k=color+'|'+b+'|'+document.documentElement.dataset.theme+'|'+P().glow.toFixed(2);
if(sprites.has(k))return sprites.get(k);
const pad=b*2.5,sz=Math.ceil(pad*2),c=document.createElement('canvas');c.width=c.height=sz;
const g=c.getContext('2d'),cx=sz/2;
if(P().glow>0){const gl=g.createRadialGradient(cx,cx,b*.3,cx,cx,pad);
gl.addColorStop(0,hexA(color,.46*P().glow));gl.addColorStop(.5,hexA(color,.14*P().glow));gl.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=gl;g.fillRect(0,0,sz,sz);}
const sp=g.createRadialGradient(cx-b*.35,cx-b*.4,b*.1,cx,cx,b);
sp.addColorStop(0,mix(color,'#FFFFFF',.52));sp.addColorStop(.55,color);sp.addColorStop(1,mix(color,'#000000',.44));
g.fillStyle=sp;g.beginPath();g.arc(cx,cx,b,0,6.2832);g.fill();
const o={c,half:sz/2,r:b};if(sprites.size>90)sprites.clear();sprites.set(k,o);return o;}
function visibleNodes(){let ns=data.nodes.filter(n=>!filters.size||filters.has(n.sector));
if(P().cluster&&ns.length>170&&mode!=='tree'){
const keep=ns.filter(n=>n.kind!=='ref'),refs=ns.filter(n=>n.kind==='ref');
const bySec={};refs.forEach(n=>{(bySec[n.sector]=bySec[n.sector]||[]).push(n);});
Object.keys(bySec).forEach(s=>{const arr=bySec[s];if(arr.length<6){keep.push(...arr);return;}
keep.push({id:'cluster:'+s,kind:'cluster',ref:s,label:'+'+arr.length+' references',sector:s,status:'cluster',count:arr.length,meta:{arr}});});
ns=keep;}
return ns;}
function layout(){
const ns=visibleNodes(),out=[],cx=W/2,cy=H/2;
if(mode==='galaxy'){
const ps=ns.filter(n=>n.kind==='project');
ps.forEach((n,i)=>{const orb=(92+i*54)*P().spread,a=i*2.399963+angle*(.06+(i%3)*.02)*(i%2?1:-1);
out.push({n,x:cx+Math.cos(a)*orb,y:cy+Math.sin(a)*orb*.44,r:(9+Math.min(12,Math.sqrt(n.count||1)*3))*P().scale,depth:Math.sin(a),orbit:orb,a});});
const moons={};
out.forEach(o=>{const kids=data.links.filter(l=>l.a===o.n.id).slice(0,3);
moons[o.n.id]=kids.map((l,i)=>{const kn=data.nodes.find(x=>x.id===l.b);if(!kn)return null;
return{kn,orb:o.r+13+i*10,a:angle*(.5-i*.1)+i*2.1,r:3.4*P().scale};}).filter(Boolean);});
return{items:out,moons,mode};}
if(mode==='rings'){
const order=['project','ref','cluster','note','task','provider','opportunity','person'];
const base=Math.min(W,H)*.42;
const secs=SECTORS.filter(s=>ns.some(n=>n.sector===s.id));
const span=6.2832/Math.max(1,secs.length)*P().spread;
secs.forEach((s,si)=>{const items=ns.filter(n=>n.sector===s.id),byKind={};
items.forEach(n=>{(byKind[n.kind]=byKind[n.kind]||[]).push(n);});
Object.keys(byKind).forEach(k=>{const ri=Math.max(0,order.indexOf(k)),rad=base*(.26+ri*.14),arr=byKind[k];
arr.forEach((n,i)=>{const a=si*span+(i+.5)/arr.length*span*.86+span*.07-Math.PI/2+angle*.05;
out.push({n,x:cx+Math.cos(a)*rad,y:cy+Math.sin(a)*rad,r:(n.kind==='project'?7:n.kind==='cluster'?6:3.6)*P().scale,ring:rad,a,sector:s});});});});
return{items:out,secs,base,span,mode};}
if(mode==='tree'){
const root=ns.find(n=>n.kind==='person')||ns[0];
const groups=SECTORS.map(s=>({s,items:ns.filter(n=>n.sector===s.id&&n!==root)})).filter(g=>g.items.length);
const gx=W*.34,cx0=W*.1,cy0=H/2,gh=Math.min(62,(H-56)/Math.max(1,groups.length));
const gItems=groups.map((g,i)=>({...g,x:gx,y:cy0+(i-(groups.length-1)/2)*gh}));
const active=sel?(gItems.find(g=>g.items.some(n=>n.id===sel))||gItems[0]):gItems[0];
const fan=((active||{items:[]}).items).slice(0,26);
const fItems=fan.map((n,i)=>({n,x:W*.78,y:36+(i+.5)*((H-72)/Math.max(1,fan.length))}));
return{root:root?{n:root,x:cx0,y:cy0,r:16*P().scale}:null,groups:gItems,fan:fItems,active,mode};}
const ns2=ns.filter(n=>['project','provider','ref','cluster','opportunity'].includes(n.kind)).slice(0,44);
const R=Math.min(W,H)*.38;
const items=ns2.map((n,i)=>{const a=i/Math.max(1,ns2.length)*6.2832-Math.PI/2+angle*.04;
return{n,x:W/2+Math.cos(a)*R,y:H/2+Math.sin(a)*R,a,r:(n.kind==='project'?6:3.4)*P().scale};});
return{items,R,mode:'chord'};}
function relayout(){L=layout();dirty=true;}
function neighbors(id){const s=new Set([id]);data.links.forEach(l=>{if(l.a===id)s.add(l.b);if(l.b===id)s.add(l.a);});
if(id&&id.startsWith('cluster:')){const sec=id.slice(8);data.nodes.filter(n=>n.sector===sec&&n.kind==='ref').forEach(n=>s.add(n.id));}
return s;}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function label(txt,x,y,col){let s=txt.length>26?txt.slice(0,25)+'…':txt;
ctx.font='600 12px '+getComputedStyle(document.body).fontFamily;ctx.textAlign='center';
ctx.lineWidth=3;ctx.strokeStyle=document.documentElement.dataset.theme==='light'?'rgba(248,244,239,.88)':'rgba(18,18,31,.88)';
const room=Math.max(8,(W-28)/cam.z);
while(s.length>2&&ctx.measureText(s).width>room)s=s.slice(0,-2)+'…';
const edge=(W/2-12)/cam.z-ctx.measureText(s).width/2;
if(edge>0&&x>=W/2-cam.x-W/2/cam.z&&x<=W/2-cam.x+W/2/cam.z)x=clamp(x,W/2-cam.x-edge,W/2-cam.x+edge);
ctx.strokeText(s,x,y);ctx.fillStyle=col||CSSC('text');ctx.fillText(s,x,y);}
function draw(){
const dark=document.documentElement.dataset.theme!=='light';
ctx.clearRect(0,0,W,H);
const bg=ctx.createRadialGradient(W*.5,H*.45,0,W*.5,H*.45,Math.max(W,H)*.72);
bg.addColorStop(0,dark?'rgba(20,30,46,.5)':'rgba(226,234,244,.66)');bg.addColorStop(1,'rgba(0,0,0,0)');
ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
if(mode==='galaxy'){if(!stars)stars=starLayer();
const ox=((-cam.x*.14*cam.z)%stars.width+stars.width)%stars.width,oy=((-cam.y*.14*cam.z)%stars.height+stars.height)%stars.height;
ctx.globalAlpha=.92;ctx.drawImage(stars,ox-stars.width,oy-stars.height);ctx.drawImage(stars,ox,oy-stars.height);
ctx.drawImage(stars,ox-stars.width,oy);ctx.drawImage(stars,ox,oy);ctx.globalAlpha=1;}
ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-W/2+cam.x,-H/2+cam.y);
const rel=sel?neighbors(sel):(hover?neighbors(hover):null);
const alphaFor=id=>rel?(rel.has(id)?1:.15):1;
const lineC=dark?'rgba(215,211,226,':'rgba(60,80,110,';
if(P().grid&&mode!=='galaxy'){ctx.strokeStyle=dark?'rgba(255,255,255,.045)':'rgba(20,30,50,.06)';ctx.lineWidth=1;
for(let i=1;i<=4;i++){ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.11*i,0,6.2832);ctx.stroke();}}
if(!L)relayout();
if(L.mode==='galaxy'){
ctx.strokeStyle=dark?'rgba(215,211,226,.13)':'rgba(60,80,110,.14)';ctx.lineWidth=1;
L.items.forEach(o=>{ctx.beginPath();ctx.ellipse(W/2,H/2,o.orbit,o.orbit*.44,0,0,6.2832);ctx.stroke();});
if(!L.items.length){ctx.save();ctx.strokeStyle=CSSC('muted');ctx.setLineDash([5,6]);ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(W/2,H/2,42,0,6.2832);ctx.stroke();ctx.setLineDash([]);
ctx.strokeStyle=CSSC('teal');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2-11,H/2);ctx.lineTo(W/2+11,H/2);
ctx.moveTo(W/2,H/2-11);ctx.lineTo(W/2,H/2+11);ctx.stroke();
ctx.fillStyle=CSSC('muted');ctx.font='600 12px '+getComputedStyle(document.body).fontFamily;ctx.textAlign='center';
ctx.fillText(t('firstProject'),W/2,H/2+66);ctx.restore();}
L.items.slice().sort((a,b)=>a.depth-b.depth).forEach(o=>{const col=CSSC(secOf(o.n.sector).c);
ctx.globalAlpha=alphaFor(o.n.id);
const sp=sprite(col,o.r),sc=o.r/sp.r;
ctx.drawImage(sp.c,o.x-sp.half*sc,o.y-sp.half*sc,sp.half*2*sc,sp.half*2*sc);
o.sx=o.x;o.sy=o.y;o.sr=o.r;
if(o.n.meta&&o.n.meta.sample){ctx.save();ctx.strokeStyle=CSSC('warm');ctx.globalAlpha=.5;ctx.setLineDash([4,5]);ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(o.x,o.y,o.r+7,(o.r+7)*.48,-.34,0,6.2832);ctx.stroke();ctx.restore();}
if(sel===o.n.id||hover===o.n.id){ctx.strokeStyle=sel===o.n.id?CSSC('warm'):CSSC('teal');ctx.lineWidth=1.5;
ctx.beginPath();ctx.ellipse(o.x,o.y,o.r+8,(o.r+8)*.45,-.34,0,6.2832);ctx.stroke();}
(L.moons[o.n.id]||[]).forEach(m=>{const mx=o.x+Math.cos(m.a)*m.orb,my=o.y+Math.sin(m.a)*m.orb*.5;
m.sx=mx;m.sy=my;m.sr=m.r;const ms=sprite(col,Math.max(3,m.r*.8));
ctx.drawImage(ms.c,mx-ms.half*(m.r/ms.r),my-ms.half*(m.r/ms.r),ms.half*2*(m.r/ms.r),ms.half*2*(m.r/ms.r));});
if(P().labels&&(cam.z>.62||sel===o.n.id||hover===o.n.id))label(o.n.label,o.x,o.y+o.r+13,col);
ctx.globalAlpha=1;});
ctx.restore();return;}
if(L.mode==='rings'){
L.secs.forEach((s,i)=>{const a0=i*L.span-Math.PI/2+angle*.05;
ctx.strokeStyle=dark?'rgba(255,255,255,.05)':'rgba(20,30,50,.07)';ctx.lineWidth=1;
ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(W/2+Math.cos(a0)*L.base*1.06,H/2+Math.sin(a0)*L.base*1.06);ctx.stroke();
if(P().labels>0){const am=a0+L.span/2;ctx.save();ctx.fillStyle=CSSC(s.c);ctx.globalAlpha=.78;
ctx.font='600 12px '+getComputedStyle(document.body).getPropertyValue('--mono');ctx.textAlign='center';
ctx.fillText(s.l.toUpperCase(),W/2+Math.cos(am)*L.base*1.11,H/2+Math.sin(am)*L.base*1.11);ctx.restore();}});
const core=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,36);
core.addColorStop(0,hexA(CSSC('warm'),.5*P().glow+.16));core.addColorStop(1,'rgba(0,0,0,0)');
ctx.fillStyle=core;ctx.beginPath();ctx.arc(W/2,H/2,36,0,6.2832);ctx.fill();
ctx.fillStyle=CSSC('warm');ctx.beginPath();ctx.arc(W/2,H/2,4,0,6.2832);ctx.fill();
ctx.strokeStyle=hexA(CSSC('warm'),.5);ctx.lineWidth=1;ctx.beginPath();ctx.arc(W/2,H/2,11,0,6.2832);ctx.stroke();
const byId={};L.items.forEach(o=>byId[o.n.id]=o);
data.links.forEach(l=>{const a=byId[l.a],b=byId[l.b];if(!a||!b)return;
const on=rel?(rel.has(l.a)&&rel.has(l.b)):true;
ctx.strokeStyle=lineC+(P().link*(on?.5:.06)).toFixed(3)+')';ctx.lineWidth=on?1:.6;
ctx.beginPath();ctx.moveTo(a.x,a.y);
const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,k=P().curve;
ctx.quadraticCurveTo(W/2+(mx-W/2)*(1-k),H/2+(my-H/2)*(1-k),b.x,b.y);ctx.stroke();});
L.items.forEach(o=>{o.sx=o.x;o.sy=o.y;o.sr=o.r;const col=CSSC(secOf(o.n.sector).c);
ctx.globalAlpha=alphaFor(o.n.id);
const sp=sprite(col,o.r),sc=o.r/sp.r;
ctx.drawImage(sp.c,o.x-sp.half*sc,o.y-sp.half*sc,sp.half*2*sc,sp.half*2*sc);
if(o.n.kind==='cluster'){ctx.strokeStyle=hexA(col,.7);ctx.lineWidth=1;ctx.setLineDash([3,3]);
ctx.beginPath();ctx.arc(o.x,o.y,o.r+4,0,6.2832);ctx.stroke();ctx.setLineDash([]);
ctx.fillStyle=CSSC('strong');ctx.font='600 8px '+getComputedStyle(document.body).getPropertyValue('--mono');ctx.textAlign='center';
ctx.fillText('+'+o.n.count,o.x,o.y+o.r+11);}
if(sel===o.n.id){ctx.strokeStyle=CSSC('warm');ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(o.x,o.y,o.r+5,0,6.2832);ctx.stroke();}
if(P().labels>1&&(sel===o.n.id||hover===o.n.id))label(o.n.label,o.x,o.y+o.r+12,col);
ctx.globalAlpha=1;});
ctx.restore();return;}
if(L.mode==='tree'){
if(L.root){const r=L.root;r.sx=r.x;r.sy=r.y;r.sr=r.r;
const g=ctx.createRadialGradient(r.x,r.y,0,r.x,r.y,r.r*2.4);
g.addColorStop(0,hexA(CSSC('violet'),.5));g.addColorStop(1,'rgba(0,0,0,0)');
ctx.fillStyle=g;ctx.beginPath();ctx.arc(r.x,r.y,r.r*2.4,0,6.2832);ctx.fill();
ctx.fillStyle=CSSC('violet');ctx.beginPath();ctx.arc(r.x,r.y,r.r*.5,0,6.2832);ctx.fill();
ctx.strokeStyle=hexA(CSSC('violet'),.6);ctx.lineWidth=1;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,6.2832);ctx.stroke();
if(P().labels)label(r.n.label,r.x,r.y+r.r+14,CSSC('violet'));
L.groups.forEach(g2=>{const on=!sel||g2.items.some(n=>n.id===sel);
ctx.strokeStyle=lineC+(P().link*(on?.55:.08)).toFixed(3)+')';ctx.lineWidth=on?1.2:.7;
ctx.beginPath();ctx.moveTo(r.x+r.r,r.y);
ctx.bezierCurveTo(r.x+60,r.y,g2.x-60,g2.y,g2.x-56,g2.y);ctx.stroke();});}
L.groups.forEach(g2=>{const isActive=L.active&&g2.s.id===L.active.s.id;
const on=!sel||g2.items.some(n=>n.id===sel);
const w=114,h=34;g2.sx=g2.x;g2.sy=g2.y;g2.sw=w;g2.sh=h;
ctx.globalAlpha=on?1:.22;
ctx.fillStyle=dark?'rgba(34,34,54,.95)':'rgba(255,255,255,.95)';
roundRect(ctx,g2.x-w/2,g2.y-h/2,w,h,6);ctx.fill();
ctx.strokeStyle=isActive?CSSC('warm'):hexA(CSSC(g2.s.c),.5);ctx.lineWidth=isActive?1.7:1;
roundRect(ctx,g2.x-w/2,g2.y-h/2,w,h,6);ctx.stroke();
ctx.fillStyle=CSSC(g2.s.c);ctx.fillRect(g2.x-w/2,g2.y-h/2,2,h);
ctx.fillStyle=CSSC('strong');ctx.font='600 13px '+getComputedStyle(document.body).getPropertyValue('--mono');ctx.textAlign='left';
ctx.fillText(String(g2.items.length),g2.x-w/2+11,g2.y-1);
ctx.fillStyle=CSSC('muted');ctx.font='600 8.5px '+getComputedStyle(document.body).getPropertyValue('--mono');
ctx.fillText(g2.s.l.toUpperCase().slice(0,17),g2.x-w/2+11,g2.y+11);
ctx.globalAlpha=1;
if(isActive)g2.items.slice(0,26).forEach((n,i)=>{const f=L.fan[i];if(!f||f.n.id!==n.id)return;
ctx.strokeStyle=hexA(CSSC(g2.s.c),P().link*(sel&&sel!==n.id?.18:.55));ctx.lineWidth=sel===n.id?1.7:.9;
ctx.beginPath();ctx.moveTo(g2.x+w/2,g2.y);
const c1=g2.x+w/2+(f.x-g2.x)*P().curve,c2=f.x-(f.x-g2.x)*P().curve;
ctx.bezierCurveTo(c1,g2.y,c2,f.y,f.x-8,f.y);ctx.stroke();});});
L.fan.forEach(f=>{f.sx=f.x;f.sy=f.y;f.sr=8;
const on=!sel||sel===f.n.id;ctx.globalAlpha=on?1:.18;
const col=CSSC(secOf(f.n.sector).c);
ctx.fillStyle=col;ctx.beginPath();ctx.arc(f.x,f.y,sel===f.n.id?5:3.2,0,6.2832);ctx.fill();
if(sel===f.n.id){ctx.strokeStyle=CSSC('warm');ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(f.x,f.y,9,0,6.2832);ctx.stroke();}
if(P().labels){ctx.fillStyle=on?CSSC('text'):CSSC('muted');ctx.font='500 12px '+getComputedStyle(document.body).fontFamily;ctx.textAlign='left';
ctx.fillText(f.n.label.slice(0,34)+(f.n.label.length>34?'…':''),f.x+10,f.y+3);}
ctx.globalAlpha=1;});
ctx.restore();return;}
const R=L.R;
ctx.strokeStyle=dark?'rgba(255,255,255,.06)':'rgba(20,30,50,.08)';ctx.lineWidth=1;
ctx.beginPath();ctx.arc(W/2,H/2,R,0,6.2832);ctx.stroke();
const byId={};L.items.forEach(o=>byId[o.n.id]=o);
data.links.forEach(l=>{const a=byId[l.a],b=byId[l.b];if(!a||!b)return;
const on=rel?(rel.has(l.a)&&rel.has(l.b)):true;
const col=CSSC(secOf(a.n.sector).c);
ctx.strokeStyle=hexA(col,P().link*(on?.55:.05));ctx.lineWidth=on?1.3:.6;
ctx.beginPath();ctx.moveTo(a.x,a.y);
const k=1-P().curve;
ctx.quadraticCurveTo(W/2+(a.x-W/2)*k*.2,H/2+(a.y-H/2)*k*.2,W/2+(b.x-W/2)*k*.2,H/2+(b.y-H/2)*k*.2);
ctx.quadraticCurveTo(W/2+(b.x-W/2)*k*.2,H/2+(b.y-H/2)*k*.2,b.x,b.y);ctx.stroke();});
L.items.forEach(o=>{o.sx=o.x;o.sy=o.y;o.sr=o.r+5;
const col=CSSC(secOf(o.n.sector).c),on=alphaFor(o.n.id);
ctx.globalAlpha=on;
ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a);
ctx.fillStyle=col;roundRect(ctx,-3,-7,6,14,2);ctx.fill();
const q1=Math.min(1,(o.n.count||0)/8),q2=o.n.kind==='project'?linksOf(o.n.ref).filter(l=>l.status==='include').length/Math.max(1,o.n.count||1):0;
ctx.fillStyle=CSSC('teal');ctx.beginPath();ctx.arc(-6,-4+ -6*q1,1.9,0,6.2832);ctx.fill();
ctx.fillStyle=CSSC('warm');ctx.beginPath();ctx.arc(6,-4+ -6*q2,1.9,0,6.2832);ctx.fill();
if(sel===o.n.id){ctx.strokeStyle=CSSC('warm');ctx.lineWidth=1.5;roundRect(ctx,-6,-10,12,20,3);ctx.stroke();}
ctx.restore();
if(P().labels){ctx.save();ctx.translate(o.x,o.y);
const flip=Math.cos(o.a)<0;ctx.rotate(o.a+(flip?Math.PI:0));
ctx.fillStyle=on>.5?CSSC('text'):CSSC('muted');ctx.font='500 12px '+getComputedStyle(document.body).fontFamily;
ctx.textAlign=flip?'right':'left';ctx.fillText(o.n.label.slice(0,26),flip?-13:13,3);ctx.restore();}
ctx.globalAlpha=1;});
ctx.restore();}
function hit(px,py){const X=(px-W/2)/cam.z+W/2-cam.x,Y=(py-H/2)/cam.z+H/2-cam.y;
if(!L)return null;
if(L.mode==='tree'){
for(const f of L.fan)if(Math.hypot(X-f.sx,Y-f.sy)<10)return f.n.id;
for(const g of L.groups)if(Math.abs(X-g.sx)<g.sw/2&&Math.abs(Y-g.sy)<g.sh/2)return (g.items[0]||{}).id||null;
if(L.root&&Math.hypot(X-L.root.sx,Y-L.root.sy)<L.root.sr+6)return L.root.n.id;return null;}
const arr=L.items||[];
for(let i=arr.length-1;i>=0;i--){const o=arr[i];if(o.sr&&Math.hypot(X-o.sx,Y-o.sy)<o.sr+6)return o.n.id;}
if(L.moons)for(const k in L.moons)for(const m of L.moons[k])if(m.sx&&Math.hypot(X-m.sx,Y-m.sy)<m.sr+6)return k;
return null;}
function frame(ts){if(!alive)return;raf=requestAnimationFrame(frame);if(document.hidden||listMode)return;
const dt=Math.min(.05,(ts-last)/1000||.016);
if(last&&dt>.032)slow++;else slow=Math.max(0,slow-1);
if(slow>90&&V.settings.g.dpr>1){V.settings.g.dpr=1;resize();slow=0;}
last=ts;
const moving=Math.abs(cam.tx-cam.x)>.05||Math.abs(cam.ty-cam.y)>.05||Math.abs(cam.tz-cam.z)>.002;
const anim=!paused&&document.documentElement.dataset.motion!=='off'&&P().spin>0;
if(!anim&&!moving&&!dirty)return;
cam.x+=(cam.tx-cam.x)*.15;cam.y+=(cam.ty-cam.y)*.15;cam.z+=(cam.tz-cam.z)*.15;
if(anim){angle+=dt*P().spin*(document.documentElement.dataset.motion==='subtle'?.4:1);relayout();}
draw();dirty=false;}
const down=e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
if(ptrs.size===2){const a=Array.from(ptrs.values());pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}};
const move=e=>{const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
if(ptrs.has(e.pointerId)){const p=ptrs.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;
ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved+=Math.abs(dx)+Math.abs(dy);
if(ptrs.size===2){const a=Array.from(ptrs.values()),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
if(pinch>0)zoomAt(px,py,d/pinch);pinch=d;}else{cam.tx-=dx/cam.z;cam.ty-=dy/cam.z;dirty=true;}
untip();return;}
const id=hit(px,py);
if(id!==hover){hover=id;dirty=true;}
cv.style.cursor=id?'pointer':'grab';
if(id){const n=visibleNodes().find(x=>x.id===id)||data.nodes.find(x=>x.id===id);
if(n)tip(`<b class="strong">${esc(n.label.slice(0,80))}</b><br><span class="dim">${esc(n.kind)} · ${esc(secOf(n.sector).l)}${n.count?' · '+n.count+' links':''}</span>`,e.clientX,e.clientY);}
else untip();};
const up=e=>{ptrs.delete(e.pointerId);
if(moved<6){const r=cv.getBoundingClientRect(),id=hit(e.clientX-r.left,e.clientY-r.top);
if(id&&id.startsWith('cluster:')){filters=new Set([id.slice(8)]);opt.onFilter&&opt.onFilter(filters);sel=null;opt.onSelect&&opt.onSelect(null);relayout();return;}
sel=id;opt.onSelect&&opt.onSelect(id);relayout();
if(id){originBox={rect:{left:e.clientX-12,top:e.clientY-12,width:24,height:24},time:performance.now()};
if(!document.body.classList.contains('focus')){document.body.dataset.r='1';glowAt($('#railR .hd'))}}}
pinch=0;};
function zoomAt(px,py,f){const nz=clamp(cam.tz*f,.35,3.2);
cam.tx+=(px-W/2)*(1/cam.tz-1/nz);cam.ty+=(py-H/2)*(1/cam.tz-1/nz);cam.tz=nz;dirty=true;}
const wheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0012));};
const leave=()=>{hover=null;untip();dirty=true;};
function focusSel(){if(!L||!sel)return;const o=(L.items||[]).find(i=>i.n.id===sel);
if(o){cam.tx=-(o.x-W/2);cam.ty=-(o.y-H/2);cam.tz=Math.max(cam.tz,1.3);dirty=true;}}
const key=e=>{const ns=visibleNodes();if(!ns.length)return;
if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();const i=ns.findIndex(n=>n.id===sel);sel=ns[(i+1)%ns.length].id;opt.onSelect&&opt.onSelect(sel);relayout();focusSel();}
else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();const i=ns.findIndex(n=>n.id===sel);sel=ns[(i-1+ns.length)%ns.length].id;opt.onSelect&&opt.onSelect(sel);relayout();focusSel();}
else if(e.key==='Enter'&&sel){e.preventDefault();opt.onOpen&&opt.onOpen(sel);}
else if(e.key==='+'||e.key==='=')zoomAt(W/2,H/2,1.2);
else if(e.key==='-')zoomAt(W/2,H/2,1/1.2);
else if(e.key.toLowerCase()==='f')fit();};
function fit(){cam.tx=0;cam.ty=0;cam.tz=1;dirty=true;}
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',leave);cv.addEventListener('wheel',wheel,{passive:false});
cv.addEventListener('keydown',key);
const ro=new ResizeObserver(()=>{if(alive){resize();relayout()}});ro.observe(host);
resize();relayout();raf=requestAnimationFrame(frame);
return{
setMode(m){mode=m;sel=null;fit();relayout();},
setData(d){data=d;relayout();},
setSel(id){sel=id;relayout();if(id)focusSel();},
setFilters(f){filters=new Set(f);relayout();},
getFilters(){return filters;},
visibleNodes,
zoomBy(f){zoomAt(W/2,H/2,f);},fit,
setPaused(v){paused=v;dirty=true;},isPaused:()=>paused,
setList(v){listMode=v;dirty=true;},
refresh(){sprites.clear();stars=null;relayout();},
focus(q){const n=visibleNodes().find(x=>x.label.toLowerCase().includes(String(q).toLowerCase()));
if(!n)return false;sel=n.id;opt.onSelect&&opt.onSelect(sel);relayout();focusSel();return true;},
randomize(){seedN=Math.random()*1000;angle=Math.random()*6.28;sprites.clear();stars=null;relayout();},
exportPNG(){const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='strigidex-'+mode+'.png';a.click();},
destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();untip();cv.remove();sprites.clear();stars=null;}};}
/* ══════════════ 12 · STRAND ══════════════ */
function strand(host,getActive){
const cv=document.createElement('canvas');host.appendChild(cv);const g=cv.getContext('2d');
let W=2,H=2,raf=0,alive=true,still=null;
function size(){still=null;const r=host.getBoundingClientRect();W=Math.max(2,r.width);H=Math.max(2,r.height);
const d=Math.min(devicePixelRatio||1,1.6);cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);}
const ro=new ResizeObserver(thr(size,150));ro.observe(host);size();
const N=68,pts=[];for(let i=0;i<N;i++)pts.push({p:i/N,o:Math.random()*6.28,s:.6+Math.random()*.8});
function ha(h,a){if(!h||h[0]!=='#')return 'rgba(127,127,127,'+a+')';const n=parseInt(h.slice(1),16);
return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
function frame(ts){if(!alive)return;raf=requestAnimationFrame(frame);
if(document.hidden)return;
const active=getActive()&&document.documentElement.dataset.motion!=='off';
if(!active&&still===document.documentElement.dataset.theme)return;
still=active?null:document.documentElement.dataset.theme;
g.clearRect(0,0,W,H);
const tm=active?ts/1000:0,dark=document.documentElement.dataset.theme!=='light';
const grd=g.createLinearGradient(0,0,W,H);
grd.addColorStop(0,dark?'rgba(20,32,52,.55)':'rgba(220,230,242,.55)');grd.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=grd;g.fillRect(0,0,W,H);
for(let s=0;s<2;s++){g.beginPath();
for(let i=0;i<=N;i++){const u=i/N,x=u*W;
const y=H/2+Math.sin(u*7+tm*(active?1.1:0)+s*Math.PI)*H*.19*Math.sin(u*Math.PI)+Math.sin(u*17+tm*.6)*4;
i?g.lineTo(x,y):g.moveTo(x,y);}
g.strokeStyle=s?ha(CSSC('info'),.34):ha(CSSC('teal'),.5);g.lineWidth=1.4;g.stroke();}
pts.forEach((p,i)=>{const u=p.p,x=u*W;
const y=H/2+Math.sin(u*7+tm*(active?1.1:0))*H*.19*Math.sin(u*Math.PI)+Math.sin(u*17+tm*.6)*4;
const r=(i%9===0?3.2:1.5)*(active?1+.25*Math.sin(tm*3+p.o):1);
const col=i%9===0?CSSC('live'):CSSC('teal');
const gl=g.createRadialGradient(x,y,0,x,y,r*4);
gl.addColorStop(0,ha(col,active?.5:.18));gl.addColorStop(1,'rgba(0,0,0,0)');
g.fillStyle=gl;g.beginPath();g.arc(x,y,r*4,0,6.2832);g.fill();
g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();
if(active)p.p=(p.p+.0006*p.s)%1;});
if(!active){g.fillStyle=ha(CSSC('muted'),.55);g.font='600 12px '+getComputedStyle(document.body).getPropertyValue('--mono');
g.textAlign='center';g.fillText('IDLE — NO PROCESS RUNNING',W/2,H-14);}}
raf=requestAnimationFrame(frame);
return{destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();cv.remove();}};}
/* ══════════════ 13 · OWL ══════════════ */
const owl={cv:null,g:null,raf:0,alive:false,holder:null,body:null,
st:{blink:0,gx:0,gy:0,tx:0,ty:0,mood:'idle',wave:0,nb:2.5,bt:-1}};
function owlBody(){if(owl.body)return owl.body;const c=document.createElement('canvas');c.width=c.height=160;
const g=c.getContext('2d');g.save();g.translate(80,92);
g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,50,28,5,0,0,6.2832);g.fill();
const bg=g.createLinearGradient(0,-20,0,54);bg.addColorStop(0,'#2B3A4E');bg.addColorStop(1,'#111820');
g.fillStyle=bg;g.beginPath();g.ellipse(0,20,31,36,0,0,6.2832);g.fill();
g.fillStyle='#3C5165';g.beginPath();g.ellipse(0,27,20,25,0,0,6.2832);g.fill();
g.strokeStyle='rgba(12,18,26,.5)';g.lineWidth=1.3;
for(let r=0;r<4;r++)for(let c2=-2;c2<=2;c2++){const fx=c2*8+(r%2?4:0),fy=13+r*9;
if(fx*fx/360+(fy-27)*(fy-27)/600>1)continue;g.beginPath();g.arc(fx,fy,4.4,.15*Math.PI,.85*Math.PI);g.stroke();}
g.restore();owl.body=c;return c;}
function drawOwl(time){const c=owl.cv,g=owl.g;if(!c||!g)return;
const w=c.width,s=w/160,st=owl.st;g.clearRect(0,0,w,w);
const br=document.documentElement.dataset.motion!=='off'?1+Math.sin(time*1.6)*.012:1;
g.save();g.translate(w/2,w*.58);g.scale(s,s*br);
g.drawImage(owlBody(),-80,-w*.58/s,160,160);
const wa=st.wave>0?(-.9*st.wave+Math.sin(time*9)*.22*st.wave):0;
const wing=(side,ang)=>{g.save();g.translate(side*26,6);g.rotate(side*.18+ang*side);
const wg=g.createLinearGradient(0,-18,0,26);wg.addColorStop(0,'#243342');wg.addColorStop(1,'#111820');
g.fillStyle=wg;g.beginPath();g.ellipse(0,8,10,24,0,0,6.2832);g.fill();g.restore();};
wing(-1,0);wing(1,wa);
g.save();g.translate(st.gx*2,-26);g.rotate(st.gx*.07+(st.mood==='think'?.13:0));
g.fillStyle='#243342';
g.beginPath();g.moveTo(-21,-20);g.lineTo(-29,-35);g.lineTo(-11,-26);g.closePath();g.fill();
g.beginPath();g.moveTo(21,-20);g.lineTo(29,-35);g.lineTo(11,-26);g.closePath();g.fill();
const hg=g.createLinearGradient(0,-32,0,26);hg.addColorStop(0,'#33465A');hg.addColorStop(1,'#161F2A');
g.fillStyle=hg;g.beginPath();g.arc(0,-2,28,0,6.2832);g.fill();
g.fillStyle='#E8E2D4';g.beginPath();g.arc(-11,-3,14,0,6.2832);g.fill();g.beginPath();g.arc(11,-3,14,0,6.2832);g.fill();
const eye=ex=>{g.fillStyle='#F7F3E8';g.beginPath();g.arc(ex,-4,10.2,0,6.2832);g.fill();
const ig=g.createRadialGradient(ex-1,-5,1,ex,-4,7);ig.addColorStop(0,'#F0D68F');ig.addColorStop(.6,'#FFD391');ig.addColorStop(1,'#8A6520');
g.fillStyle=ig;g.beginPath();g.arc(ex+st.gx*2.3,-4+st.gy*2,6.9,0,6.2832);g.fill();
g.fillStyle='#0B1017';g.beginPath();g.arc(ex+st.gx*2.9,-4+st.gy*2.3,3.3,0,6.2832);g.fill();
g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(ex+st.gx*2.9-1.2,-5.5+st.gy*2.3,1.1,0,6.2832);g.fill();
if(st.blink>.02){g.save();g.beginPath();g.arc(ex,-4,10.4,0,6.2832);g.clip();g.fillStyle='#2B3A4E';g.fillRect(ex-11,-15,22,22*st.blink);g.restore();}};
eye(-11);eye(11);
g.strokeStyle='#161F2A';g.lineWidth=1.8;g.lineCap='round';
g.beginPath();g.arc(-11,-8,11.5,1.15*Math.PI,1.85*Math.PI);g.stroke();
g.beginPath();g.arc(11,-8,11.5,1.15*Math.PI,1.85*Math.PI);g.stroke();
g.fillStyle='#FFD391';g.beginPath();g.moveTo(-4,4);g.lineTo(4,4);g.lineTo(0,12);g.closePath();g.fill();
g.restore();
if(st.mood==='happy'||st.wave>0){const tw=.6+.4*Math.sin(time*5);
g.fillStyle='rgba(164,223,217,'+tw+')';g.save();g.translate(33,-50);g.rotate(time*.5);
g.beginPath();for(let i=0;i<8;i++){const r=i%2?2:6,a=i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.fill();g.restore();}
g.restore();
if(owl.fab && owl.fab!==owl.holder && owl.fab.offsetWidth){
 let mirror=owl.fab.firstElementChild;
 if(!mirror){mirror=document.createElement('canvas');mirror.width=mirror.height=w;owl.fab.appendChild(mirror);}
 const mg=mirror.getContext('2d');mg.clearRect(0,0,mirror.width,mirror.height);mg.drawImage(c,0,0,mirror.width,mirror.height);
}}
function owlLoop(ts){if(!owl.alive)return;owl.raf=requestAnimationFrame(owlLoop);if(document.hidden)return;
const time=ts/1000,st=owl.st;
if(document.documentElement.dataset.motion==='off'){if(!owl.still)drawOwl(0);owl.still=true;return;}owl.still=false;
st.gx+=(st.tx-st.gx)*.08;st.gy+=(st.ty-st.gy)*.08;
if(st.bt<0&&time>st.nb)st.bt=time;
if(st.bt>=0){const p=(time-st.bt)/.22;st.blink=p<.5?p*2:Math.max(0,2-p*2);
if(p>=1){st.bt=-1;st.blink=0;st.nb=time+2.5+Math.random()*4;}}
st.wave+=((st.mood==='wave'?1:0)-st.wave)*.1;
drawOwl(time);}
function owlMount(holder,size){if(!holder)return;
if(!owl.cv){owl.cv=document.createElement('canvas');owl.g=owl.cv.getContext('2d');}
owl.holder=holder;holder.appendChild(owl.cv);
const d=Math.min(devicePixelRatio||1,2);owl.cv.width=size*d;owl.cv.height=size*d;
owl.cv.style.removeProperty('width');owl.cv.style.removeProperty('height');
if(holder.id==='owlFab')owl.fab=holder;
owl.still=false;if(!owl.alive){owl.alive=true;owl.raf=requestAnimationFrame(owlLoop);}
if(!owl._gaze){owl._gaze=thr(e=>{owl.st.tx=clamp(e.clientX/innerWidth*2-1,-1,1);owl.st.ty=clamp(e.clientY/innerHeight*2-1,-1,1);},60);
addEventListener('pointermove',owl._gaze,{passive:true});}}
/* ══════════════ 14 · PROVIDERS ══════════════ */
const PROVIDERS=[{id:'openalex',name:'OpenAlex',c:'violet',caps:{oa:1,type:1,cited:1,abs:1}},
{id:'crossref',name:'Crossref',c:'warm',caps:{oa:0,type:1,cited:1,abs:1}},
{id:'europepmc',name:'Europe PMC',c:'teal',caps:{oa:1,type:0,cited:0,abs:1}},
{id:'pubmed',name:'PubMed',c:'info',caps:{oa:0,type:0,cited:0,abs:0}}];
const cache=new Map();
function fj(url,signal,to){const c=new AbortController();const tm=setTimeout(()=>c.abort(),to||16000);
const ab=()=>c.abort();signal&&signal.addEventListener('abort',ab);
V.usage.req=(V.usage.req||0)+1;
const native=window.__TAURI__?.core;
return (native?native.invoke('literature',{url:String(url)}).then(x=>{if(c.signal.aborted)throw new DOMException('Aborted','AbortError');return new Response(x.body,{status:x.status})}):fetch(url,{signal:c.signal,headers:{Accept:'application/json'}})).then(r=>{
if(r.status===429){const e=new Error('rate');e.code=429;e.ra=+r.headers.get('retry-after')||30;throw e;}
if(!r.ok){const e=new Error('http');e.code=r.status;throw e;}return r.json();})
.finally(()=>{clearTimeout(tm);signal&&signal.removeEventListener('abort',ab);});}
const invAbs=i=>{if(!i)return '';const p=[];Object.keys(i).forEach(w=>i[w].forEach(x=>p[x]=w));return p.join(' ');};
const strip=a=>{if(!a)return '';try{return new DOMParser().parseFromString(a,'text/html').body.textContent.trim();}catch(e){return String(a).replace(/<[^>]*>/g,'');}};
const cdoi=d=>d?String(d).replace(/^https?:\/\/doi\.org\//i,'').toLowerCase().trim():null;
function mOA(o){const r={provider:'openalex',nativeId:o.id,title:o.display_name||'Untitled',
authors:(o.authorships||[]).map(a=>a.author&&a.author.display_name).filter(Boolean),year:o.publication_year||null,
venue:(o.primary_location&&o.primary_location.source&&o.primary_location.source.display_name)||'',type:o.type||'article',
doi:cdoi(o.doi),pmid:null,url:o.doi||o.id,abstract:invAbs(o.abstract_inverted_index),oa:!!(o.open_access&&o.open_access.is_oa),
citedBy:o.cited_by_count||0,pdfUrl:(o.best_oa_location&&o.best_oa_location.pdf_url)||null,retracted:!!o.is_retracted};
r.id=canon(r);r.providers=['openalex'];return r;}
function mCR(i){const r={provider:'crossref',nativeId:i.DOI||i.URL,title:(i.title&&i.title[0])||'Untitled',
authors:(i.author||[]).map(a=>((a.given||'')+' '+(a.family||'')).trim()).filter(Boolean),
year:(i.issued&&i.issued['date-parts']&&i.issued['date-parts'][0]&&i.issued['date-parts'][0][0])||null,
venue:(i['container-title']&&i['container-title'][0])||'',type:i.type||'article',doi:cdoi(i.DOI),pmid:null,
url:i.URL||(i.DOI?'https://doi.org/'+i.DOI:''),abstract:strip(i.abstract),oa:null,citedBy:i['is-referenced-by-count']||0,pdfUrl:null,
retracted:(i['update-to']||[]).some(u=>/retract/i.test(u.type||''))};
r.id=canon(r);r.providers=['crossref'];return r;}
function mEP(i){const oa=i.isOpenAccess==='Y';
const r={provider:'europepmc',nativeId:i.source+':'+i.id,title:i.title||'Untitled',authors:(i.authorString||'').split(/;\s*/).filter(Boolean),
year:+i.pubYear||null,venue:(i.journalInfo&&i.journalInfo.journal&&i.journalInfo.journal.title)||'',type:'article',
doi:cdoi(i.doi),pmid:i.pmid||null,url:i.doi?'https://doi.org/'+i.doi:(i.pmid?'https://europepmc.org/article/MED/'+i.pmid:''),
abstract:i.abstractText||'',oa,citedBy:+it0(i.citedByCount),pdfUrl:(oa&&i.pmcid)?'https://europepmc.org/articles/'+i.pmcid+'?pdf=render':null};
r.id=canon(r);r.providers=['europepmc'];return r;}
const it0=v=>Number.isFinite(+v)?+v:0;
function mPM(s){const d=(s.articleids||[]).find(x=>x.idtype==='doi');
const r={provider:'pubmed',nativeId:s.uid,title:s.title||'Untitled',authors:(s.authors||[]).map(a=>a.name).filter(Boolean),
year:(s.pubdate||'').slice(0,4)||null,venue:s.fulljournalname||s.source||'',type:'article',doi:d?cdoi(d.value):null,pmid:s.uid,
url:'https://pubmed.ncbi.nlm.nih.gov/'+s.uid+'/',abstract:'',oa:null,citedBy:0,pdfUrl:null};
r.id=canon(r);r.providers=['pubmed'];return r;}
const OAT={article:'article',review:'review',preprint:'preprint',book:'book'},CRT={article:'journal-article',review:'journal-article',preprint:'posted-content',book:'book'};
function pURL(pid,o){const f=o.filters||{},pg=o.page||1,per=o.perPage||25,s=o.sort||'relevance',m=V.settings.email;
if(pid==='openalex'){const fl=[];if(f.y1||f.y2)fl.push('publication_year:'+(f.y1||1900)+'-'+(f.y2||new Date().getFullYear()));
if(f.oa)fl.push('open_access.is_oa:true');if(f.type&&OAT[f.type])fl.push('type:'+OAT[f.type]);
const sm={relevance:'relevance_score:desc',newest:'publication_date:desc',cited:'cited_by_count:desc'};
return 'https://api.openalex.org/works?search='+encodeURIComponent(o.query)+'&page='+pg+'&per-page='+per+'&sort='+(sm[s]||sm.relevance)+
(fl.length?'&filter='+encodeURIComponent(fl.join(',')):'')+(m?'&mailto='+encodeURIComponent(m):'');}
if(pid==='crossref'){const fl=[];if(f.y1)fl.push('from-pub-date:'+f.y1+'-01-01');if(f.y2)fl.push('until-pub-date:'+f.y2+'-12-31');
if(f.type&&CRT[f.type])fl.push('type:'+CRT[f.type]);
const sm={relevance:'score',newest:'published',cited:'is-referenced-by-count'};
return 'https://api.crossref.org/works?query='+encodeURIComponent(o.query)+'&rows='+per+'&offset='+((pg-1)*per)+'&sort='+(sm[s]||'score')+'&order=desc'+
(fl.length?'&filter='+encodeURIComponent(fl.join(',')):'')+(m?'&mailto='+encodeURIComponent(m):'');}
if(pid==='pubmed'){let q=o.query;if(f.y1||f.y2)q+=' AND '+(f.y1||1900)+'/'+(f.y2||new Date().getFullYear())+'[dp]';
if(f.oa)q+=' AND free full text[sb]';
return 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax='+per+'&retstart='+((pg-1)*per)+
'&sort='+(s==='newest'?'pub_date':'relevance')+'&term='+encodeURIComponent(q)+'&tool=strigidex'+(m?'&email='+encodeURIComponent(m):'');}
let q=o.query;if(f.y1||f.y2)q+=' AND FIRST_PDATE:['+(f.y1||1900)+'-01-01 TO '+(f.y2||new Date().getFullYear())+'-12-31]';
if(f.oa)q+=' AND OPEN_ACCESS:y';
let u='https://www.ebi.ac.uk/europepmc/webservices/rest/search?query='+encodeURIComponent(q)+'&format=json&resultType=core&pageSize='+per+'&page='+pg;
if(s==='newest')u+='&sort='+encodeURIComponent('P_PDATE_D desc');return u;}
function search(pid,o){const t0=performance.now(),url=pURL(pid,o),hit=cache.get(url);
if(hit&&now()-hit.ts<6e5)return Promise.resolve({...hit.res,ms:0,cached:true});
const m=V.settings.email;let chain;
if(pid==='pubmed')chain=fj(url,o.signal).then(d=>{const ids=(d.esearchresult&&d.esearchresult.idlist)||[],total=+(d.esearchresult&&d.esearchresult.count)||0;
if(!ids.length)return{items:[],total};
return fj('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id='+ids.join(',')+'&tool=strigidex'+(m?'&email='+encodeURIComponent(m):''),o.signal)
.then(sd=>({items:ids.map(i=>(sd.result||{})[i]).filter(Boolean).map(mPM),total}));});
else chain=fj(url,o.signal).then(d=>{
if(pid==='openalex')return{items:(d.results||[]).map(mOA),total:(d.meta&&d.meta.count)||0};
if(pid==='crossref')return{items:((d.message&&d.message.items)||[]).map(mCR),total:(d.message&&d.message['total-results'])||0};
return{items:((d.resultList&&d.resultList.result)||[]).map(mEP),total:+d.hitCount||0};});
return chain.then(p=>{const res={provider:pid,items:p.items,total:p.total,url,ms:Math.round(performance.now()-t0),status:'ok'};
cache.set(url,{ts:now(),res});if(cache.size>110)cache.delete(Array.from(cache.keys())[0]);return res;})
.catch(e=>{const b={provider:pid,items:[],total:0,url};
if(e&&e.name==='AbortError')return{...b,status:'cancelled',error:'Cancelled or timed out'};
if(e&&e.code===429)return{...b,status:'rate',error:'Rate limited — retry ~'+e.ra+'s'};
if(!navigator.onLine)return{...b,status:'offline',error:'Offline'};
return{...b,status:'error',error:e&&e.code?'HTTP '+e.code:'Request failed'};});}
function merge(res,order){const lists=order.map(p=>(res[p]&&res[p].items)||[]),seen=new Map(),out=[];
const mx=Math.max(0,...lists.map(l=>l.length));
for(let i=0;i<mx;i++)for(const l of lists){const r=l[i];if(!r)continue;
const e=seen.get(r.id);if(e){if(!e.providers.includes(r.provider))e.providers.push(r.provider);if(!e.abstract&&r.abstract)e.abstract=r.abstract;continue;}
const c={...r,providers:(r.providers||[r.provider]).slice()};seen.set(r.id,c);out.push(c);}return out;}
function lookup(v){v=String(v||'').trim();if(!v)return Promise.reject(new Error('Enter a DOI or PMID'));
const d=v.replace(/^https?:\/\/doi\.org\//i,'');
if(/^10\.\S+\/\S+$/.test(d))return fj('https://api.crossref.org/works/'+encodeURIComponent(d)).then(x=>mCR(x.message));
if(/^\d{1,9}$/.test(v))return fj('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id='+v+'&tool=strigidex')
.then(x=>{const s=x.result&&x.result[v];if(!s)throw new Error('PMID not found');return mPM(s);});
return Promise.reject(new Error('Enter a valid DOI or numeric PMID'));}
/* ══════════════ 15 · CITATIONS ══════════════ */
function splitN(n){const p=String(n).trim().split(/\s+/);if(p.length===1)return{l:p[0],i:''};const l=p.pop();
return{l,i:p.map(x=>x[0]?x[0].toUpperCase()+'.':'').join(' ')};}
function cite(r,st){const ti=(r.title||'Untitled').replace(/\.$/,''),y=r.year||'n.d.',ns=r.authors||[];
if(st==='vancouver'){let v=ns.slice(0,6).map(n=>{const s=splitN(n);return s.l+' '+s.i.replace(/[.\s]/g,'');}).join(', ');
if(ns.length>6)v+=', et al';return (v||'Unknown author')+'. '+ti+'. '+(r.venue||'')+'. '+y+(r.doi?'. doi:'+r.doi:'')+'.';}
if(st==='ieee'){let i=ns.slice(0,6).map(n=>{const s=splitN(n);return (s.i?s.i+' ':'')+s.l;}).join(', ');
if(ns.length>6)i+=', et al.';return (i||'Unknown author')+', "'+ti+'," '+(r.venue||'')+', '+y+(r.doi?', doi: '+r.doi:'')+'.';}
if(st==='harvard'){const h=ns.slice(0,3).map(n=>{const s=splitN(n);return s.l+', '+s.i;}).join(', ');
return (h||'Unknown author')+' ('+y+') ‘'+ti+'’, '+(r.venue||'')+(r.doi?'. doi:'+r.doi:'')+'.';}
const a=ns.slice(0,20).map(n=>{const s=splitN(n);return s.i?s.l+', '+s.i:s.l;});
const au=a.length>1?a.slice(0,-1).join(', ')+', & '+a[a.length-1]:(a[0]||'Unknown author');
return au+' ('+y+'). '+ti+'. '+(r.venue||'')+'. '+(r.doi?'https://doi.org/'+r.doi:(r.url||''));}
const toBib=rs=>rs.map(r=>{const k=(splitN((r.authors&&r.authors[0])||'anon').l.toLowerCase().replace(/[^a-z]/g,'')||'ref')+(r.year||'');
const f=['  title = {'+(r.title||'')+'}','  author = {'+(r.authors||[]).join(' and ')+'}'];
if(r.year)f.push('  year = {'+r.year+'}');if(r.venue)f.push('  journal = {'+r.venue+'}');
if(r.doi)f.push('  doi = {'+r.doi+'}');if(r.url)f.push('  url = {'+r.url+'}');
return '@article{'+k+',\n'+f.join(',\n')+'\n}';}).join('\n\n');
const toRIS=rs=>rs.map(r=>{const l=['TY  - JOUR','TI  - '+(r.title||'')];
(r.authors||[]).forEach(a=>l.push('AU  - '+a));if(r.year)l.push('PY  - '+r.year);
if(r.venue)l.push('JO  - '+r.venue);if(r.doi)l.push('DO  - '+r.doi);if(r.url)l.push('UR  - '+r.url);
l.push('ER  - ');return l.join('\n');}).join('\n\n');
const toCSL=rs=>JSON.stringify(rs.map(r=>({id:r.id,type:/book/i.test(r.type||'')?'book':'article-journal',title:r.title,
author:(r.authors||[]).map(n=>{const s=splitN(n);return{family:s.l,given:s.i.replace(/\./g,'').trim()};}),
issued:r.year?{'date-parts':[[r.year]]}:undefined,'container-title':r.venue,DOI:r.doi,PMID:r.pmid,URL:r.url,abstract:r.abstract})),null,2);
function expRefs(rs,f){const s=isoD(now());
if(f==='bib')dl('strigidex-'+s+'.bib',toBib(rs),'application/x-bibtex');
else if(f==='ris')dl('strigidex-'+s+'.ris',toRIS(rs),'application/x-research-info-systems');
else if(f==='csl')dl('strigidex-'+s+'.json',toCSL(rs),'application/json');
else if(f==='csv')dl('strigidex-'+s+'.csv',csvR([['title','authors','year','venue','doi','url']].concat(rs.map(r=>[r.title,(r.authors||[]).join('; '),r.year,r.venue,r.doi,r.url]))),'text/csv');
else if(f==='doc'){const h='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body><h1>Bibliography</h1>'+rs.map(r=>'<p>'+esc(cite(r,'apa'))+'</p>').join('')+'</body></html>';
dl('bibliography-'+s+'.doc',h,'application/msword');}
else dl('strigidex-'+s+'.json',JSON.stringify(rs,null,2),'application/json');
toast(t('exp')+' ✓','success');}
/* ══════════════ 16 · STATISTICS ══════════════ */
function effect(row,m){
if(m==='GEN'){const y=+row.yi,v=+row.vi;if(!Number.isFinite(y)||!Number.isFinite(v)||v<=0)return null;return{yi:y,vi:v,label:row.label};}
if(m==='RR'||m==='OR'){let a=+row.e1,b=+row.n1,c=+row.e0,d=+row.n0;
if(![a,b,c,d].every(Number.isFinite)||b<=0||d<=0||a<0||c<0||a>b||c>d)return null;
if(a===0||c===0||a===b||c===d){a+=.5;b+=.5;c+=.5;d+=.5;}
return m==='RR'?{yi:Math.log(a/b)-Math.log(c/d),vi:1/a-1/b+1/c-1/d,label:row.label}
:{yi:Math.log(a*d/(b*c)),vi:1/a+1/b+1/c+1/d,label:row.label};}
const m1=+row.m1,s1=+row.sd1,n1=+row.n1,m0=+row.m0,s0=+row.sd0,n0=+row.n0;
if(![m1,s1,n1,m0,s0,n0].every(Number.isFinite)||n1<2||n0<2||s1<=0||s0<=0)return null;
return{yi:m1-m0,vi:s1*s1/n1+s0*s0/n0,label:row.label};}
function meta(rows,m,model){const S=rows.map(r=>effect(r,m)).filter(Boolean),k=S.length;
if(!k)return{k:0,studies:[],error:'No valid rows. Check every numeric field; totals must exceed events.'};
const wF=S.map(s=>1/s.vi),sumF=wF.reduce((a,b)=>a+b,0),fixed=S.reduce((a,s,i)=>a+wF[i]*s.yi,0)/sumF;
const Q=S.reduce((a,s,i)=>a+wF[i]*Math.pow(s.yi-fixed,2),0),df=k-1;
const C=sumF-wF.reduce((a,w)=>a+w*w,0)/sumF,tau2=df>0&&C>0?Math.max(0,(Q-df)/C):0;
const I2=Q>0&&df>0?Math.max(0,(Q-df)/Q)*100:0;
const re=model==='re'&&tau2>0,w=re?S.map(s=>1/(s.vi+tau2)):wF,sum=w.reduce((a,b)=>a+b,0);
const pooled=S.reduce((a,s,i)=>a+w[i]*s.yi,0)/sum,se=Math.sqrt(1/sum),z=1.959964;
const ratio=m==='RR'||m==='OR';
const o={k,studies:S.map((s,i)=>({label:s.label,yi:s.yi,vi:s.vi,se:Math.sqrt(s.vi),wPct:w[i]/sum*100,
lo:s.yi-z*Math.sqrt(s.vi),hi:s.yi+z*Math.sqrt(s.vi)})),model:re?'re':'fe',tau2,I2,Q,df,pooled,se,
lo:pooled-z*se,hi:pooled+z*se,ratio,p:2*(1-ncdf(Math.abs(pooled/se)))};
if(ratio){o.eP=Math.exp(pooled);o.eLo=Math.exp(o.lo);o.eHi=Math.exp(o.hi);
o.studies.forEach(s=>{s.e=Math.exp(s.yi);s.eLo=Math.exp(s.lo);s.eHi=Math.exp(s.hi);});}
if(re&&k>2)o.pred={lo:pooled-z*Math.sqrt(tau2+se*se),hi:pooled+z*Math.sqrt(tau2+se*se)};
return o;}
function ncdf(x){const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2);
const p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p;}
function forest(r){if(!r||!r.k)return '';const R=r.studies,ra=r.ratio,vals=[];
R.forEach(s=>vals.push(ra?s.eLo:s.lo,ra?s.eHi:s.hi));vals.push(ra?r.eLo:r.lo,ra?r.eHi:r.hi);
let mn=Math.min(...vals),mx=Math.max(...vals);
if(ra){mn=Math.max(.01,mn*.85);mx*=1.15;}else{const p=(mx-mn)*.12||1;mn-=p;mx+=p;}
const W=740,pl=210,pr=W-176,pw=pr-pl,rh=24,top=40,h=top+R.length*rh+96;
const X=v=>ra?pl+(Math.log(Math.max(1e-6,v))-Math.log(mn))/(Math.log(mx)-Math.log(mn))*pw:pl+(v-mn)/(mx-mn)*pw;
const nx=X(ra?1:0),mw=Math.max(...R.map(s=>s.wPct));
let s=`<svg viewBox="0 0 ${W} ${h}" style="min-width:660px;width:100%;height:auto" role="img" aria-label="Forest plot">`;
s+=`<text x="8" y="18" class="psb" style="font-weight:600">STUDY</text><text x="${pl}" y="18" class="psb">EFFECT (95% CI)</text>
<text x="${W-160}" y="18" class="psb">WEIGHT</text><text x="${W-104}" y="18" class="psb">ESTIMATE</text>
<line x1="${nx}" y1="${top-8}" x2="${nx}" y2="${top+R.length*rh+8}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
R.forEach((x,i)=>{const y=top+i*rh+9,lo=ra?x.eLo:x.lo,hi=ra?x.eHi:x.hi,e=ra?x.e:x.yi,b=Math.max(4,Math.sqrt(x.wPct/mw)*12);
s+=`<text x="8" y="${y+4}" class="ptx" style="font-size:12px">${esc((x.label||'Study '+(i+1)).slice(0,26))}</text>
<line class="draw" pathLength="1" style="animation-delay:${i*.05}s" x1="${X(lo)}" y1="${y}" x2="${X(hi)}" y2="${y}" stroke="var(--info)" stroke-width="1.4"/>
<line x1="${X(lo)}" y1="${y-4}" x2="${X(lo)}" y2="${y+4}" stroke="var(--info)" stroke-width="1.2"/>
<line x1="${X(hi)}" y1="${y-4}" x2="${X(hi)}" y2="${y+4}" stroke="var(--info)" stroke-width="1.2"/>
<rect x="${X(e)-b/2}" y="${y-b/2}" width="${b}" height="${b}" fill="var(--info)"/>
<text x="${W-160}" y="${y+4}" class="psb">${num(x.wPct,1)}%</text>
<text x="${W-104}" y="${y+4}" class="psb">${num(e,2)} [${num(lo,2)}, ${num(hi,2)}]</text>`;});
const py=top+R.length*rh+26,plo=ra?r.eLo:r.lo,phi=ra?r.eHi:r.hi,pe=ra?r.eP:r.pooled;
s+=`<polygon points="${X(plo)},${py} ${X(pe)},${py-7} ${X(phi)},${py} ${X(pe)},${py+7}" fill="var(--warm)"/>
<text x="8" y="${py+4}" class="ptx" style="font-weight:700">Pooled (${r.model==='re'?'random':'fixed'})</text>
<text x="${W-104}" y="${py+4}" class="psb">${num(pe,2)} [${num(plo,2)}, ${num(phi,2)}]</text>`;
const ay=py+32;s+=`<line x1="${pl}" y1="${ay}" x2="${pr}" y2="${ay}" stroke="var(--line2)"/>`;
(ra?[.25,.5,1,2,4].filter(v=>v>=mn&&v<=mx):[0,1,2,3,4].map(i=>mn+(mx-mn)*i/4)).forEach(v=>{
s+=`<line x1="${X(v)}" y1="${ay}" x2="${X(v)}" y2="${ay+4}" stroke="var(--line2)"/><text x="${X(v)}" y="${ay+16}" class="psb" text-anchor="middle">${ra?v:num(v,1)}</text>`;});
s+=`<text x="8" y="${ay+16}" class="psb">Q ${num(r.Q,1)} · I² ${num(r.I2,1)}% · τ² ${num(r.tau2,3)}</text></svg>`;return s;}
function funnel(r){if(!r||r.k<3)return '<p class="t12 dim">A funnel plot needs at least 3 studies.</p>';
const R=r.studies,ra=r.ratio,W=660,H=340,L=64,Rr=W-24,T=26,B=H-46;
const xs=R.map(s=>ra?s.e:s.yi),ses=R.map(s=>s.se),mse=Math.max(...ses)*1.1,po=ra?r.eP:r.pooled;
let mn=Math.min(...xs,po),mx=Math.max(...xs,po);const p=(mx-mn)*.25||(ra?.5:1);mn-=p;mx+=p;if(ra)mn=Math.max(.01,mn);
const X=v=>ra?L+(Math.log(v)-Math.log(mn))/(Math.log(mx)-Math.log(mn))*(Rr-L):L+(v-mn)/(mx-mn)*(Rr-L);
const Y=s=>T+s/mse*(B-T),cx=X(po);
const lo=ra?Math.exp(Math.log(po)-1.96*mse):po-1.96*mse,hi=ra?Math.exp(Math.log(po)+1.96*mse):po+1.96*mse;
let s=`<svg viewBox="0 0 ${W} ${H}" style="min-width:560px;width:100%;height:auto" role="img" aria-label="Funnel plot">
<polygon points="${cx},${T} ${X(lo)},${B} ${X(hi)},${B}" fill="var(--tealS)" stroke="var(--line2)" stroke-dasharray="4 4"/>
<line x1="${cx}" y1="${T}" x2="${cx}" y2="${B}" stroke="var(--muted)" stroke-dasharray="3 3"/>
<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="var(--line2)"/><line x1="${L}" y1="${B}" x2="${Rr}" y2="${B}" stroke="var(--line2)"/>`;
R.forEach((x,i)=>{s+=`<circle cx="${X(ra?x.e:x.yi)}" cy="${Y(x.se)}" r="4.5" fill="var(--teal)" opacity=".85"><title>${esc(x.label||'')}</title></circle>`;});
for(let i=0;i<=4;i++){const se=mse*i/4;s+=`<text x="${L-7}" y="${Y(se)+4}" class="psb" text-anchor="end">${num(se,2)}</text>`;}
s+=`<text x="14" y="${T-8}" class="psb">SE</text><text x="${(L+Rr)/2}" y="${B+30}" class="psb" text-anchor="middle">Effect</text>
<text x="${L}" y="${H-6}" class="psb">Asymmetry may indicate small-study effects — not proof of bias.</text></svg>`;return s;}
function selfTest(){const out=[];const rows=[{label:'A',yi:.4,vi:.04},{label:'B',yi:.2,vi:.09}];
const fe=meta(rows,'GEN','fe'),w1=25,w2=1/.09,ex=(w1*.4+w2*.2)/(w1+w2);
out.push({n:'Fixed-effect pooled matches hand calculation',p:Math.abs(fe.pooled-ex)<1e-9,d:fe.pooled.toFixed(6)});
const one=meta([{label:'S',yi:1.2,vi:.25}],'GEN','fe');
out.push({n:'Single study pools to itself, I² = 0',p:Math.abs(one.pooled-1.2)<1e-12&&one.I2===0,d:num(one.pooled,3)});
out.push({n:'I² stays within 0–100',p:fe.I2>=0&&fe.I2<=100,d:num(fe.I2,2)+'%'});
const bin=meta([{label:'T',e1:20,n1:100,e0:40,n0:100}],'RR','fe');
out.push({n:'Risk ratio equals 0.2/0.4 on log scale',p:Math.abs(bin.pooled-(Math.log(.2)-Math.log(.4)))<1e-9,d:'RR '+num(Math.exp(bin.pooled),4)});
const md=meta([{label:'M',m1:12,sd1:3,n1:50,m0:10,sd0:3,n0:50}],'MD','fe');
out.push({n:'Mean difference 2, variance 2·9/50',p:Math.abs(md.pooled-2)<1e-12&&Math.abs(md.studies[0].vi-.36)<1e-12,d:'MD '+md.pooled});
out.push({n:'CI symmetric on analysis scale',p:Math.abs((fe.hi-fe.pooled)-(fe.pooled-fe.lo))<1e-9,d:'±'+num(fe.hi-fe.pooled,4)});
out.push({n:'Impossible counts rejected',p:meta([{label:'x',e1:60,n1:50,e0:1,n0:10}],'RR','fe').k===0,d:'events>total'});
const pairs=[{a:'include',b:'include'},{a:'include',b:'exclude'},{a:'exclude',b:'exclude'},{a:'exclude',b:'exclude'}];
let ag=0;const c1={},c2={};['include','maybe','exclude'].forEach(c=>{c1[c]=0;c2[c]=0;});
pairs.forEach(p=>{if(p.a===p.b)ag++;c1[p.a]++;c2[p.b]++;});
const po=ag/4;let pe=0;['include','maybe','exclude'].forEach(c=>pe+=(c1[c]/4)*(c2[c]/4));
const k=(po-pe)/(1-pe);
out.push({n:'Cohen’s κ matches hand calculation (0.5)',p:Math.abs(k-.5)<1e-9,d:num(k,3)});
const cont=meta([{label:'C',e1:0,n1:50,e0:10,n0:50}],'RR','fe');
out.push({n:'Zero-cell continuity correction applied',p:cont.k===1&&Number.isFinite(cont.pooled),d:'RR '+num(Math.exp(cont.pooled),3)});
return out;}
/* ══════════════ 17 · LAUNCH TEMPLATES ══════════════ */
const LAUNCH={
paper:{b:'Original research or proposal. Question, design, methods, ethics — no fabricated data.',
s:[['Title & abstract','250','Problem, approach, contribution in one sentence each. Write the abstract last.'],
['Introduction: gap → objective','400–600','Cite 4–8 sources: known, missing, why it matters. End with one objective.'],
['Methods','600–900','Design, setting, sample, variables, outcomes, analysis plan, ethics. Follow STROBE / CONSORT / CARE.'],
['Results plan','200','List tables and figures you will produce once real data exists. Never invent numbers.'],
['Discussion & limitations','400–600','Interpretation, comparison, honest limitations.'],['References','—','Export from Library; verify every DOI.']],
c:['Rules & rubric confirmed','Deadline + timezone verified','Question answerable','Ethics path identified','Reporting guideline chosen','Search documented','Variables defined','Analysis plan pre-written','Originality checked','AI-use disclosure','Claims cited','Format checked'],
m:[['Brief confirmed',33],['Search done',30],['Outline approved',26],['Evidence complete',20],['Full draft',12],['Rubric self-check',5],['Submission prep',2]],g:['STROBE','https://www.strobe-statement.org/']},
review:{b:'Systematic review or meta-analysis. Protocol, strings, screening, extraction, PRISMA.',
s:[['Question (PICO)','1–2 sentences','Population, Intervention, Comparator, Outcome — before searching.'],
['Protocol & registration','300','Eligibility, sources, synthesis. Register on PROSPERO/OSF yourself; record the ID.'],
['Search strategy','per database','One reproducible string per database with the exact date.'],
['Screening & extraction','—','Title/abstract → full text. Predefine exclusion reasons.'],
['Risk of bias & synthesis','400','RoB 2 or ROBINS-I. Narrative synthesis by default.'],
['Reporting (PRISMA 2020)','—','Flow from real counts plus the 27-item checklist.']],
c:['PICO framed','Eligibility written','Protocol saved','≥2 databases','Strings + dates','Reasons predefined','Duplicates handled','Decisions auditable','Extraction piloted','Bias tool chosen','PRISMA counts','Limitations'],
m:[['Protocol',35],['Strings final',30],['Screening done',22],['Full texts',16],['Extraction',10],['Synthesis & PRISMA',5],['Submission',2]],g:['PRISMA 2020','https://www.prisma-statement.org/']},
scoping:{b:'Scoping review. Map breadth, chart the evidence, report with PRISMA-ScR.',
s:[['Question (PCC)','1–2 sentences','Population, Concept, Context.'],['Protocol','250','Eligibility, sources, charting plan.'],
['Search','per database','Iterative; log every stage and date.'],['Charting','—','Concepts, populations, methods, gaps.'],
['Evidence map','400','Counts, categories, gap map. No pooled effect.'],['PRISMA-ScR','—','Use the extension checklist.']],
c:['PCC written','Protocol saved','Sources listed','Search logged','Charting piloted','Two charters','Gap map','PRISMA-ScR','Limitations'],
m:[['Protocol',30],['Search',24],['Charting',14],['Map',8],['Write-up',4],['Submission',2]],g:['PRISMA-ScR','https://www.prisma-statement.org/scoping-review']},
poster:{b:'Poster foundation: message, evidence, copy, word budgets. Design happens externally.',
s:[['Title & authors','≤15','Understood in 3 seconds. State the finding or question.'],['Background','90–120','Why it matters, plainly. 2–3 citations.'],
['Objective','1 sentence','One aim. Two aims means two posters.'],['Methods','80–100','Design, sample, outcome, analysis — one line each.'],
['Key evidence','150–200','2 figures or 1 figure + 1 table. Every number traceable.'],['Take-home','≤40','The sentence people remember.'],
['References','6–10','Vancouver, legible at final size.'],['External design','—','A0 portrait, 3 columns, body ≥24pt. Build in Canva/Figma/PowerPoint.']],
c:['Rubric mapped','One key message','Claims cited','Word budgets','Figure types','Vancouver refs','Layout sketched','Legible at 1 m','Contrast checked','Authors confirmed','Print format','AI disclosure'],
m:[['Message & rubric',28],['Evidence',21],['Copy drafted',14],['Figures',10],['Design pass',6],['Print check',3],['Submission',1]],g:['EQUATOR','https://www.equator-network.org/']},
video:{b:'Concept, hook, beats, storyboard, shot list, rights. Filming and editing happen outside.',
s:[['Hook (0–10s)','25','A question, a cited fact, or a visual contrast.'],['Problem (10–30s)','45','Who is affected. One statistic, one source.'],
['Core message (30–90s)','130','2–3 beats; each beat is one shot idea.'],['Story/demo (90–150s)','110','Show, don’t tell. Describe shots in text.'],
['Call to action','40','One concrete action; end card with sources.'],['Storyboard','—','Per beat: shot, visible, voiceover, on-screen text.'],
['Rights & consent','—','Music, stock, location, participants; no identifiable patient data.']],
c:['Duration confirmed','Hook tested','Claims cited','≤5 beats','Storyboard complete','Shot list matches','Licences verified','Consent ready','No identifiers','Captions','Credits','Export format'],
m:[['Concept',30],['Fact-check',24],['Script v1',18],['Storyboard',14],['Filming',9],['Edit',5],['Export & submit',2]],g:['WHO risk communication','https://www.who.int/emergencies/risk-communications']},
essay:{b:'Thesis, argument map, evidence for and against. You write the essay.',
s:[['Thesis','1 sentence','A debatable claim: X should Y because Z.'],['Argument map','150','Claim → evidence → warrant ×3, plus counterarguments.'],
['Body ×3','250–350 each','One argument per cluster. Label preprints.'],['Counterargument','200','Steel-man with a real source, then reply.'],
['Conclusion','150','Restate freshly; one actionable recommendation.'],['References','8–15','Consistent style; every citation listed.']],
c:['Prompt parsed','Thesis debatable','3 arguments','Counterargument sourced','Both sides','Word budget','Citations consistent','Originality','AI disclosure','Answers prompt','Format & deadline'],
m:[['Thesis',21],['Evidence',16],['Map',12],['Draft',7],['Counter pass',4],['Polish & submit',1]],g:['APA style','https://apastyle.apa.org/']},
case:{b:'Case report structure, consent and ethics, literature context.',
s:[['Title & abstract','150','What is unusual and why it matters. No identifiers.'],['Introduction','200','Background and the gap this case fills.'],
['Case presentation','400–600','Timeline, findings, investigations, management, outcome. De-identified.'],
['Discussion','400','Comparison, mechanism, limitations, learning points.'],['Consent & ethics','—','Written patient consent; institutional requirements.'],
['References','5–12','CARE-aligned reporting.']],
c:['Written consent','Identifiers removed','Images de-identified','Timeline complete','CARE consulted','Differential discussed','Learning points','Limitations','Approval where required'],
m:[['Consent',28],['Case data',21],['Literature',14],['Draft',8],['CARE check',4],['Submission',2]],g:['CARE','https://www.care-statement.org/']},
business:{b:'Problem, users, evidence, canvas, risks, validation, pitch outline.',
s:[['Problem & users','200','Who, how often, what it costs. Cite evidence or interviews.'],['Existing solutions','250','What exists, what is missing.'],
['MVP','250','Smallest testable version with explicit boundaries.'],['Model canvas','—','Value, channels, revenue, costs, partners.'],
['Validation plan','200','What you measure, with whom, what would falsify it.'],['Risks','200','Technical, regulatory, ethical, financial.'],['Pitch outline','—','Hook, problem, solution, evidence, ask.']],
c:['Problem evidenced','Users defined','Competitors mapped','MVP scoped','Canvas done','Metric chosen','Budget estimated','Risks listed','Pitch rehearsed','AI disclosure'],
m:[['Problem validated',30],['Solution scoped',24],['Canvas',18],['Validation',12],['Pitch',6],['Submission',2]],g:['Strategyzer library','https://www.strategyzer.com/library']},
oral:{b:'Storyline, slide contents, likely questions, counterarguments, rehearsal.',
s:[['Storyline','120','One sentence per slide, in order.'],['Slide contents','—','Headline, one visual, one evidence point, speaker note.'],
['Time budget','—','Seconds per slide; 15% buffer.'],['Likely questions','—','Ten sceptical questions with evidence-backed answers.'],
['Counterarguments','150','Strongest objection and your honest reply.'],['Rehearsal','—','Timing run, backup slides, offline copy.']],
c:['Storyline coherent','One message per slide','Time respected','10 questions answered','Counterargument ready','Rehearsed twice','Backup file','Citations on slides','AI disclosure'],
m:[['Storyline',21],['Evidence',16],['Slides drafted',12],['Q&A',7],['Rehearsal 1',4],['Rehearsal 2 & submit',1]],g:['EQUATOR','https://www.equator-network.org/']},
infographic:{b:'Public-facing message hierarchy, evidence, accessibility and a design brief for external artwork.',
s:[['Problem & audience','150','Who must act, and what they currently believe.'],['Behavioural objective','1 sentence','One measurable action or understanding.'],
['Evidence base','200','2–4 cited facts that justify the message.'],['Message hierarchy','120','Headline, 3 supporting points, one call to action.'],
['Visual concept brief','—','Layout, iconography, colour intent, chart types. Artwork is produced externally.'],
['Accessibility & readability','—','Reading level, contrast, alt text, language, font sizes.'],['Sources & credits','—','Visible citations and licence attribution.']],
c:['Audience defined','Objective measurable','Facts cited','Hierarchy ≤4 blocks','Call to action clear','Contrast checked','Reading level checked','Alt text planned','Sources visible','AI disclosure'],
m:[['Audience & objective',24],['Evidence',18],['Hierarchy',13],['Visual brief',9],['External design',5],['Submit',1]],g:['WHO risk communication','https://www.who.int/emergencies/risk-communications']}};
const ANG={poster:[['Awareness gap','awareness knowledge attitudes'],['Risk & prevention','risk factors prevention'],['What works','intervention effectiveness']],
paper:[['Underexplored population','prevalence determinants'],['Comparison','comparative outcomes'],['Measurement','validation measurement']],
review:[['Effectiveness','systematic review effectiveness'],['Barriers','barriers facilitators synthesis'],['Evidence map','scoping mapping']],
scoping:[['Breadth','scoping review mapping'],['Concepts','concept analysis definitions'],['Methods','methods approaches review']],
video:[['Myth vs fact','misconceptions health literacy'],['How it works','mechanism education'],['A day in the life','experience narrative']],
essay:[['Policy gap','policy analysis implementation'],['Ethical tension','ethics equity access'],['Future','trends outlook']],
case:[['Unusual presentation','atypical presentation case'],['Management challenge','management dilemma'],['Diagnostic pitfall','diagnostic error']],
business:[['Underserved segment','unmet need user research'],['Efficiency gap','workflow inefficiency'],['Access barrier','access barriers innovation']],
oral:[['Contested claim','controversy evidence debate'],['Policy choice','policy options comparison'],['Practice change','implementation practice']],
infographic:[['Misconception','misconception survey public'],['Prevention','prevention behaviour campaign'],['Access','access equity awareness']]};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function ideas(type,brief){const base=(brief.theme||brief.field||'your topic').trim().replace(/\.$/,'');
return (ANG[type]||ANG.essay).map((a,i)=>{let ti;
if(type==='poster')ti=cap(base)+': what the evidence says about '+a[0].toLowerCase();
else if(type==='paper')ti=cap(base.toLowerCase())+' — a '+a[0].toLowerCase()+' approach';
else if(type==='review')ti=cap(base)+': a systematic review of '+a[0].toLowerCase();
else if(type==='scoping')ti=cap(base)+': a scoping review of '+a[0].toLowerCase();
else if(type==='video')ti=cap(base)+' in 3 minutes — '+a[0].toLowerCase();
else ti=cap(base)+': '+a[0].toLowerCase()+' and where we go next';
return{id:'i'+i,angle:a[0],title:ti,problem:'Audiences need a clear, evidence-backed answer about '+base.toLowerCase()+'. Current material is scattered or unverified. This '+TYPES[type].l.toLowerCase()+' focuses on the '+a[0].toLowerCase()+' angle, with sources you can cite.',
query:(base+' '+a[1]).trim(),scores:{rubric:3+i%2,evidence:3+(i+1)%3,feasibility:4-i,originality:3+(i*2)%3,time:4-i,comm:3+(i+1)%3}};});}
function feas(type,dl2,hrs,team){const need=TYPES[type]?TYPES[type].h:40;
if(!dl2)return{level:'unknown',label:'No deadline set',note:'Add a deadline for a realistic plan. Typical effort ≈ '+need+' h.'};
const w=Math.max(0,(dl2-now())/6048e5),cap2=w*(hrs||5)*(1+Math.min((team||1)-1,3)*.55),r=cap2/need,h=Math.round(cap2);
if(r>=1.3)return{level:'ok',label:'Comfortable',note:'≈ '+h+' h available vs ≈ '+need+' h typical.'};
if(r>=.8)return{level:'tight',label:'Tight',note:'≈ '+h+' h available vs ≈ '+need+' h typical. Protect the buffer.'};
return{level:'risk',label:'At risk',note:'≈ '+h+' h available vs ≈ '+need+' h typical. Narrow scope or extend the deadline.'};}
function timeline(type,dl2){const ms=(LAUNCH[type]||LAUNCH.essay).m;
if(!dl2)return ms.map(m=>({title:m[0],due:null,warn:false}));
const w=Math.max(.5,(dl2-now())/6048e5),sc=Math.min(1,w*7/36);
return ms.map(m=>{const due=Math.max(now()+DAY,dl2-m[1]*sc*DAY);return{title:m[0],due,warn:(dl2-due)<2*DAY&&m[1]>5};});}
function bpMD(p){const b=p.blueprint;if(!b)return '';
const L=['# '+p.name,'','**Type:** '+(TYPES[p.type]?TYPES[p.type].l:p.type)+' · **Field:** '+(p.field||'—'),
'**Deadline:** '+(p.deadline?fmtD(p.deadline):'not set'),'',
'> Foundation pack generated from your inputs and editable templates. Verify every claim against the literature. Final artefacts are produced in your external tools.','',
'## Direction','**'+(b.idea.title||p.theme)+'**','',b.idea.problem||'','','## Outline'];
b.sections.forEach(s=>L.push('### '+s[0]+(s[1]&&s[1]!=='—'?' ('+s[1]+' words)':''),s[2],''));
if(p.rubric&&p.rubric.length){L.push('## Rubric self-check');p.rubric.forEach(r=>L.push('- ['+(r.done?'x':' ')+'] '+r.text));L.push('');}
L.push('## Checklist');b.checklist.forEach(c=>L.push('- ['+(c.done?'x':' ')+'] '+c.title));
L.push('','## Timeline');b.timeline.forEach(x=>L.push('- '+(x.due?fmtD(x.due):'—')+' — '+x.title));
const dv=V.deliverables.filter(d=>d.projectId===p.id);
if(dv.length){L.push('','## External deliverables');dv.forEach(d=>L.push('- '+d.name+' ['+d.status+']'+(d.url?' '+d.url:'')));}
L.push('','## Evidence plan','Search: `'+(b.idea.query||p.theme)+'`','Run it in Discover, import, screen, and record exact queries and dates.','',
'## Reporting guidance',(LAUNCH[p.type]||LAUNCH.essay).g.join(': '),'','## External production','Take this pack to your design/writing/editing tool.');
return L.join('\n');}
/* ══════════════ 18 · PARSERS ══════════════ */
function parseBib(txt){const out=[];txt.split(/(?=@\w+\s*\{)/g).forEach(e=>{
if(!/^@\w+\s*\{/.test(e.trim()))return;const f={},re=/(\w+)\s*=\s*[{"]([\s\S]*?)[}"]\s*[,}]/g;let m;
while((m=re.exec(e)))f[m[1].toLowerCase()]=m[2].replace(/[{}]/g,'').trim();
if(!f.title)return;const r={title:f.title,authors:(f.author||'').split(/\s+and\s+/).filter(Boolean),year:+f.year||null,
venue:f.journal||f.booktitle||'',doi:(f.doi||'').toLowerCase()||null,url:f.url||'',abstract:f.abstract||'',
type:'article',provider:'import',providers:['import'],nativeId:'bib'+out.length,oa:null,citedBy:0,pmid:null};
r.id=canon(r);out.push(r);});return out;}
function parseRIS(txt){const out=[];let c=null;txt.split(/\r?\n/).forEach(line=>{
const m=line.match(/^([A-Z][A-Z0-9])\s{2}-\s?(.*)$/);if(!m)return;const tg=m[1],v=m[2];
if(tg==='TY')c={authors:[],provider:'import',providers:['import'],type:'article',oa:null,citedBy:0,pmid:null,doi:null,url:'',abstract:'',venue:'',year:null,nativeId:'ris'+out.length};
if(!c)return;
if(tg==='TI'||tg==='T1')c.title=v;else if(tg==='AU')c.authors.push(v);else if(tg==='PY')c.year=parseInt(v,10)||null;
else if(tg==='JO'||tg==='T2')c.venue=v;else if(tg==='DO')c.doi=v.toLowerCase();else if(tg==='UR')c.url=v;else if(tg==='AB')c.abstract=v;
else if(tg==='ER'){if(c.title){c.id=canon(c);out.push(c);}c=null;}});return out;}
function parseNBIB(txt){
 const out=[];
 for(const block of txt.replace(/^\uFEFF/,'').split(/(?=^PMID\s*-)/m)){
  const rec=Object.create(null);let tag;
  for(const line of block.split(/\r?\n/)){
   const match=line.match(/^([A-Z0-9]{2,4})\s*-\s?(.*)$/);
   if(match){tag=match[1];(rec[tag]??=[]).push(match[2].trim())}
   else if(tag&&/^\s+\S/.test(line))rec[tag][rec[tag].length-1]+=' '+line.trim();
  }
  const pmid=rec.PMID?.[0],title=rec.TI?.[0];if(!title||!/^\d+$/.test(pmid))continue;
  const doi=[...(rec.AID||[]),...(rec.LID||[])].map(x=>x.match(/^(10\.\d{4,9}\/\S+)\s+\[doi\]$/i)?.[1]).find(Boolean)?.toLowerCase();
  const r={pmid,title,doi:doi||null,authors:rec.FAU||rec.AU||rec.CN||[],abstract:(rec.AB||[]).join(' '),year:parseInt(rec.DP?.[0])||null,venue:rec.JT?.[0]||rec.TA?.[0]||'',type:rec.PT?.[0]||'article',url:'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/',provider:'pubmed',providers:['pubmed']};
  r.id=canon(r);out.push(r)
 }
 return out;
}
function importFile(f){
if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){toast('Drop PDFs on a reference in the Library to attach them.','info',6000);return Promise.resolve();}
if(f.size>5e6){toast('Text import file larger than 5 MB.','error');return Promise.resolve();}
const run=startRun('Import '+f.name,['Read file','Parse records','Deduplicate & write']);
return readF(f).then(txt=>{runStep(run,0,'done');let recs=[];
if(/\.json$/i.test(f.name)){const d=JSON.parse(txt);
if(d.app==='strigidex'&&d.data){Object.keys(d.data).forEach(k=>{if(k in V)V[k]=d.data[k];});
V.settings={...DEF_SET,...V.settings,g:{...DEF_SET.g,...(V.settings.g||{})}};V.profile={...DEF_PROF,...V.profile,vis:{...DEF_PROF.vis,...(V.profile.vis||{})}};
idxDirty=true;save(true);applySettings();rerender();runStep(run,1,'done');runStep(run,2,'done');toast('Backup restored','success');return;}
const arr=Array.isArray(d)?d:(d.refs||d.items||[]);
recs=arr.filter(r=>r&&r.title).map(r=>({provider:'import',providers:['import'],oa:null,citedBy:0,...r,id:r.id||canon(r)}));}
else if(/\.nbib$/i.test(f.name)||/^PMID\s*-/m.test(txt))recs=parseNBIB(txt);
else if(/\.ris$/i.test(f.name)||/^TY\s{2}-/m.test(txt))recs=parseRIS(txt);else recs=parseBib(txt);
runStep(run,1,'done',recs.length+' parsed');
if(!recs.length){runStep(run,2,'fail','no valid records');toast('No valid records found.','error');return;}
const res=addRefs(recs);runStep(run,2,'done',res.added+' added');
toast('Import: '+res.added+' added · '+res.skipped+' duplicates','success',6500,res.added?{label:t('undo'),fn:()=>{const u=delRefs(res.ids);toast('Undone','info',4000,{label:t('restore'),fn:u});}}:null);
}).catch(e=>{runStep(run,1,'fail',e.message);toast('Parse failed: '+e.message,'error');});}
/* ══════════════ 19 · SHARED ACTIONS ══════════════ */
function newProjectModal(pre){pre=pre||{};const b=document.createElement('div');
b.innerHTML=`<div class="col" style="gap:11px">
<div class="fld"><label for="npN">${esc(t('newProject'))}</label><input class="inp" id="npN" value="${esc(pre.name||'')}" placeholder="e.g. Sleep & exam performance"></div>
<div class="fld"><label for="npT">Type</label><select class="sel" id="npT">${Object.keys(TYPES).map(k=>`<option value="${k}" ${pre.type===k?'selected':''}>${TYPES[k].l}</option>`).join('')}</select></div>
<div class="row wrap"><div class="fld" style="flex:1;min-width:130px"><label for="npF">Field</label><input class="inp" id="npF" value="${esc(pre.field||'')}"></div>
<div class="fld" style="flex:1;min-width:130px"><label for="npD">Deadline</label><input class="inp" id="npD" type="date"></div></div>
<div class="fld"><label for="npS">Research area</label><select class="sel" id="npS">${SECTORS.map(s=>`<option value="${s.id}">${s.l}</option>`).join('')}</select></div>
<div class="fld"><label for="npX">Description</label><textarea class="ta" id="npX"></textarea></div>
<p class="t11 dim"><a href="#/launchpad" id="npL">${esc(t('startComp'))} → Launchpad</a></p></div>`;
const m=modal({title:t('newProject'),body:b,actions:[{label:t('cancel')},{label:t('newProject'),kind:'primary',onClick:c=>{
const n=$('#npN',b).value.trim();if(!n){$('#npN',b).classList.add('bad','shake');setTimeout(()=>$('#npN',b).classList.remove('shake'),400);return;}
const d=$('#npD',b).value;
const p=mkProject({name:n,type:$('#npT',b).value,field:$('#npF',b).value.trim(),sector:$('#npS',b).value,
desc:$('#npX',b).value.trim(),deadline:d?new Date(d+'T23:59:59').getTime():null});
c();toast('Project created','success',4500,{label:t('open'),fn:()=>location.hash='#/project/'+p.id});rerender();}}]});
$('#npL',b).onclick=()=>m.close();}
function openPDF(r){bGet(r.pdf.key).then(data=>{
if(!data){toast('PDF missing from vault.','error');return;}
let url;try{const bin=atob(data.split(',')[1]),a=new Uint8Array(bin.length);
for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);url=URL.createObjectURL(new Blob([a],{type:'application/pdf'}));}
catch(e){toast('PDF could not be decoded.','error');return;}
const w=document.createElement('div');
w.style.cssText='position:fixed;inset:0;z-index:var(--zModal);display:flex;flex-direction:column;background:var(--bg)';
w.innerHTML=`<div class="row wrap" style="padding:9px 12px;border-bottom:1px solid var(--line);background:var(--surface)">
<span class="strong t12 trunc" style="flex:1;min-width:120px;font-weight:600">${esc(r.title)}</span>
<a class="btn sm" href="${url}" target="_blank" rel="noopener">${ic('ext',13)} Open in tab</a>
<button class="btn sm" id="pdD">${ic('down',13)} Download</button>
<button class="btn ghost ico sm" id="pdX" aria-label="Close">${ic('x',14)}</button></div>
<div class="t11" style="padding:8px 12px;background:var(--warmS);color:var(--warm)">If the PDF does not display, use “Open in tab”. Page-linked notes still work.</div>
<div style="flex:1;display:grid;grid-template-columns:minmax(0,1fr) 300px;min-height:0" id="pdB">
<iframe src="${url}" title="PDF" style="width:100%;height:100%;border:none;background:var(--surface)"></iframe>
<div style="border-left:1px solid var(--line);overflow:auto;padding:12px;background:var(--surface)">
<div class="lbl" style="margin-bottom:9px">Page-linked notes</div><div id="pdN"></div><hr>
<div class="col" style="gap:7px"><input class="inp sm" id="pdP" type="number" min="1" placeholder="Page">
<input class="inp sm" id="pdQ" placeholder="Quoted passage (optional)">
<textarea class="ta" id="pdT" placeholder="Note…" style="min-height:60px"></textarea>
<button class="btn pri sm" id="pdA">${ic('plus',13)} ${esc(t('add'))}</button>
<button class="btn sm" id="pdC">${ic('cards',13)} Flashcard</button></div></div></div>`;
document.body.appendChild(w);if(innerWidth<900)$('#pdB',w).style.gridTemplateColumns='1fr';
const paint=()=>{const ns=notesOf({refId:r.id}).sort((a,b)=>(a.page||0)-(b.page||0));
$('#pdN',w).innerHTML=ns.length?ns.map(n=>`<div class="note"><div class="row">${n.page?`<span class="badge">p.${n.page}</span>`:''}
<span class="sp"></span><button class="btn ghost ico sm" data-nd="${n.id}">${ic('trash',12)}</button></div>
${n.quote?`<div class="q">${esc(n.quote)}</div>`:''}<div>${esc(n.text)}</div></div>`).join(''):'<p class="t11 dim">No notes yet.</p>';
$$('[data-nd]',w).forEach(x=>x.onclick=()=>{V.notes=V.notes.filter(n=>n.id!==x.dataset.nd);save();paint();});};
paint();
$('#pdA',w).onclick=()=>{const v=$('#pdT',w).value.trim();if(!v)return;
mkNote({refId:r.id,page:+$('#pdP',w).value||null,quote:$('#pdQ',w).value.trim(),text:v});
$('#pdT',w).value='';$('#pdQ',w).value='';paint();toast('Note saved','success');};
$('#pdC',w).onclick=()=>{const q=$('#pdQ',w).value.trim(),v=$('#pdT',w).value.trim();if(!q&&!v)return;
V.cards.push({id:uid(),refId:r.id,front:q||('Key point of '+r.title.slice(0,50)+'?'),back:v||q,ef:2.5,ivl:0,reps:0,due:now()});
save();toast('Flashcard created','success');};
$('#pdD',w).onclick=()=>{const a=document.createElement('a');a.href=url;a.download=r.pdf.name;a.click();};
const close=()=>{URL.revokeObjectURL(url);w.remove();document.removeEventListener('keydown',k,true);};
const k=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
document.addEventListener('keydown',k,true);$('#pdX',w).onclick=close;});}
function refDrawer(id){const r=ref(id);if(!r)return;
const body=document.createElement('div');body.className='col';body.style.gap='13px';let style='apa',editing=false;
const paint=()=>{const rr=ref(id);if(!rr){d.close();return;}
const mem=V.links.filter(l=>l.refId===id),ns=notesOf({refId:id});
body.innerHTML=`${editing?`<div class="card pad acc"><div class="lbl" style="margin-bottom:9px">Edit metadata</div>
<div class="col" style="gap:8px"><div class="fld"><label for="eT">Title</label><input class="inp" id="eT" value="${esc(rr.title)}"></div>
<div class="fld"><label for="eA">Authors (semicolon separated)</label><input class="inp" id="eA" value="${esc((rr.authors||[]).join('; '))}"></div>
<div class="row wrap"><div class="fld" style="width:90px"><label for="eY">Year</label><input class="inp" id="eY" type="number" value="${rr.year||''}"></div>
<div class="fld" style="flex:1;min-width:130px"><label for="eV">Venue</label><input class="inp" id="eV" value="${esc(rr.venue||'')}"></div></div>
<div class="row wrap"><div class="fld" style="flex:1;min-width:130px"><label for="eD">DOI</label><input class="inp" id="eD" value="${esc(rr.doi||'')}"></div>
<div class="fld" style="width:110px"><label for="eTy">Type</label><input class="inp" id="eTy" value="${esc(rr.type||'')}"></div></div>
<div class="fld"><label for="eAb">Abstract</label><textarea class="ta" id="eAb">${esc(rr.abstract||'')}</textarea></div>
<div class="row"><button class="btn pri sm" id="eS">${ic('save',12)} Save</button><button class="btn sm" id="eC">Cancel</button></div>
<p class="t11 dim">Curated edits are yours; source provenance is preserved.</p></div></div>`:
`<div class="row"><span class="badge">${esc((rr.providers||[]).join(', '))}</span>${rr.migrated?'<span class="badge">migrated</span>':''}
${rr.sample?`<span class="badge" style="color:var(--warm)">${esc(t('sample'))}</span>`:''}<span class="sp"></span>
<button class="btn sm" id="eE">${ic('edit',12)} ${esc(t('edit'))}</button></div>
<div class="grid2" style="gap:6px 12px;font-size:12px">
<div><div class="lbl">Year</div><div class="strong">${rr.year||'—'}</div></div>
<div><div class="lbl">Type</div><div class="strong">${esc(rr.type||'—')}</div></div>
<div style="grid-column:1/-1"><div class="lbl">Authors</div><div>${esc((rr.authors||[]).join(', ')||'—')}</div></div>
<div style="grid-column:1/-1"><div class="lbl">Venue</div><div>${esc(rr.venue||'—')}</div></div>
<div style="grid-column:1/-1"><div class="lbl">DOI</div><div>${rr.doi?`<a href="https://doi.org/${esc(rr.doi)}" target="_blank" rel="noopener">${esc(rr.doi)}</a>`:'—'}</div></div></div>`}
${rr.retracted?`<div class="errbox">${ic('alert',13)} This record carries a correction/retraction flag from its source.</div>`:''}
${rr.abstract?`<div class="card pad"><div class="lbl" style="margin-bottom:7px">Abstract</div><p class="t12" style="line-height:1.65">${esc(rr.abstract)}</p></div>`:
(rr.pmid?`<div class="card pad"><div class="lbl" style="margin-bottom:7px">Abstract</div><button class="btn sm" id="dAbs">${ic('down',13)} Fetch from PubMed</button><div id="dAbsB"></div></div>`:'')}
<div class="card pad"><div class="lbl" style="margin-bottom:7px">Citation</div>
<div class="row" style="margin-bottom:7px"><select class="sel sm" id="dSt" style="width:auto"><option value="apa">APA 7</option><option value="vancouver">Vancouver</option><option value="ieee">IEEE</option><option value="harvard">Harvard</option></select>
<button class="btn sm" id="dCp">${ic('copy',13)} Copy</button></div>
<div class="t12" id="dCi" style="background:var(--raised);padding:9px;border-radius:6px;line-height:1.6">${esc(cite(rr,style))}</div></div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">PDF</div>
${rr.pdf?`<div class="row wrap"><span class="t11 dim" style="flex:1">${esc(rr.pdf.name)} · ${(rr.pdf.size/1048576).toFixed(1)} MB</span>
<button class="btn pri sm" id="dRd">${ic('book',13)} Read</button><button class="btn sm" id="dRm">Remove</button></div>`:
`<p class="t11 dim" style="margin-bottom:7px">Attach a PDF you are allowed to keep. Sharing a reference never shares its PDF.</p>
<input type="file" id="dPf" accept="application/pdf,.pdf" class="inp" style="height:auto;padding:7px">`}</div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">${esc(t('notes'))} (${ns.length})</div>
${ns.map(n=>`<div class="note"><div class="row">${n.page?`<span class="badge">p.${n.page}</span>`:''}<span class="sp"></span>
<button class="btn ghost ico sm" data-nd="${n.id}">${ic('trash',12)}</button></div>${n.quote?`<div class="q">${esc(n.quote)}</div>`:''}<div>${esc(n.text)}</div></div>`).join('')}
<div class="col" style="gap:7px;margin-top:9px"><div class="row"><input class="inp sm" id="dNP" type="number" min="1" placeholder="Page" style="width:74px">
<input class="inp sm" id="dNQ" placeholder="Quote (optional)" style="flex:1"></div>
<textarea class="ta" id="dNT" placeholder="Note…" style="min-height:52px"></textarea>
<button class="btn sm" id="dNA">${ic('plus',13)} ${esc(t('add'))}</button></div></div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">Tags</div>
<div class="chipin" id="dTg">${(rr.tags||[]).map(x=>`<span class="chip on">#${esc(x)}<span class="x" data-tr="${esc(x)}">${ic('x',10)}</span></span>`).join('')}
<input id="dTi" placeholder="Add + Enter"></div></div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">${esc(t('projects'))}</div>
${mem.map(l=>{const p=proj(l.projectId);return p?`<div class="row" style="padding:5px 0"><span class="dot" style="background:var(--${l.status==='include'?'teal':l.status==='exclude'?'danger':l.status==='maybe'?'warm':'muted'})"></span>
<a href="#/project/${p.id}" class="trunc" style="flex:1">${esc(p.name)}</a><span class="badge">${l.status}</span>
<button class="btn ghost ico sm" data-ul="${l.projectId}">${ic('x',12)}</button></div>`:'';}).join('')||'<p class="t11 dim">Not in a project yet.</p>'}
${V.projects.length?`<div class="row" style="margin-top:8px"><select class="sel sm" id="dAp" style="flex:1"><option value="">Add to project…</option>
${V.projects.filter(p=>!link(p.id,id)).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
<button class="btn sm" id="dAb">${esc(t('add'))}</button></div>`:''}</div>
<button class="btn dgr" id="dDl">${ic('trash',14)} ${esc(t('del'))} reference</button>`;
if(editing){
$('#eS',body).onclick=()=>{const ti=$('#eT',body).value.trim();if(!ti){toast('Title required.','warning');return;}
hist('ref',id,rr);
Object.assign(rr,{title:ti,authors:$('#eA',body).value.split(';').map(s=>s.trim()).filter(Boolean),
year:+$('#eY',body).value||null,venue:$('#eV',body).value.trim(),doi:cdoi($('#eD',body).value),
type:$('#eTy',body).value.trim(),abstract:$('#eAb',body).value.trim(),curated:true});
idxDirty=true;save();editing=false;paint();toast('Metadata saved','success');};
$('#eC',body).onclick=()=>{editing=false;paint();};return;}
$('#eE',body).onclick=()=>{editing=true;paint();};
$('#dSt',body).value=style;
$('#dSt',body).onchange=e=>{style=e.target.value;$('#dCi',body).textContent=cite(rr,style);};
$('#dCp',body).onclick=()=>copy(cite(rr,style)).then(o=>toast(o?'Copied':'Copy failed',o?'success':'error'));
const fa=$('#dAbs',body);if(fa)fa.onclick=()=>{fa.disabled=true;fa.textContent='Fetching…';
fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&rettype=abstract&id='+rr.pmid+'&tool=strigidex')
.then(x=>x.text()).then(xml=>{const doc=new DOMParser().parseFromString(xml,'text/xml');
const parts=Array.from(doc.querySelectorAll('AbstractText')).map(n=>(n.getAttribute('Label')?n.getAttribute('Label')+': ':'')+n.textContent.trim());
if(!parts.length){fa.disabled=false;fa.textContent='Fetch from PubMed';toast('No abstract available.','warning');return;}
rr.abstract=parts.join('\n\n');idxDirty=true;save();paint();toast('Abstract fetched','success');})
.catch(()=>{fa.disabled=false;fa.textContent='Fetch from PubMed';toast('Fetch failed.','error');});};
const rd=$('#dRd',body);if(rd)rd.onclick=()=>openPDF(rr);
const rm=$('#dRm',body);if(rm)rm.onclick=()=>confirmD('Remove the attached PDF? Notes stay.',{danger:true,label:'Remove'}).then(o=>{if(o){bDel(rr.pdf.key);rr.pdf=null;save();paint();}});
const pf=$('#dPf',body);if(pf)pf.onchange=e=>{const f=e.target.files[0];if(!f)return;
if(!/pdf$/i.test(f.type)&&!/\.pdf$/i.test(f.name)){toast('PDF only.','error');return;}
if(f.size>25e6){toast('PDF larger than 25 MB.','error');return;}
readF(f,'data').then(d2=>bSet('pdf:'+id,d2)).then(()=>{rr.pdf={name:f.name,size:f.size,key:'pdf:'+id};save();toast('PDF attached','success');paint();})
.catch(e2=>toast(e2.message,'error',7000));};
$$('[data-nd]',body).forEach(x=>x.onclick=()=>{V.notes=V.notes.filter(n=>n.id!==x.dataset.nd);save();paint();});
$('#dNA',body).onclick=()=>{const v=$('#dNT',body).value.trim();if(!v)return;
mkNote({refId:id,page:+$('#dNP',body).value||null,quote:$('#dNQ',body).value.trim(),text:v});paint();toast('Note saved','success');};
$$('[data-tr]',body).forEach(x=>x.onclick=()=>{rr.tags=(rr.tags||[]).filter(y=>y!==x.dataset.tr);idxDirty=true;save();paint();});
$('#dTi',body).onkeydown=e=>{if(e.key!=='Enter')return;const v=e.target.value.trim().replace(/^#/,'');if(!v)return;
rr.tags=rr.tags||[];if(!rr.tags.includes(v))rr.tags.push(v);idxDirty=true;save();paint();};
$$('[data-ul]',body).forEach(x=>x.onclick=()=>{V.links=V.links.filter(l=>!(l.projectId===x.dataset.ul&&l.refId===id));save();paint();});
const ab=$('#dAb',body);if(ab)ab.onclick=()=>{const pid=$('#dAp',body).value;if(!pid)return;
V.links.push({id:pid+':'+id,projectId:pid,refId:id,status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null});save();paint();toast('Added','success');};
$('#dDl',body).onclick=()=>confirmD('Delete this reference, notes, PDF and links?',{danger:true,label:t('del')}).then(o=>{
if(!o)return;const u=delRefs([id]);d.close();toast('Deleted','success',5000,{label:t('undo'),fn:u});rerender();});};
const d=drawer({title:r.title,body,onClose:()=>{if(location.hash.includes('ref='))history.replaceState(null,'','#/library');}});paint();}
function highlight(txt,inc,ex){const ws=(inc||[]).map(w=>({w:w.trim(),c:'inc'})).concat((ex||[]).map(w=>({w:w.trim(),c:'exc'}))).filter(x=>x.w);
const safe=esc(txt||'');if(!ws.length)return safe;
const re=new RegExp('('+ws.map(x=>escRe(esc(x.w))).join('|')+')','gi');
return safe.split(re).map(p=>{const h=ws.find(x=>x.w.toLowerCase()===p.toLowerCase());return h?`<mark class="${h.c}">${p}</mark>`:p;}).join('');}
function mdRender(src){let s=esc(src||'');
s=s.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>')
.replace(/^&gt; (.*)$/gm,'<blockquote>$1</blockquote>').replace(/^\- (.*)$/gm,'<li>$1</li>')
.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g,'<ul>$1</ul>')
.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`(.+?)`/g,'<code>$1</code>')
.replace(/\[\[(.+?)\]\]/g,(m,n)=>`<a class="wiki" href="#/notebook?page=${encodeURIComponent(n)}" data-wiki="${esc(n)}">${esc(n)}</a>`)
.replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
return s.split(/\n{2,}/).map(b=>/^<(h\d|ul|blockquote)/.test(b.trim())?b:'<p>'+b.replace(/\n/g,'<br>')+'</p>').join('');}
/* ══════════════ 20 · STATE ══════════════ */
const ATLAS={mode:'rings',sel:null,filters:new Set(),list:false};
let graph=null,strandCtl=null,current=null,currentKey=null;
/* ══════════════ 21 · PAGES ══════════════ */
const PAGES={};
const teamsConfig={"url": "https://teams.example.invalid", "key": "REPLACE_TEAMS_PUBLIC_KEY"};
let teamConnection,teamIdentity;
async function connectReview(email,password){
 if(!teamConnection){
  teamConnection=(await getSDK()).createClient(teamsConfig.url,teamsConfig.key,{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:true,storageKey:'sx-teams-memory'}});
  teamConnection.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'&&teamIdentity){teamIdentity=null;if(currentKey==='teams')setTimeout(rerender,0)}
  })
 }
 const {data,error}=await teamConnection.auth.signInWithPassword({email,password});
 if(error||!data.user?.email_confirmed_at)throw Error('Check your verified Teams email and password. Your personal account is separate.');
 teamIdentity=data.user;deviceSync.schedule(500)
}
const teamWeb='https://review.example.invalid/';
function connectView(el){
 el.innerHTML=`<div class="page"><div class="phead"><h1>Team reviews</h1></div>
 <div class="card pad" style="max-width:530px;margin:12px auto"><h2>Connect to Teams</h2>
 <p>Use your separate Teams account to chat and screen papers together. Your personal projects stay private.</p>
 <form style="display:grid;gap:12px"><label>Teams email<input class="inp" autocomplete="username" type="email" required></label>
 <label>Password<input class="inp" type="password" autocomplete="current-password" required></label>
 <button class="btn pri">Connect to Teams</button><div role="status"></div></form>
 <a class="btn" href="${teamWeb}" rel="noopener" target="_blank">Open Teams on the web ↗</a>
 <p class="t12 dim">Register or reset your password on the Teams site. This connection lasts until you disconnect or close the app.</p></div></div>`;
 const f=el.querySelector('form'),[email,pw,btn]=f.elements,notice=f.querySelector('[role=status]');
 f.onsubmit=async e=>{e.preventDefault();if(btn.disabled)return;btn.disabled=true;notice.textContent='Connecting…';
 const secret=pw.value;pw.value='';
 try{await connectReview(email.value.trim(),secret);if(el.isConnected)rerender()}
 catch(err){notice.textContent=navigator.onLine?err.message:'Offline. Reconnect to use Team reviews.'}
 finally{btn.disabled=false}}
}
// Shared reviews never merge into the personal vault or its exports.
PAGES.teams={title:'teams',render(el,params){
 this.destroy=null;
 if(!teamIdentity)return connectView(el);
 const db=teamConnection, me=teamIdentity.id,room=params.get('room');
 let alive=true,channel,timer,later,working=false,refreshAgain=false,live=false,offset=0,limit=40;
 const prefix='sx.team.'+me+'.'+room+'.',out=prefix+'out.',draft=prefix+'draft.';
 const pending=()=>Object.keys(localStorage).filter(k=>k.startsWith(out)).sort();
 const short=id=>id===me?'You':id.slice(0,8);
 const one=s=>el.querySelector(s);
 const safe=async p=>{let {data,error}=await p;if(error)throw error;return data};
 const run=fn=>async e=>{e?.preventDefault();try{await fn(e)}catch(err){status(err.message||'Reconnect and retry.')}};
 const sync=()=>{clearTimeout(later);later=setTimeout(refresh,200)};
 const resume=()=>{if(room&&alive&&!document.hidden)refresh()};
 this.destroy=()=>{alive=false;clearTimeout(later);clearInterval(timer);if(channel)db.removeChannel(channel);removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)};
 el.innerHTML=`<div class="page" id="teamPage"><div class="phead"><h1>Team reviews</h1><a class="btn sm" href="#/teams">All reviews</a></div>
 <div class="row wrap"><span class="t12 dim" style="overflow-wrap:anywhere">${esc(teamIdentity.email)}</span><button class="btn sm" id="teamDisconnect">Disconnect Teams</button></div>
 <p id="teamState"  role="status" aria-live="polite">Connecting…</p><div id="teamMain"></div></div>`;
 const status=s=>{if(alive)one('#teamState').textContent=s};
 const main=one('#teamMain');
 one('#teamDisconnect').onclick=run(async()=>{
 if(Object.keys(localStorage).some(k=>k.startsWith('sx.team.'+me+'.')&&k.includes('.out.'))&&!confirm('Unsynced changes remain on this device. Sign back in to the same review to send them. Disconnect?'))return;
 deviceSync.stop();const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;
 teamIdentity=null;if(alive)rerender()
 });
 const go=r=>location.hash='#/teams?room='+r;
 if(!room){
 main.innerHTML=`<div class="card pad"><h2>Start a shared review</h2><p>Screen together with private votes. Your personal library stays separate.</p>
 <form id="newRoom" class="row wrap"><input class="inp" style="flex:1;min-width:140px" required maxlength="150" placeholder="Review title" aria-label="Review title"><button class="btn pri">Create review</button></form>
 <form id="enterRoom" class="row wrap" style="margin-top:12px"><input class="inp" style="flex:1;min-width:140px" required placeholder="One-time invite code" aria-label="Invite code"><button class="btn">Join review</button></form></div>
 <div id="myRooms" style="margin-top:16px"></div>`;
 deviceSync.panel(main);
 for(const [selector,rpc,key] of [['#newRoom','sx_create','title'],['#enterRoom','sx_join','token']]){
 const f=one(selector);f.onsubmit=run(async()=>{const value=f.elements[0].value.trim();if(!value)return;
 f.elements[1].disabled=true;try{go(await safe(db.rpc(rpc,{[key]:value})))}finally{f.elements[1].disabled=false}})
 }
 run(async()=>{const rooms=await safe(db.from('sx_rooms').select('id,title').order('title'));if(!alive)return;
 status(rooms.length?rooms.length+' shared reviews':'Create a review or paste a code from its owner.');
 one('#myRooms').innerHTML=rooms.map(r=>`<a class="card pad" style="display:block;margin-bottom:8px" href="#/teams?room=${r.id}">${esc(r.title)} →</a>`).join('')})();
 return
 }
 if(!/^[a-f0-9-]{36}$/.test(room)){status('Invalid review address.');return}
 main.innerHTML=`<div class="row wrap"><button class="btn" id="retryTeam">Refresh</button><button class="btn" id="exportTeam">Export my queue</button></div>
 <div id="teamBody" hidden>
 <div class="card pad" style="margin:12px 0"><h2 id="roomName"></h2><div id="members"></div>
 <details><summary>Share a paper</summary>
 <p>Only the title, abstract and DOI will be shared. Do not paste private notes.</p>
 <select class="inp" id="libRef" aria-label="Choose from personal library"><option value="">Choose from library or type below</option>${V.refs.map((r,i)=>`<option value="${i}">${esc(r.title.slice(0,100))}</option>`).join('')}</select>
 <form id="addPaper"><input class="inp" required maxlength="1500" aria-label="Paper title" placeholder="Paper title"><textarea class="inp" style="height:100px" maxlength="50000" placeholder="Abstract" aria-label="Abstract"></textarea><input class="inp" maxlength="250" aria-label="DOI" placeholder="DOI (optional)"><button class="btn pri">Share paper</button></form></details></div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,315px),1fr));gap:12px">
 <section class="card pad" style="min-width:0"><div class="row wrap"><h2>Screen</h2><button class="btn sm" id="previous">Previous</button><button class="btn sm" id="next">Next</button></div><div id="paper"></div></section>
 <section class="card pad" style="min-width:0"><h2>Conversation</h2><p class="t12 dim">Keep screening decisions private until unblinding.</p>
 <button class="btn sm" id="older">Earlier messages</button><div id="messages" style="max-height:320px;overflow:auto;overflow-wrap:anywhere"></div>
 <form id="sendTeam"><select class="inp" aria-label="Recipient"></select><textarea class="inp" style="height:84px" aria-label="Message" required maxlength="4000" placeholder="Write a message"></textarea><button class="btn pri">Send</button></form></section>
 </div></div>`;
 const send=one('#sendTeam'),paper=one('#addPaper');
 const msgKey=()=>draft+'message.'+send.elements[0].value;
 send.elements[1].oninput=()=>localStorage.setItem(msgKey(),send.elements[1].value);
 send.elements[0].onchange=()=>send.elements[1].value=localStorage.getItem(msgKey())||'';
 one('#exportTeam').onclick=()=>dl('my-team-queue.json',JSON.stringify(pending().map(k=>JSON.parse(localStorage.getItem(k)))),'application/json');
 function enqueue(table,fields){
 const id=crypto.randomUUID(),row={room,...fields};
 if(table!=='sx_votes')row.id=id;
 localStorage.setItem(out+Date.now()+id,JSON.stringify({table,row}));
 status('Saved locally · queued');sync()
 }
 send.onsubmit=run(()=>{const body=send.elements[1].value.trim();if(body){enqueue('sx_chat',{body,recipient:send.elements[0].value||null});localStorage.removeItem(msgKey());send.elements[1].value=''}});
 one('#libRef').onchange=e=>{const r=V.refs[e.target.value];if(r)[r.title,r.abstract,r.doi].forEach((s,i)=>paper.elements[i].value=s||'')};
 paper.onsubmit=run(()=>{const [title,abstract,doi]=[...paper.elements].slice(0,3).map(n=>n.value.trim());if(title){enqueue('sx_records',{title,abstract,doi});paper.reset();one('#libRef').value=''}});
 one('#retryTeam').onclick=resume;
 one('#older').onclick=()=>{limit+=40;sync()};
 one('#previous').onclick=()=>{offset=Math.max(0,offset-1);sync()};
 one('#next').onclick=()=>{offset++;sync()};
 let currentRecord='',memberSig='',chatSig='',screenSig='';
 async function flush(){
 for(const key of pending()){
 if(!alive)return;
 const raw=localStorage.getItem(key);if(!raw)continue;
 const {table,row}=JSON.parse(raw);
 if(!['sx_chat','sx_records','sx_votes'].includes(table)||row.room!==room)throw Error('Check queued data.');
 const {error}=await db.from(table).insert(row);
 if(error){
 if(error.code!=='23505')throw error;
 let q=db.from(table).select('*').eq('room',room);
 q=row.id?q.eq('id',row.id):q.eq('record',row.record).eq('reviewer',me);
 const prior=await safe(q.maybeSingle());
 if(!prior||Object.keys(row).some(k=>prior[k]!==row[k])){
 if(!confirm('This paper or vote conflicts with the server. Keep the server version and discard this queued change? Cancel keeps it for export.'))throw Error('Conflict · export your queue before retrying.');
 }}
 localStorage.removeItem(key)
 }}

function renderMembers(list,role){
 const sig=JSON.stringify(list);if(sig===memberSig)return;memberSig=sig;
 const owner=role==='owner',box=one('#members');
 box.innerHTML=`<details><summary>${list.length} members · ${role}${owner?' · Invite':''}</summary>
 ${list.map(m=>`<p>${short(m.person)} · ${m.role} ${owner&&m.person!==me?`<button class="btn sm" data-remove="${m.person}">Remove</button>`:''}</p>`).join('')}
 ${owner?'<button class="btn sm" data-kind="reviewer">Invite reviewer</button> <button class="btn sm" data-kind="adjudicator">Invite adjudicator</button><div id="inviteCode"></div>':''}</details>`;
 box.querySelectorAll('[data-kind]').forEach(b=>b.onclick=run(async()=>{
 const token=await safe(db.rpc('sx_invite',{r:room,kind:b.dataset.kind}));
 one('#inviteCode').innerHTML=`<p>Send this one-use ${b.dataset.kind} code privately. Expires in 24 hours.</p><input class="inp" readonly aria-label="Invitation" value="${esc(token)}">`;
 one('#inviteCode input').select()
 }));
 box.querySelectorAll('[data-remove]').forEach(b=>b.onclick=run(async()=>{
 if(confirm('Remove this member from the review?')){await safe(db.from('sx_members').delete().eq('room',room).eq('person',b.dataset.remove));sync()}
 }));
 const select=send.elements[0],before=select.value;
 select.innerHTML='<option value="">Everyone in this review</option>'+list.filter(x=>x.person!==me).map(m=>`<option value="${m.person}">Private · ${short(m.person)}</option>`).join('');
 if(before&&list.some(m=>m.person===before))select.value=before;
 else if(before){send.elements[1].value='';status('Recipient removed. Choose a new recipient.')}
 select.onchange()
}
function renderPaper(r,role,votes,reveal,total){
 const sig=JSON.stringify([r,role,votes,reveal,total,offset,pending()]);if(sig===screenSig)return;screenSig=sig;
 const root=one('#paper');
 one('#previous').disabled=offset===0;one('#next').disabled=offset+1>=total;
 if(!r){root.textContent='No papers yet. Open Share a paper above to add one.';return}
 currentRecord=r.id;
 const mine=votes.find(v=>v.reviewer===me),key=draft+r.id;
 const queued=pending().some(k=>JSON.parse(localStorage.getItem(k)||'{}').row?.record===r.id);
 root.innerHTML=`<p class="t12 dim">${offset+1} of ${total} · ${reveal?'Unblinded':'Blind review'}</p>
 <h3 style="overflow-wrap:anywhere">${esc(r.title)}</h3>
 ${mine||reveal||queued?'':`<form id="teamVote"><p class="t12">Votes are final. Give a reason for exclusion.</p><div class="row wrap">${['include','maybe','exclude'].map(d=>`<button class="btn ${d==='include'?'pri':''}" value="${d}">${d}</button>`).join('')}</div>
 <textarea class="inp" maxlength="3000" aria-label="Screening note" style="height:68px" placeholder="Private until unblinded">${esc(localStorage.getItem(key)||'')}</textarea></form>`}
 ${queued?'Decision queued locally':''}
 ${votes.map(v=>`<p style="overflow-wrap:anywhere">${short(v.reviewer)} · ${esc(v.decision)} · ${esc(v.note)}</p>`).join('')}
 <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.abstract||'No abstract supplied.')}</p>
 <p>${esc(r.doi)}</p>${reveal?`<p>Released by ${short(reveal.actor)} · ${esc(reveal.reason)} · ${new Date(reveal.created).toLocaleString()}</p>`:role==='reviewer'?'':'<button id="releaseVote" class="btn">Unblind this paper</button>'}`;
 const f=one('#teamVote');
 if(f){const field=f.querySelector('textarea');field.oninput=()=>localStorage.setItem(key,field.value);
 f.onsubmit=run(e=>{const decision=e.submitter?.value,note=field.value.trim();
 if(!decision)return;if(decision==='exclude'&&!note)return status('Add an exclusion reason.');
 if(!confirm('Submit final decision — '+decision+'?'))return;
 enqueue('sx_votes',{record:r.id,decision,note});localStorage.removeItem(key);f.remove()})}
 const release=one('#releaseVote');if(release)release.onclick=run(async()=>{
 const reason=prompt('This permanently reveals votes and notes to all members and closes voting. Enter the reason to proceed.');if(!reason?.trim())return;
 await safe(db.from('sx_reveals').insert({room,record:r.id,reason}));sync()})
}
let lastRefresh=0,chatRows=[],sequence=0,refreshSeq=0;
const feed=one('#messages'),badge=document.createElement('button');
badge.className='btn sm';badge.hidden=true;feed.before(badge);
feed.setAttribute('role','log');feed.setAttribute('aria-label','Review messages');
feed.tabIndex=0;const seenKey=prefix+'seen';
const atBottom=()=>feed.scrollHeight-feed.scrollTop-feed.clientHeight<18;
function markRead(){
 if(!document.hidden&&atBottom()&&chatRows.length&&feed.getBoundingClientRect().top<innerHeight&&feed.getBoundingClientRect().bottom>0){
 localStorage.setItem(seenKey,chatRows[0].created);badge.hidden=true
 }}
badge.onclick=()=>{feed.scrollTop=feed.scrollHeight;markRead();feed.focus()};
feed.onscroll=markRead;
const observer=new IntersectionObserver(markRead);observer.observe(feed);
const stop=this.destroy;this.destroy=()=>{observer.disconnect();stop()};
function renderChat(rows){
 chatRows=rows;
 const sig=rows.map(m=>m.id).join();
 if(sig===chatSig){markRead();return}
 const follow=!chatSig||atBottom(),before=feed.scrollHeight,scroll=feed.scrollTop;
 chatSig=sig;
 feed.innerHTML=rows.slice().reverse().map(m=>`<p><strong>${esc(short(m.author))}${m.recipient?' → '+esc(short(m.recipient))+' · private':''}</strong> · ${new Date(m.created).toLocaleString()}<br>${esc(m.body)}</p>`).join('');
 const unread=rows.filter(m=>m.author!==me&&m.created>(localStorage.getItem(seenKey)||'')).length;
 badge.textContent=unread+' unread · Jump to latest';badge.hidden=!unread;
 feed.scrollTop=follow?feed.scrollHeight:scroll+Math.max(0,feed.scrollHeight-before);
 markRead()
}
function incoming({new:m}){
 if(!alive||!m||m.room!==room||!m.id||!m.created||m.recipient&&m.author!==me&&m.recipient!==me||chatRows.some(x=>x.id===m.id))return;
 sequence++;
 renderChat([m,...chatRows].sort((a,b)=>b.created.localeCompare(a.created)).slice(0,limit))
}
async function refresh(){
 if(!alive)return;if(working){refreshAgain=true;return}
 if(!navigator.onLine){status('Offline · changes saved locally. Keep this review open to reconnect.');return}
 working=true;const page=offset;
 try{
 if(pending().length)status('Syncing…');
 const list=await safe(db.from('sx_members').select('*').eq('room',room).order('person'));
 if(!alive)return;
 lastRefresh=Date.now();const role=list.find(m=>m.person===me)?.role;
 if(!role){main.querySelector('#teamBody')?.remove();status('Review unavailable. Membership required.');PAGES.teams.destroy();return}
 if(!one('#roomName').textContent){const info=await safe(db.from('sx_rooms').select('title').eq('id',room).single());if(!alive)return;one('#roomName').textContent=info.title}
 await flush();
 refreshSeq=sequence;const [papers,messages]=await Promise.all([db.from('sx_records').select('*',{count:'exact'}).eq('room',room).order('created').order('id').range(page,page),safe(db.from('sx_chat').select('*').eq('room',room).order('created',{ascending:false}).order('id').limit(limit))]);
 if(papers.error)throw papers.error;
 const r=papers.data[0];
 const [votes,reveal]=r?await Promise.all(['sx_votes','sx_reveals'].map(t=>safe(db.from(t).select('*').eq('room',room).eq('record',r.id)))):[[],[]];
 if(!alive||offset!==page)return;
 one('#teamBody').hidden=false;renderMembers(list,role);renderPaper(r,role,votes,reveal[0],papers.count);
 one('#older').hidden=messages.length<limit;
 if(sequence===refreshSeq)renderChat(messages);else refreshAgain=true;
 status(pending().length?'Saved locally · waiting to sync':live?'Synced · live':'Synced · periodic refresh')
 }catch(err){status('Sync failed · '+(err.message||'Reconnect or sign in again.')+' · '+pending().length+' queued. Retry or export.')}
 finally{working=false;if(refreshAgain){refreshAgain=false;sync()}}
}
channel=db.channel('review-'+room);
for(const table of ['sx_records','sx_chat','sx_votes','sx_reveals'])channel.on('postgres_changes',{event:'INSERT',schema:'public',table,filter:'room=eq.'+room},table==='sx_chat'?incoming:sync);
channel.subscribe(s=>{if(!alive)return;live=s==='SUBSCRIBED';if(live)sync();else status('Live connection interrupted · checking for changes every 12 seconds')});
addEventListener('online',resume);document.addEventListener('visibilitychange',resume);
timer=setInterval(()=>{if(live&&Date.now()-lastRefresh<55000)return;resume()},12000);refresh()
}};




function ctrlStrip(){const g=V.settings.g;
const c=(id,label,val,min,max,step)=>`<div class="c"><div class="hd"><b>${label}</b><span id="v_${id}">${(+val).toFixed(2)}</span></div>
<input class="rng" type="range" id="c_${id}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"></div>`;
return `<div class="gctrl" role="group" aria-label="${esc(t('render'))}">
${c('scale',t('scale'),g.scale,.5,2,.05)}${c('link',t('links'),g.link,0,1,.05)}
${c('spin',t('spin'),g.spin,0,1.5,.05)}${c('glow',t('glow'),g.glow,0,1,.05)}
${c('curve',t('curve'),g.curve,0,1,.05)}${c('spread',t('spread'),g.spread,.5,1.4,.05)}
<div class="c"><div class="hd"><b>${esc(t('labels'))}</b></div><select class="sel sm" id="c_labels" aria-label="Labels">
<option value="0" ${g.labels===0?'selected':''}>Off</option><option value="1" ${g.labels===1?'selected':''}>Key</option><option value="2" ${g.labels===2?'selected':''}>All</option></select></div>
<div class="c"><div class="hd"><b>${esc(t('quality'))}</b></div><select class="sel sm" id="c_dpr" aria-label="Quality">
<option value="1" ${g.dpr===1?'selected':''}>Performance</option><option value="1.5" ${g.dpr===1.5?'selected':''}>Balanced</option><option value="2" ${g.dpr===2?'selected':''}>High</option></select></div>
<div class="c"><div class="hd"><b>${esc(t('grid'))}</b></div><label class="sw"><input type="checkbox" id="c_grid" ${g.grid?'checked':''}><span class="tr"></span><span class="t11">Guides</span></label></div>
<div class="c"><div class="hd"><b>${esc(t('cluster'))}</b></div><label class="sw"><input type="checkbox" id="c_cluster" ${g.cluster?'checked':''}><span class="tr"></span><span class="t11">+N groups</span></label></div>
<div class="c"><div class="hd"><b>Actions</b></div><div class="row"><button class="btn sm" id="c_reset">${esc(t('reset'))}</button>
<button class="btn sm ico" id="c_rand" aria-label="${esc(t('randomize'))}">${ic('refresh',12)}</button></div></div></div>`;}
function wireCtrls(el,g2){const g=V.settings.g;
['scale','link','spin','glow','curve','spread'].forEach(k=>{const i=$('#c_'+k,el);if(!i)return;
i.oninput=()=>{g[k]=+i.value;const v=$('#v_'+k,el);if(v)v.textContent=(+i.value).toFixed(2);g2.refresh();save();};});
const lb=$('#c_labels',el);if(lb)lb.onchange=()=>{g.labels=+lb.value;g2.refresh();save();};
const dp=$('#c_dpr',el);if(dp)dp.onchange=()=>{g.dpr=+dp.value;g2.refresh();save();};
const gr=$('#c_grid',el);if(gr)gr.onchange=()=>{g.grid=gr.checked;g2.refresh();save();};
const cl=$('#c_cluster',el);if(cl)cl.onchange=()=>{g.cluster=cl.checked;g2.refresh();save();};
const rs=$('#c_reset',el);if(rs)rs.onclick=()=>{V.settings.g={...DEF_SET.g};save();rerender();toast('Render controls reset','success');};
const rd=$('#c_rand',el);if(rd)rd.onclick=()=>{g2.randomize();toast('Layout re-seeded','info');};}
function openNode(id){if(!id)return;const [k,rid]=id.split(':');
if(k==='p')location.hash='#/project/'+rid;
else if(k==='r')location.hash='#/library?ref='+encodeURIComponent(rid);
else if(k==='n')location.hash='#/notebook?page='+encodeURIComponent((V.pages.find(p=>p.id===rid)||{}).title||'');
else if(k==='t'){const x=V.tasks.find(y=>y.id===rid);if(x)location.hash='#/project/'+x.projectId;}
else if(k==='v')location.hash='#/discover';
else if(k==='o')location.hash='#/opportunities';
else if(k==='u')location.hash='#/profile';}
/* ── HOME ── */
PAGES.home={title:'home',render(el){
const self=this;
const pending=V.links.filter(l=>l.status==='unscreened').length,conf=V.links.filter(l=>l.conflict).length;
const due=V.tasks.filter(x=>!x.done&&x.due).sort((a,b)=>a.due-b.due);
const nextAct=()=>{if(!V.projects.length)return{l:t('firstProject'),h:t('startComp'),r:'#/projects',i:'plus'};
if(conf)return{l:conf+' screening conflict(s)',h:t('agreement'),r:'#/screening/'+V.links.find(x=>x.conflict).projectId+'?view=conflicts',i:'users'};
if(due[0]&&due[0].due<now()+3*DAY)return{l:due[0].title,h:t('upcoming')+' · '+fmtD(due[0].due),r:'#/project/'+due[0].projectId,i:'clock'};
if(pending)return{l:pending+' records to screen',h:t('screening'),r:'#/screening/'+V.links.find(x=>x.status==='unscreened').projectId,i:'checksq'};
const c=V.cards.filter(x=>x.due<=now()).length;
if(c)return{l:c+' flashcards due',h:t('cards'),r:'#/cards',i:'cards'};
return{l:t('findLit'),h:'OpenAlex · Crossref · Europe PMC · PubMed',r:'#/discover',i:'search'};};
const na=nextAct(),h=new Date().getHours();
const greet=(h<5?'Good night':h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(V.settings.greet&&V.profile.name?', '+V.profile.name:'');
el.innerHTML=`<div class="gwrap">
<div class="gbar"><div><h1 style="font-size:22px" class="decode">${esc(greet)}<span style="color:var(--warm);margin-left:6px">${ic('spark',17)}</span></h1>
<div class="t11 dim mono" style="margin-top:3px">${new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})} · ${V.projects.length} projects · ${V.refs.length} refs${pending?' · '+pending+' pending':''}</div></div>
<div class="sp"></div>
<button class="btn pri sm" id="hmNew">${ic('plus',13)} ${esc(t('newProject'))}</button>
<a class="btn sm" href="#/discover">${ic('search',13)} ${esc(t('findLit'))}</a>
<a class="btn sm" href="#/launchpad">${ic('rocket',13)} ${esc(t('startComp'))}</a>
<a class="btn gold sm" title="${esc(na.l)}" href="${na.r}">${ic('ar',13)} ${esc(t('resume'))}</a></div>
<div class="gstage" id="gstage">
<div class="gtools" role="toolbar" aria-label="Galaxy controls">
<button class="btn ghost ico sm" id="gZi" aria-label="Zoom in">${ic('zi',14)}</button>
<button class="btn ghost ico sm" id="gZo" aria-label="Zoom out">${ic('zo',14)}</button>
<button class="btn ghost ico sm" id="gFit" aria-label="Fit">${ic('fit',14)}</button>
<button class="btn ghost ico sm" id="gPause" aria-label="Pause orbits">${ic('pause',14)}</button>
<button class="btn ghost ico sm" id="gList" aria-label="List view">${ic('list',14)}</button>
<button class="btn ghost ico sm" id="gPng" aria-label="Export PNG">${ic('down',14)}</button></div>
<div class="glegend">${SECTORS.filter(s=>V.projects.some(p=>p.sector===s.id)).map(s=>`<span class="lg"><span class="dot" style="background:var(--${s.c})"></span>${esc(s.l)}</span>`).join('')}
${V.projects.some(p=>p.sample)?`<span class="lg" style="color:var(--warm)">${esc(t('sample'))} data</span>`:''}</div>
<div class="gsearchbox"><input class="inp" id="gFind" placeholder="Fly to project…" aria-label="Search galaxy"></div>
<div class="glist" id="glist"></div>
${!V.projects.length?`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;pointer-events:none">
<button class="btn pri lg" id="gNew" style="pointer-events:auto">${ic('plus',15)} ${esc(t('firstProject'))}</button></div>`:''}</div>
${ctrlStrip()}</div>`;
const stage=$('#gstage',el);
const strip=$('.gctrl',el),toggle=document.createElement('button');
strip.id='homeGraphOptions';toggle.id='graphToggle';toggle.className='btn sm';
toggle.setAttribute('aria-controls',strip.id);toggle.setAttribute('aria-expanded','false');
toggle.innerHTML=ic('ar',14)+' '+(V.settings.lang==='id'?'Pengaturan grafik':'Graph controls');
strip.before(toggle);
const brief=document.createElement("div");brief.className="today34";brief.innerHTML=mobileBrief();strip.after(brief);
toggle.onclick=()=>{
 const open=toggle.getAttribute('aria-expanded')!=='true';
 toggle.setAttribute('aria-expanded',String(open));
 if(open)strip.scrollIntoView({block:'nearest',behavior:'instant'});
 else toggle.scrollIntoView({block:'nearest',behavior:'instant'});
};
ATLAS.list=false;
graph=createGraph(stage,{mode:'galaxy',mask:true,data:buildAtlas(),sel:ATLAS.sel,
onSelect:id=>{ATLAS.sel=id;renderInspector();},onOpen:id=>openNode(id)});
wireCtrls(el,graph);
const listEl=$('#glist',el);
const paintList=()=>{listEl.innerHTML=V.projects.length?V.projects.map(p=>{const ty=TYPES[p.type]||TYPES.other;
return `<button class="lrow" data-open="${p.id}"><span class="dot" style="background:var(--${ty.c})"></span>
<span style="flex:1;min-width:0"><span class="strong trunc" style="display:block;font-weight:600">${esc(p.name)}</span>
<span class="t11 dim">${esc(ty.l)} · ${linksOf(p.id).length} sources${p.sample?' · sample':''}${p.deadline?' · '+fmtD(p.deadline):''}</span></span>${ic('cr',14)}</button>`;}).join('')
:`<div class="empty">${EMPTY}<h3>${esc(t('noData'))}</h3><button class="btn pri" id="glNew">${ic('plus',14)} ${esc(t('firstProject'))}</button></div>`;
$$('[data-open]',listEl).forEach(b=>b.onclick=()=>location.hash='#/project/'+b.dataset.open);
const n=$('#glNew',listEl);if(n)n.onclick=()=>newProjectModal();};
paintList();
$('#gZi',el).onclick=()=>graph.zoomBy(1.25);$('#gZo',el).onclick=()=>graph.zoomBy(.8);
$('#gFit',el).onclick=()=>graph.fit();
$('#gPause',el).onclick=e=>{graph.setPaused(!graph.isPaused());e.currentTarget.setAttribute('aria-label',graph.isPaused()?'Resume orbits':'Pause orbits');e.currentTarget.innerHTML=ic(graph.isPaused()?'play':'pause',14);};
$('#gList',el).onclick=e=>{ATLAS.list=!ATLAS.list;stage.parentElement.classList.toggle('list',ATLAS.list);graph.setList(ATLAS.list);
e.currentTarget.innerHTML=ic(ATLAS.list?'spark':'list',14);
e.currentTarget.setAttribute('aria-label',ATLAS.list?'Galaxy view':'List view');};
$('#gPng',el).onclick=()=>{graph.exportPNG();toast('PNG exported','success');};
$('#hmNew',el).onclick=()=>newProjectModal();
const gn=$('#gNew',el);if(gn)gn.onclick=()=>newProjectModal();
$('#gFind',el).onkeydown=e=>{if(e.key==='Enter'&&!graph.focus(e.target.value))toast('No project matches.','warning');};
this._change=deb(()=>{if(graph)graph.setData(buildAtlas());brief.innerHTML=mobileBrief();paintList();renderRailL();renderInspector();},180);
},destroy(){if(graph){graph.destroy();graph=null;}this._change=null;}};
/* ── ATLAS ── */
PAGES.atlas={title:'atlas',render(el,params){
const data=buildAtlas();
if(params&&params.get&&params.get('sel'))ATLAS.sel=params.get('sel');
if(params&&params.get&&params.get('view'))ATLAS.mode=params.get('view');
el.innerHTML=`<div class="gwrap">
<div class="gbar"><div class="seg" id="aModes">
${[['rings','chord'],['tree','tree'],['chord','network'],['galaxy','globe']].map(m=>
`<button data-m="${m[0]}" class="${ATLAS.mode===m[0]?'on':''}">${ic(m[1],12)} ${esc(t(m[0]))}</button>`).join('')}</div>
<div class="sp"></div>
<button class="btn ghost ico sm" id="aZi" aria-label="Zoom in">${ic('zi',14)}</button>
<button class="btn ghost ico sm" id="aZo" aria-label="Zoom out">${ic('zo',14)}</button>
<button class="btn ghost ico sm" id="aFit" aria-label="Fit">${ic('fit',14)}</button>
<button class="btn ghost ico sm" id="aPulse" aria-label="Review progress" title="Review progress"><svg width='18' height='18' viewBox='0 0 20 20' aria-hidden='true'><path d='M1 11H5L8 3L12 17L15 9H19' fill='none' stroke='currentColor' stroke-width='2'/></svg></button>
<button class="btn ghost ico sm" id="aList"  aria-label="List view">${ic('list',14)}</button>
<button class="btn ghost ico sm" id="aPng" aria-label="Export PNG">${ic('down',14)}</button></div>
<div class="gchips" id="aChips"></div>
<div class="gstage" id="aStage"><div class="glegend" id="aLeg"></div>
<div class="gsearchbox"><input class="inp" id="aFind" placeholder="Search to focus…" aria-label="Search graph"></div>
<div class="glist" id="aList2"></div></div>
${ctrlStrip()}</div>`;
const stage=$('#aStage',el);
graph=createGraph(stage,{mode:ATLAS.mode,data,sel:ATLAS.sel,filters:ATLAS.filters,
onSelect:id=>{ATLAS.sel=id;renderInspector();paintList();history.replaceState(null,'','#/atlas?view='+ATLAS.mode+(id?'&sel='+encodeURIComponent(id):''));},
onOpen:id=>openNode(id),
onFilter:f=>{ATLAS.filters=new Set(f);paintChips();paintList();}});
wireCtrls(el,graph);
const paintChips=()=>{const d=buildAtlas(),counts={};d.nodes.forEach(n=>counts[n.sector]=(counts[n.sector]||0)+1);
$('#aChips',el).innerHTML=`<button class="chip ${!ATLAS.filters.size?'on':''}" data-f="all">All <span class="n">${d.nodes.length}</span></button>`+
SECTORS.filter(s=>counts[s.id]).map(s=>`<button class="chip ${ATLAS.filters.has(s.id)?'on':''}" data-f="${s.id}" style="color:var(--${s.c})">
<span class="dot" style="background:var(--${s.c})"></span>${esc(s.l)} <span class="n">${counts[s.id]}</span></button>`).join('');
$$('[data-f]',el).forEach(b=>b.onclick=()=>{const f=b.dataset.f;
if(f==='all')ATLAS.filters.clear();else ATLAS.filters.has(f)?ATLAS.filters.delete(f):ATLAS.filters.add(f);
graph.setFilters(ATLAS.filters);paintChips();paintList();});};
paintChips();
const paintList=()=>{const ns=graph?graph.visibleNodes():data.nodes;
$('#aLeg',el).innerHTML=`<span class="lg">${ns.length} nodes${V.refs.length>240?" (first 240 references)":""} · ${data.links.length} links</span><span class="lg">Click → inspector</span>`;
$('#aList2',el).innerHTML=ns.length?ns.map(n=>`<button class="lrow ${ATLAS.sel===n.id?'on':''}" data-n="${esc(n.id)}">
<span class="dot" style="background:var(--${secOf(n.sector).c})"></span>
<span style="flex:1;min-width:0"><span class="strong trunc" style="display:block;font-weight:600">${esc(n.label)}</span>
<span class="t11 dim">${esc(n.kind)} · ${esc(secOf(n.sector).l)} · ${esc(n.status)}</span></span>${ic('cr',14)}</button>`).join('')
:`<div class="empty">${EMPTY}<h3>${esc(t('emptyAtlas'))}</h3></div>`;
$$('[data-n]',el).forEach(b=>b.onclick=()=>{if(b.dataset.n.startsWith('cluster:')){ATLAS.filters=new Set([b.dataset.n.slice(8)]);
graph.setFilters(ATLAS.filters);paintChips();paintList();return;}
ATLAS.sel=b.dataset.n;graph.setSel(ATLAS.sel);renderInspector();paintList();});};
paintList();
$$('#aModes [data-m]',el).forEach(b=>b.onclick=()=>{ATLAS.mode=b.dataset.m;
graph.setMode(ATLAS.mode);graph.setFilters(ATLAS.filters);graph.setSel(ATLAS.sel);
$$('#aModes [data-m]',el).forEach(x=>x.classList.toggle('on',x===b));
history.replaceState(null,'','#/atlas?view='+ATLAS.mode);paintList();});
$('#aZi',el).onclick=()=>graph.zoomBy(1.25);$('#aZo',el).onclick=()=>graph.zoomBy(.8);
$('#aFit',el).onclick=()=>graph.fit();
$('#aList',el).onclick=e=>{ATLAS.list=!ATLAS.list;e.currentTarget.setAttribute('aria-label',ATLAS.list?'Graph view':'List view');e.currentTarget.innerHTML=ic(ATLAS.list?'network':'list',14);stage.parentElement.classList.toggle('list',ATLAS.list);graph.setList(ATLAS.list);};
$('#aPulse',el).onclick=()=>{
 const rows=V.projects.map(p=>({p,c:counts(p.id)}));
 const n=V.links.length,pending=V.links.filter(l=>l.status==='unscreened').length;
 let animation;
 const panel=modal({title:'Review progress',onClose:()=>animation?.destroy(),body:`
 <div class="strand"><span class="tag">${n-pending} / ${n} screened</span></div>
 <p class="t12 dim">Across all projects · ${pending} pending · ${V.links.filter(l=>l.conflict).length} conflicts</p>
 ${rows.map(({p,c},i)=>`<button type="button" class="card pad" data-review="${i}" style="display:block;width:100%;text-align:left;margin-top:10px">
 <strong style="overflow-wrap:anywhere">${esc(p.name)}</strong>
 <div class="pbar" style="display:flex;margin:10px 0" aria-hidden="true">${[[c.inc,'teal'],[c.may,'warm'],[c.exc,'danger']].map(([v,color])=>`<span style="width:${100*v/(c.total||1)}%;background:var(--${color})"></span>`).join('')}</div>
 <span class="t12">${c.inc} included · ${c.may} maybe · ${c.exc} excluded · ${c.un} pending →</span></button>`).join('')||'<p>Create a project to track screening progress.</p>'}`});
 animation=strand($('.strand',panel.body),()=>pending>0&&canMove());
 $$('[data-review]',panel.body).forEach(b=>b.onclick=()=>{panel.close();location.hash='#/screening/'+rows[+b.dataset.review].p.id});
};
$('#aPng',el).onclick=()=>{graph.exportPNG();toast('PNG exported','success');};
$('#aFind',el).onkeydown=e=>{if(e.key==='Enter'){if(!graph.focus(e.target.value))toast('No node matches.','warning');else{renderInspector();paintList();}}};
if(ATLAS.list){stage.parentElement.classList.add('list');graph.setList(true);}
this._change=deb(()=>{if(graph)graph.setData(buildAtlas());paintChips();paintList();},200);
},destroy(){if(graph){graph.destroy();graph=null;}this._change=null;}};
/* ── PROJECTS ── */
PAGES.projects={title:'projects',render(el){
const paint=()=>{el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('projects'))}</h1>
<p class="sub">${V.projects.length} projects · every planet in the observatory is one of these.</p></div>
<div class="acts"><a class="btn" href="#/launchpad">${ic('rocket',13)} Launchpad</a>
<button class="btn pri" id="pjN">${ic('plus',13)} ${esc(t('newProject'))}</button></div></div>
${V.projects.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(266px,1fr));gap:12px" data-stag>
${V.projects.map(p=>{const ty=TYPES[p.type]||TYPES.other,L=linksOf(p.id),T=V.tasks.filter(x=>x.projectId===p.id);
const done=T.filter(x=>x.done).length,dec=L.filter(l=>l.status!=='unscreened').length,pct=L.length?Math.round(dec/L.length*100):0;
const hot=p.deadline&&p.deadline<now()+3*DAY;
return `<div class="card pad hov" data-tilt style="border-left:2px solid var(--${ty.c})">
<div class="row"><span class="badge" style="color:var(--${ty.c});border-color:var(--${ty.c})">${esc(ty.l)}</span>
${p.sample?`<span class="badge" style="color:var(--warm)">${esc(t('sample'))}</span>`:''}<span class="sp"></span>
<button class="btn ghost ico sm" data-menu="${p.id}" aria-label="Options">${ic('more',14)}</button></div>
<h3 style="margin:9px 0 5px">${esc(p.name)}</h3>
${p.desc?`<p class="t12 dim clamp2">${esc(p.desc)}</p>`:''}
<div class="row wrap t11 dim mono" style="margin:9px 0;gap:11px">
<span>${ic('book',11)} ${L.length}</span><span>${ic('checksq',11)} ${done}/${T.length}</span>
${p.deadline?`<span style="color:${hot?'var(--danger)':'inherit'}">${ic('cal',11)} ${fmtD(p.deadline)}</span>`:''}</div>
${L.length?`<div class="pbar"><span style="width:${pct}%"></span></div>`:''}
<div class="row" style="margin-top:11px"><a class="btn sm" href="#/project/${p.id}" style="flex:1">${esc(t('open'))} ${ic('ar',12)}</a>
${L.length?`<a class="btn sm" href="#/screening/${p.id}">${esc(t('screening'))}</a>`:`<a class="btn sm" href="#/discover">${esc(t('findLit'))}</a>`}</div></div>`;}).join('')}</div>`
:`<div class="empty">${EMPTY}<h3>${esc(t('noData'))}</h3><p>${esc(t('firstProject'))}</p>
<div class="row"><button class="btn pri" id="pjN2">${ic('plus',14)} ${esc(t('newProject'))}</button>
<a class="btn" href="#/launchpad">${ic('rocket',14)} Launchpad</a></div></div>`}</div>`;
const a=$('#pjN',el),b=$('#pjN2',el);if(a)a.onclick=()=>newProjectModal();if(b)b.onclick=()=>newProjectModal();
$$('[data-menu]',el).forEach(btn=>btn.onclick=()=>{const p=proj(btn.dataset.menu);if(!p)return;
const m=modal({title:p.name,size:'sm',body:`<div class="menu"><button id="pmR">${ic('edit',15)} Rename</button>
<button id="pmC">${ic('copy',15)} Duplicate</button><button id="pmD" style="color:var(--danger)">${ic('trash',15)} ${esc(t('del'))}…</button></div>`});
setTimeout(()=>{$('#pmR').onclick=()=>{m.close();
modal({title:'Rename',size:'sm',body:`<div class="fld"><label for="rnN">Name</label><input class="inp" id="rnN" value="${esc(p.name)}"></div>`,
actions:[{label:t('cancel')},{label:t('save'),kind:'primary',onClick:c=>{const v=$('#rnN').value.trim();if(v){upProject(p.id,{name:v},true);paint();}c();}}]});};
$('#pmC').onclick=()=>{m.close();const c=mkProject({...p,name:p.name+' (copy)',sample:false});
linksOf(p.id).forEach(l=>V.links.push({id:c.id+':'+l.refId,projectId:c.id,refId:l.refId,status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null}));
save();paint();toast('Duplicated (screening reset)','success');};
$('#pmD').onclick=()=>{m.close();confirmD(t('del')+' “'+p.name+'”? Items go to Trash for 30 days.',{danger:true,label:t('del')}).then(o=>{
if(!o)return;const u=delProject(p.id);paint();toast('Deleted','success',5000,{label:t('undo'),fn:u});});};},50);});};
paint();this._change=deb(paint,180);},destroy(){this._change=null;}};
/* ── PROJECT DETAIL ── */
PAGES.project={title:'projects',tab:'tasks',render(el,params){
const pid=params.id,p=proj(pid);
if(!p){el.innerHTML=`<div class="empty">${EMPTY}<h3>Project not found</h3><a class="btn" href="#/projects">${esc(t('projects'))}</a></div>`;return;}
if(params.params.get('tab'))this.tab=params.params.get('tab');else this.tab='tasks';
const self=this;
const paint=()=>{const pr=proj(pid);if(!pr)return;
const ty=TYPES[pr.type]||TYPES.other,L=linksOf(pid),T=tasksOf(pid),N=notesOf({projectId:pid});
const tabs=[['tasks',t('tasks')],['sources',t('sources')],['extract',t('extraction')],['appraisal',t('appraisal')],
['analysis',t('analysis')],['protocol',t('protocol')],['blueprint',t('blueprint')],['deliverables',t('deliverables')],['notes',t('notes')],['settings',t('settings')]];
const nextTask=T.find(x=>!x.done);
el.innerHTML=`<div class="page"><div class="row wrap" style="margin-bottom:8px">
<a class="btn ghost ico" href="#/projects" aria-label="${esc(t('back'))}">${ic('cl',16)}</a>
<input class="inp" id="dtN" aria-label="Project name" value="${esc(pr.name)}" style="flex:1;min-width:180px;font:600 18px var(--sans);height:36px;background:transparent;border-color:transparent">
<span class="badge" style="color:var(--${ty.c});border-color:var(--${ty.c})">${esc(ty.l)}</span>
${pr.sample?`<span class="badge" style="color:var(--warm)">${esc(t('sample'))}</span>`:''}
<a class="btn sm" href="#/screening/${pid}">${ic('checksq',13)} ${esc(t('screening'))}</a>
<a class="btn sm" href="#/discover">${ic('search',13)} ${esc(t('findLit'))}</a></div>
<div class="row wrap t11 dim mono" style="margin-bottom:10px;gap:11px">
<span>${ic('book',11)} ${L.length} sources</span><span>${ic('checksq',11)} ${T.filter(x=>x.done).length}/${T.length} tasks</span>
<input class="inp sm" id="dtD" type="date" style="width:auto" value="${pr.deadline?isoD(pr.deadline):''}" aria-label="Deadline">
${pr.deadline?`<span class="chip" style="color:var(--${pr.deadline<now()?'danger':'teal'})">${daysLeft(pr.deadline)} days left</span>`:''}
<span class="chip" style="color:var(--${secOf(pr.sector).c})">${esc(secOf(pr.sector).l)}</span></div>
${nextTask?`<div class="card pad acc" style="margin-bottom:12px;border-left-color:var(--warm)"><div class="row"><span style="color:var(--warm)">${ic('target',15)}</span>
<div style="flex:1"><div class="lbl">What should I do next?</div><div class="t12 strong" style="margin-top:3px">${esc(nextTask.title)}</div></div>
<button class="btn sm" id="dtNext">Mark done</button></div></div>`:''}
${pr.desc?`<p class="t12 dim" style="margin-bottom:12px">${esc(pr.desc)}</p>`:''}
<div class="tabs" style="margin-bottom:14px">${tabs.map(x=>`<button data-tab="${x[0]}" class="${self.tab===x[0]?'on':''}">${esc(x[1])}</button>`).join('')}</div>
<div id="dtB"></div></div>`;
const nx=$('#dtNext',el);if(nx)nx.onclick=()=>{nextTask.done=true;nextTask.doneAt=now();save();paint();toast('Task completed','success');};
const b=$('#dtB',el);
if(self.tab==='tasks'){
b.innerHTML=`<div class="row wrap" style="margin-bottom:11px"><input class="inp" id="tkT" placeholder="Add a task…" style="flex:1;min-width:170px">
<input class="inp" id="tkD" type="date" style="width:auto"><button class="btn pri" id="tkA">${ic('plus',13)} ${esc(t('add'))}</button></div>
${T.map(x=>`<div class="task ${x.done?'done':''}" draggable="true" data-t="${x.id}"><span class="g">${ic('grip',14)}</span>
<label class="chk"><input type="checkbox" data-tg="${x.id}" ${x.done?'checked':''}><span class="bx">${ic('check',10)}</span></label>
<span class="t">${esc(x.title)}</span>${x.due?`<span class="d ${!x.done&&x.due<now()?'hot':''}">${fmtD(x.due)}</span>`:''}
<button class="btn ghost ico sm" data-up="${x.id}" aria-label="Move up">${ic('au',12)}</button>
<button class="btn ghost ico sm" data-dn="${x.id}" aria-label="Move down">${ic('ad',12)}</button>
<button class="btn ghost ico sm" data-td="${x.id}" aria-label="${esc(t('del'))}">${ic('trash',12)}</button></div>`).join('')||'<p class="t12 dim">No tasks yet.</p>'}
<p class="t11 dim" style="margin-top:8px">Drag rows to reorder — or use the arrow buttons (keyboard equivalent).</p>`;
const add=()=>{const v=$('#tkT',b).value.trim();if(!v)return;const d=$('#tkD',b).value;
mkTask(pid,v,d?new Date(d+'T23:59:59').getTime():null);paint();};
$('#tkA',b).onclick=add;$('#tkT',b).onkeydown=e=>{if(e.key==='Enter')add();};
$$('[data-tg]',b).forEach(c=>c.onchange=()=>{const x=V.tasks.find(y=>y.id===c.dataset.tg);if(x){x.done=c.checked;x.doneAt=c.checked?now():null;save();paint();}});
$$('[data-td]',b).forEach(x=>x.onclick=()=>{V.tasks=V.tasks.filter(y=>y.id!==x.dataset.td);save();paint();});
const re=(id,dir)=>{const ids=T.map(x=>x.id),i=ids.indexOf(id),j=i+dir;if(j<0||j>=ids.length)return;
[ids[i],ids[j]]=[ids[j],ids[i]];ids.forEach((x,k)=>{const y=V.tasks.find(z=>z.id===x);if(y)y.order=k;});save();paint();};
$$('[data-up]',b).forEach(x=>x.onclick=()=>re(x.dataset.up,-1));
$$('[data-dn]',b).forEach(x=>x.onclick=()=>re(x.dataset.dn,1));
let drag=null;
$$('[data-t]',b).forEach(row=>{
row.addEventListener('dragstart',e=>{drag=row.dataset.t;row.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag);});
row.addEventListener('dragend',()=>{row.classList.remove('drag');$$('.over',b).forEach(x=>x.classList.remove('over'));});
row.addEventListener('dragover',e=>{e.preventDefault();row.classList.add('over');});
row.addEventListener('dragleave',()=>row.classList.remove('over'));
row.addEventListener('drop',e=>{e.preventDefault();row.classList.remove('over');const tg=row.dataset.t;if(!drag||drag===tg)return;
const ids=T.map(x=>x.id).filter(x=>x!==drag);ids.splice(ids.indexOf(tg),0,drag);
ids.forEach((x,k)=>{const y=V.tasks.find(z=>z.id===x);if(y)y.order=k;});save();paint();});});}
else if(self.tab==='sources'){
b.innerHTML=L.length?`<div class="card">${L.map(l=>{const r=ref(l.refId);if(!r)return '';
const sc=V.settings.rank?rankScore(r):null;
return `<div class="row" style="padding:10px 12px;border-bottom:1px solid var(--line)">
<div style="flex:1;min-width:0"><a class="strong t12 clamp2" href="#/library?ref=${encodeURIComponent(r.id)}" style="font-weight:600">${esc(r.title)}</a>
<div class="t11 dim trunc">${esc((r.authors||[]).slice(0,2).join(', '))} · ${r.year||'n.d.'}</div></div>
${sc!=null?`<span class="badge" style="color:var(--info)" title="Local priority suggestion">${Math.round(sc*100)}</span>`:''}
<span class="badge">${l.status}</span><span class="t11 dim">${r.pdf?'PDF':r.oa?'OA':'—'}</span>
<button class="btn ghost ico sm" data-ul="${r.id}" aria-label="${esc(t('del'))}">${ic('x',12)}</button></div>`;}).join('')}</div>`
:`<div class="empty">${EMPTY}<h3>${esc(t('noData'))}</h3><a class="btn pri" href="#/discover">${ic('search',14)} ${esc(t('findLit'))}</a></div>`;
$$('[data-ul]',b).forEach(x=>x.onclick=()=>{V.links=V.links.filter(l=>!(l.projectId===pid&&l.refId===x.dataset.ul));save();paint();});}
else if(self.tab==='extract'){
const ex=pr.extraction||{fields:[],values:{}};
const rows=L.filter(l=>l.status==='include'||l.status==='maybe').map(l=>ref(l.refId)).filter(Boolean);
b.innerHTML=`<p class="t12 dim" style="margin-bottom:11px">Structured extraction with source page and status. Humans decide; nothing is auto-filled.</p>
<div class="card pad" style="margin-bottom:12px"><div class="row wrap" style="align-items:flex-end">
<div class="fld" style="flex:2;min-width:140px"><label for="exN">Field name</label><input class="inp" id="exN" placeholder="e.g. Sample size"></div>
<div class="fld" style="width:110px"><label for="exT">Type</label><select class="sel" id="exT"><option value="text">Text</option><option value="number">Number</option></select></div>
<div class="fld" style="width:92px"><label for="exU">Unit</label><input class="inp" id="exU" placeholder="n, %"></div>
<button class="btn pri" id="exA">${ic('plus',13)} Add field</button>
${ex.fields.length?`<button class="btn" id="exC">${ic('down',13)} CSV</button>`:''}</div>
${ex.fields.length?'<hr>'+ex.fields.map(f=>`<div class="row" style="padding:6px 0"><span style="flex:1;font-weight:600;font-size:12px">${esc(f.name)}${f.unit?` <span class="dim">(${esc(f.unit)})</span>`:''}</span>
<span class="badge">${esc(f.type||'text')}</span><button class="btn ghost ico sm" data-fd="${f.id}" aria-label="${esc(t('del'))}">${ic('trash',12)}</button></div>`).join(''):''}</div>
${ex.fields.length&&rows.length?`<div class="ext"><table><thead><tr><th>Reference</th>${ex.fields.map(f=>`<th>${esc(f.name)}${f.unit?' ('+esc(f.unit)+')':''}</th>`).join('')}</tr></thead><tbody>
${rows.map(r=>`<tr><td style="max-width:220px"><a href="#/library?ref=${encodeURIComponent(r.id)}" class="strong" style="font-weight:600">${esc(r.title)}</a><div class="t11 dim">${r.year||'n.d.'}</div></td>
${ex.fields.map(f=>{const c=(ex.values[r.id]&&ex.values[r.id][f.id])||{v:'',status:'missing',page:''};
return `<td><div class="ecell"><input class="inp sm" type="${f.type==='number'?'number':'text'}" data-cell="${r.id}|${f.id}" value="${esc(c.v)}">
<div class="row" style="gap:4px"><select class="est ${c.status}" data-st="${r.id}|${f.id}">
<option value="entered"${c.status==='entered'?' selected':''}>Entered</option><option value="nr"${c.status==='nr'?' selected':''}>Not reported</option>
<option value="missing"${c.status==='missing'?' selected':''}>Missing</option></select>
<input class="inp sm" style="width:56px" type="number" min="1" placeholder="p." data-pg="${r.id}|${f.id}" value="${esc(c.page)}" aria-label="Source page"></div></div></td>`;}).join('')}</tr>`).join('')}
</tbody></table></div>`:`<div class="empty">${EMPTY}<h3>Add fields, then include records</h3><p>Screening decides what reaches extraction.</p></div>`}`;
$('#exA',b).onclick=()=>{const n=$('#exN',b).value.trim();if(!n)return;
ex.fields.push({id:uid(),name:n,type:$('#exT',b).value,unit:$('#exU',b).value.trim()});upProject(pid,{extraction:ex});paint();};
$$('[data-fd]',b).forEach(x=>x.onclick=()=>{ex.fields=ex.fields.filter(f=>f.id!==x.dataset.fd);
Object.keys(ex.values).forEach(k=>delete ex.values[k][x.dataset.fd]);upProject(pid,{extraction:ex});paint();});
const set=(rid,fid,patch)=>{ex.values[rid]=ex.values[rid]||{};
ex.values[rid][fid]={v:'',status:'missing',page:'',...ex.values[rid][fid],...patch};upProject(pid,{extraction:ex});};
$$('[data-cell]',b).forEach(i=>i.oninput=deb(()=>{const p2=i.dataset.cell.split('|');set(p2[0],p2[1],{v:i.value,status:i.value?'entered':'missing'});},400));
$$('[data-st]',b).forEach(s=>s.onchange=()=>{const p2=s.dataset.st.split('|');set(p2[0],p2[1],{status:s.value});s.className='est '+s.value;});
$$('[data-pg]',b).forEach(i=>i.oninput=deb(()=>{const p2=i.dataset.pg.split('|');set(p2[0],p2[1],{page:i.value});},400));
const ec=$('#exC',b);if(ec)ec.onclick=()=>{const head=['title','year'].concat(ex.fields.map(f=>f.name)).concat(ex.fields.map(f=>f.name+' status/page'));
const out=[head];rows.forEach(r=>{const vs=ex.fields.map(f=>(ex.values[r.id]&&ex.values[r.id][f.id])||{v:'',status:'missing',page:''});
out.push([r.title,r.year||''].concat(vs.map(c=>c.status==='nr'?'NOT REPORTED':c.v)).concat(vs.map(c=>c.status+(c.page?' p.'+c.page:''))));});
dl('extraction.csv',csvR(out),'text/csv');toast('CSV exported','success');};}
else if(self.tab==='appraisal'){
const ap=pr.appraisal||{},gr=pr.grade||{domains:{},certainty:'moderate',note:''};
const rows=L.filter(l=>l.status==='include').map(l=>ref(l.refId)).filter(Boolean);
b.innerHTML=`<div class="card pad" style="margin-bottom:12px;border-left:2px solid var(--info)">
<p class="t12">RoB 2 domains are a guidance template. Use the official tool and its signalling questions; judgments are yours.
<a href="https://www.riskofbias.info" target="_blank" rel="noopener">riskofbias.info</a></p></div>
${rows.length?rows.map(r=>{const a=ap[r.id]||{domains:{},note:''};
return `<div class="card pad" style="margin-bottom:10px"><b class="t12 strong" style="display:block;margin-bottom:8px">${esc(r.title)}</b>
${ROB.map((d,i)=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="t12" style="flex:1">${esc(d)}</span>
<select class="sel sm" data-rob="${r.id}|${i}" style="width:150px">${[['na','Not assessed'],['low','Low'],['some','Some concerns'],['high','High']].map(o=>`<option value="${o[0]}" ${(a.domains[i]||'na')===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`).join('')}
<div class="fld" style="margin-top:9px"><label>Reasoning</label><textarea class="ta" data-rn="${r.id}" style="min-height:46px">${esc(a.note)}</textarea></div></div>`;}).join('')
:`<div class="empty">${EMPTY}<h3>No included studies yet</h3></div>`}
<div class="card pad" style="border-left:2px solid var(--warm)"><h3 style="margin-bottom:9px">${ic('scale',15)} GRADE certainty (human judgment)</h3>
${GRADE.map((d,i)=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="t12" style="flex:1">${esc(d)}</span>
<select class="sel sm" data-gr="${i}" style="width:150px">${[['none','No concern'],['down1','Serious (−1)'],['down2','Very serious (−2)'],['up1','Upgrade (+1)']].map(o=>`<option value="${o[0]}" ${(gr.domains[i]||'none')===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`).join('')}
<div class="row wrap" style="margin-top:11px"><div class="fld" style="width:170px"><label>Overall</label>
<select class="sel" id="grC">${['high','moderate','low','very low'].map(c=>`<option ${gr.certainty===c?'selected':''}>${c}</option>`).join('')}</select></div>
<div class="fld" style="flex:1;min-width:180px"><label for="grN">Justification</label><input class="inp" id="grN" value="${esc(gr.note||'')}"></div>
<button class="btn pri" id="grS">${ic('save',13)} ${esc(t('save'))}</button></div></div>`;
const sv=deb((rid,patch)=>{const cur=pr.appraisal||{};cur[rid]={domains:{},note:'',...cur[rid],...patch};upProject(pid,{appraisal:cur});},400);
$$('[data-rob]',b).forEach(s=>s.onchange=()=>{const p2=s.dataset.rob.split('|'),cur=(pr.appraisal||{})[p2[0]]||{domains:{},note:''};
cur.domains[p2[1]]=s.value;sv(p2[0],{domains:cur.domains});});
$$('[data-rn]',b).forEach(x=>x.oninput=()=>sv(x.dataset.rn,{note:x.value}));
$$('[data-gr]',b).forEach(s=>s.onchange=()=>{gr.domains[s.dataset.gr]=s.value;upProject(pid,{grade:gr});});
$('#grS',b).onclick=()=>{gr.certainty=$('#grC',b).value;gr.note=$('#grN',b).value;upProject(pid,{grade:gr});toast('GRADE saved','success');};}
else if(self.tab==='analysis'){
const an=pr.analysis||{measure:'RR',model:'re',rows:[]};
const inc=L.filter(l=>l.status==='include').map(l=>ref(l.refId)).filter(Boolean);
const res=an.rows.length?meta(an.rows,an.measure,an.model):null;
const isB=an.measure==='RR'||an.measure==='OR',isC=an.measure==='MD';
b.innerHTML=`<p class="t12 dim" style="margin-bottom:11px">Meta-analysis with fixed and random effects. Verify inputs and clinical compatibility before reporting.</p>
<div class="row wrap" style="margin-bottom:11px">
<div class="fld" style="width:168px"><label for="anM">Measure</label><select class="sel" id="anM">
<option value="RR"${an.measure==='RR'?' selected':''}>Risk ratio</option><option value="OR"${an.measure==='OR'?' selected':''}>Odds ratio</option>
<option value="MD"${an.measure==='MD'?' selected':''}>Mean difference</option><option value="GEN"${an.measure==='GEN'?' selected':''}>Generic (yi, vi)</option></select></div>
<div class="fld" style="width:168px"><label for="anD">Model</label><select class="sel" id="anD">
<option value="fe"${an.model==='fe'?' selected':''}>Fixed effect</option><option value="re"${an.model==='re'?' selected':''}>Random (DL)</option></select></div>
<button class="btn" id="anA">${ic('plus',13)} Add study</button>
${inc.length?`<button class="btn" id="anP">${ic('down',13)} From included</button>`:''}
${res&&res.k?`<button class="btn" id="anC">${ic('down',13)} Export</button>`:''}</div>
<div class="ext" style="margin-bottom:12px"><table><thead><tr><th>Study</th>
${isB?'<th>Events T</th><th>N T</th><th>Events C</th><th>N C</th>':isC?'<th>Mean T</th><th>SD T</th><th>N T</th><th>Mean C</th><th>SD C</th><th>N C</th>':'<th>yi</th><th>vi</th>'}<th></th></tr></thead><tbody>
${an.rows.length?an.rows.map((row,i)=>{const fs=isB?['e1','n1','e0','n0']:isC?['m1','sd1','n1','m0','sd0','n0']:['yi','vi'];
return `<tr><td><input class="inp sm" data-an="${i}|label" value="${esc(row.label||'')}" style="min-width:110px"></td>
${fs.map(f=>`<td><input class="inp sm" aria-label="${esc(f)}" type="number" step="any" data-an="${i}|${f}" value="${row[f]==null?'':row[f]}" style="width:80px"></td>`).join('')}
<td><button class="btn ghost ico sm" data-ad="${i}" aria-label="${esc(t('del'))}">${ic('trash',12)}</button></td></tr>`;}).join('')
:'<tr><td colspan="9" class="t12 dim" style="padding:14px">No studies yet.</td></tr>'}</tbody></table></div>
${res&&res.k?`<div class="card pad" style="margin-bottom:12px;border-left:2px solid var(--warm)">
<div class="row wrap" style="gap:20px">
<div><div class="lbl">Pooled</div><div class="t28 mono" style="color:var(--warm)">${num(res.ratio?res.eP:res.pooled,3)}</div>
<div class="t11 mono dim">95% CI ${num(res.ratio?res.eLo:res.lo,3)} – ${num(res.ratio?res.eHi:res.hi,3)}</div></div>
<div><div class="lbl">Model</div><div class="strong">${res.model==='re'?'Random':'Fixed'}</div><div class="t11 dim">k = ${res.k}</div></div>
<div><div class="lbl">Heterogeneity</div><div class="strong">I² ${num(res.I2,1)}%</div><div class="t11 mono dim">τ² ${num(res.tau2,4)} · Q ${num(res.Q,2)}</div></div>
<div><div class="lbl">Test</div><div class="strong">z ${num(res.pooled/res.se,2)}</div><div class="t11 mono dim">p ${res.p<.0001?'<0.0001':num(res.p,4)}</div></div>
${res.pred?`<div><div class="lbl">Prediction</div><div class="strong">${num(res.ratio?Math.exp(res.pred.lo):res.pred.lo,2)} – ${num(res.ratio?Math.exp(res.pred.hi):res.pred.hi,2)}</div></div>`:''}</div>
${res.I2>75?`<p class="t12" style="margin-top:10px;color:var(--danger)">${ic('alert',13)} Considerable heterogeneity — pooling may be inappropriate.</p>`:''}</div>
<div class="card pad" style="margin-bottom:12px"><div class="lbl" style="margin-bottom:8px">Forest plot</div><div style="overflow:auto">${forest(res)}</div>
<button class="btn sm" id="anF" style="margin-top:8px">${ic('down',13)} SVG</button></div>
<div class="card pad"><div class="lbl" style="margin-bottom:8px">Funnel plot</div><div style="overflow:auto">${funnel(res)}</div></div>`
:(an.rows.length?`<p class="t12" style="color:var(--warm)">${esc((res&&res.error)||'Enter valid numbers.')}</p>`:'')}`;
const per=deb(()=>upProject(pid,{analysis:an}),350);
$('#anM',b).onchange=e=>{an.measure=e.target.value;upProject(pid,{analysis:an});paint();};
$('#anD',b).onchange=e=>{an.model=e.target.value;upProject(pid,{analysis:an});paint();};
$('#anA',b).onclick=()=>{an.rows.push({label:'Study '+(an.rows.length+1)});upProject(pid,{analysis:an});paint();};
const ap=$('#anP',b);if(ap)ap.onclick=()=>{inc.forEach(r=>{if(!an.rows.some(x=>x.refId===r.id))
an.rows.push({refId:r.id,label:(r.authors&&r.authors[0]?splitN(r.authors[0]).l:'Study')+' '+(r.year||'')});});
upProject(pid,{analysis:an});paint();toast('Included references added','success');};
$$('[data-an]',b).forEach(i=>{i.oninput=()=>{const p2=i.dataset.an.split('|');const row=an.rows[+p2[0]];
row[p2[1]]=p2[1]==='label'?i.value:(i.value===''?null:+i.value);per();};i.onchange=()=>setTimeout(paint,400);});
$$('[data-ad]',b).forEach(x=>x.onclick=()=>{an.rows.splice(+x.dataset.ad,1);upProject(pid,{analysis:an});paint();});
const ac=$('#anC',b);if(ac)ac.onclick=()=>{const out=[['study','yi','se','weight','lower','upper']];
res.studies.forEach(s=>out.push([s.label,s.yi,s.se,s.wPct,s.lo,s.hi]));
out.push([],['pooled',res.pooled,res.se,100,res.lo,res.hi],['model',res.model,'I2',res.I2,'tau2',res.tau2]);
dl('meta-analysis.csv',csvR(out),'text/csv');toast('Exported','success');};
const af=$('#anF',b);if(af)af.onclick=()=>{dl('forest.svg',forest(res),'image/svg+xml');toast('SVG exported','success');};}
else if(self.tab==='protocol'){
const pr2=pr.protocol||{q:'',fw:'PICO',p:'',i:'',c:'',o:'',el:'',src:'',syn:'',v:1,am:[]};
b.innerHTML=`<div class="card pad" style="max-width:820px">
<div class="row wrap" style="margin-bottom:11px"><h3 style="flex:1">Protocol v${pr2.v}</h3>
<button class="btn sm" id="prE">${ic('down',13)} Export outline</button></div>
<div class="row wrap"><div class="fld" style="width:150px"><label for="prF">Framework</label><select class="sel" id="prF">
${['PICO','PECO','PCC','Custom'].map(f=>`<option ${pr2.fw===f?'selected':''}>${f}</option>`).join('')}</select></div>
<div class="fld" style="flex:1;min-width:220px"><label for="prQ">Question</label><input class="inp" id="prQ" value="${esc(pr2.q)}"></div></div>
<div class="grid2" style="margin-top:11px">
<div class="fld"><label for="prP">Population</label><input class="inp" id="prP" value="${esc(pr2.p)}"></div>
<div class="fld"><label for="prI">Intervention / Concept</label><input class="inp" id="prI" value="${esc(pr2.i)}"></div>
<div class="fld"><label for="prC">Comparator</label><input class="inp" id="prC" value="${esc(pr2.c)}"></div>
<div class="fld"><label for="prO">Outcome / Context</label><input class="inp" id="prO" value="${esc(pr2.o)}"></div></div>
<div class="col" style="margin-top:11px">
<div class="fld"><label for="prEl">Eligibility</label><textarea class="ta" id="prEl">${esc(pr2.el)}</textarea></div>
<div class="fld"><label for="prS">Information sources & search</label><textarea class="ta" id="prS">${esc(pr2.src)}</textarea></div>
<div class="fld"><label for="prY">Planned synthesis</label><textarea class="ta" id="prY">${esc(pr2.syn)}</textarea></div></div>
<div class="row" style="margin-top:11px"><button class="btn pri" id="prSv">${ic('save',13)} Save</button>
<button class="btn" id="prAm">${ic('hist',13)} Record amendment</button></div>
${pr2.am.length?'<hr><div class="lbl" style="margin-bottom:7px">Amendments</div>'+pr2.am.map(a=>`<div class="note"><b class="t11 mono">${fmtD(a.ts)} · v${a.v}</b><div>${esc(a.r)}</div></div>`).join(''):''}
<p class="t11 dim" style="margin-top:10px">StrigideX does not register protocols. Register on PROSPERO or OSF yourself and record the ID.</p></div>`;
const col=()=>({q:$('#prQ',b).value,fw:$('#prF',b).value,p:$('#prP',b).value,i:$('#prI',b).value,c:$('#prC',b).value,
o:$('#prO',b).value,el:$('#prEl',b).value,src:$('#prS',b).value,syn:$('#prY',b).value});
$('#prSv',b).onclick=()=>{upProject(pid,{protocol:{...pr2,...col()}},true);toast('Protocol saved','success');paint();};
$('#prAm',b).onclick=()=>modal({title:'Record amendment',size:'sm',body:'<div class="fld"><label for="amR">What changed and why?</label><textarea class="ta" id="amR"></textarea></div>',
actions:[{label:t('cancel')},{label:t('save'),kind:'primary',onClick:c=>{const r=$('#amR').value.trim();if(!r)return;
const nx={...pr2,...col(),v:pr2.v+1,am:[{ts:now(),v:pr2.v+1,r}].concat(pr2.am)};
upProject(pid,{protocol:nx},true);c();paint();toast('Amendment recorded','success');}}]});
$('#prE',b).onclick=()=>{const x={...pr2,...col()};
const md=['# Protocol — '+pr.name,'','**Framework:** '+x.fw,'**Version:** '+x.v,'','## Question',x.q,'',
'## '+x.fw,'- Population: '+x.p,'- Intervention: '+x.i,'- Comparator: '+x.c,'- Outcome: '+x.o,'',
'## Eligibility',x.el,'','## Sources',x.src,'','## Synthesis',x.syn,'','## Amendments']
.concat(x.am.map(a=>'- '+fmtD(a.ts)+' (v'+a.v+'): '+a.r)).join('\n');
dl('protocol.md',md,'text/markdown');toast('Exported','success');};}
else if(self.tab==='blueprint'){
const bp=pr.blueprint;
if(!bp)b.innerHTML=`<div class="empty">${EMPTY}<h3>No blueprint</h3><p>This project did not start from Launchpad.</p><a class="btn pri" href="#/launchpad">${ic('rocket',14)} Launchpad</a></div>`;
else{const rub=pr.rubric||[];
b.innerHTML=`<div class="row wrap" style="margin-bottom:11px"><h3 style="flex:1">${esc(t('blueprint'))}</h3>
<button class="btn sm" id="bpE">${ic('down',13)} .md</button><button class="btn sm" id="bpD">${ic('file',13)} .doc</button></div>
<div class="card pad" style="margin-bottom:12px;border-left:2px solid var(--warm)"><div class="lbl">Direction</div>
<h3 style="margin:7px 0 5px">${esc(bp.idea.title||pr.theme)}</h3><p class="t12 dim">${esc(bp.idea.problem||'')}</p></div>
<div class="lbl" style="margin-bottom:7px">Outline & word budgets</div>
${bp.sections.map((s,i)=>`<div class="card" style="margin-bottom:6px"><button class="row" data-acc style="width:100%;padding:10px 12px;text-align:left">
${ic('cd',13)}<span class="strong" style="flex:1;font-weight:600;font-size:12.5px">${esc(s[0])}</span><span class="t11 mono dim">${esc(s[1])}</span></button>
<div class="t12 dim" style="padding:0 12px 11px;display:${i===0?'block':'none'}" data-body>${esc(s[2])}</div></div>`).join('')}
<div class="lbl" style="margin:14px 0 7px">Rubric self-check</div>
<div class="row" style="margin-bottom:7px"><input class="inp" id="ruT" placeholder="Add a requirement from the official rulebook…" style="flex:1">
<button class="btn" id="ruA">${ic('plus',13)}</button></div>
<div class="chklist">${rub.map((r,i)=>`<label class="chki ${r.done?'done':''}"><input type="checkbox" class="sr" data-ru="${i}" ${r.done?'checked':''}>
${ic(r.done?'circle':'checksq',13)}<span style="flex:1">${esc(r.text)}</span><button class="btn ghost ico sm" data-rud="${i}" aria-label="${esc(t('del'))}">${ic('x',11)}</button></label>`).join('')||'<p class="t11 dim">Nothing inferred — paste real requirements.</p>'}</div>
<div class="lbl" style="margin:14px 0 7px">Checklist</div>
<div class="chklist">${bp.checklist.map((c,i)=>`<label class="chki ${c.done?'done':''}"><input type="checkbox" class="sr" data-ck="${i}" ${c.done?'checked':''}>
${ic(c.done?'circle':'checksq',13)} ${esc(c.title)}</label>`).join('')}</div>
<div class="lbl" style="margin:14px 0 7px">Timeline</div>
<div class="tl">${bp.timeline.map(x=>`<div class="tli ${x.warn?'warn':''}"><span class="d">${x.due?fmtD(x.due):'—'}</span><div class="t12 strong">${esc(x.title)}</div></div>`).join('')}</div>`;
$$('[data-acc]',b).forEach(x=>x.onclick=()=>{const d=x.parentElement.querySelector('[data-body]');d.style.display=d.style.display==='none'?'block':'none';});
$$('[data-ck]',b).forEach(c=>c.onchange=()=>{bp.checklist[+c.dataset.ck].done=c.checked;upProject(pid,{blueprint:bp});paint();});
$('#ruA',b).onclick=()=>{const v=$('#ruT',b).value.trim();if(!v)return;rub.push({text:v,done:false});upProject(pid,{rubric:rub});paint();};
$$('[data-ru]',b).forEach(c=>c.onchange=()=>{rub[+c.dataset.ru].done=c.checked;upProject(pid,{rubric:rub});paint();});
$$('[data-rud]',b).forEach(x=>x.onclick=e=>{e.preventDefault();rub.splice(+x.dataset.rud,1);upProject(pid,{rubric:rub});paint();});
$('#bpE',b).onclick=()=>{dl('foundation-pack.md',bpMD(pr),'text/markdown');toast('Exported','success');};
$('#bpD',b).onclick=()=>{dl('foundation-pack.doc','<html><head><meta charset="utf-8"></head><body><pre style="font-family:sans-serif;white-space:pre-wrap">'+esc(bpMD(pr))+'</pre></body></html>','application/msword');toast('Exported','success');};}}
else if(self.tab==='deliverables'){
const dv=V.deliverables.filter(d=>d.projectId===pid);
b.innerHTML=`<p class="t12 dim" style="margin-bottom:11px">Track external artefacts by link or filename. StrigideX never claims a poster, video or manuscript was produced here.</p>
<div class="card pad" style="margin-bottom:12px"><div class="row wrap" style="align-items:flex-end">
<div class="fld" style="flex:2;min-width:150px"><label for="dvN">Deliverable name</label><input class="inp" id="dvN" placeholder="e.g. Final poster PDF"></div>
<div class="fld" style="width:110px"><label for="dvK">Kind</label><select class="sel" id="dvK"><option value="link">Link</option><option value="file">File name</option></select></div>
<div class="fld" style="flex:2;min-width:150px"><label for="dvU">URL or filename</label><input class="inp" id="dvU"></div>
<button class="btn pri" id="dvA">${ic('plus',13)} ${esc(t('add'))}</button></div></div>
${dv.length?dv.map(d=>`<div class="card pad" style="margin-bottom:8px"><div class="row wrap">
<div style="flex:1;min-width:150px"><b class="t12 strong">${esc(d.name)}</b>
<div class="t11 dim mono">${esc(d.kind)}${d.url?' · '+esc(d.url):''} · updated ${fmtD(d.updatedAt)}</div></div>
<select class="sel sm" data-dvs="${d.id}" style="width:130px">${['pending','in-progress','ready','submitted'].map(s=>`<option ${d.status===s?'selected':''}>${s}</option>`).join('')}</select>
<button class="btn ghost ico sm" data-dvd="${d.id}" aria-label="${esc(t('del'))}">${ic('trash',12)}</button></div>
${d.url&&d.kind==='link'?`<a class="btn sm" style="margin-top:8px" href="${esc(d.url)}" target="_blank" rel="noopener">${ic('ext',12)} Open</a>`:''}</div>`).join('')
:`<div class="empty">${EMPTY}<h3>No deliverables tracked</h3></div>`}`;
$('#dvA',b).onclick=()=>{const n=$('#dvN',b).value.trim();if(!n)return;
V.deliverables.push({id:uid(),projectId:pid,name:n,kind:$('#dvK',b).value,url:$('#dvU',b).value.trim(),status:'pending',updatedAt:now()});
save();paint();toast('Deliverable tracked','success');};
$$('[data-dvs]',b).forEach(s=>s.onchange=()=>{const d=V.deliverables.find(x=>x.id===s.dataset.dvs);
if(d){d.status=s.value;d.updatedAt=now();save();paint();}});
$$('[data-dvd]',b).forEach(x=>x.onclick=()=>{V.deliverables=V.deliverables.filter(d=>d.id!==x.dataset.dvd);save();paint();});}
else if(self.tab==='notes'){
b.innerHTML=`<div class="card pad" style="max-width:700px"><div class="lbl" style="margin-bottom:9px">${esc(t('notes'))}</div>
${N.map(n=>`<div class="note"><div class="row"><span class="t11 dim mono">${fmtD(n.createdAt)}</span><span class="sp"></span>
<button class="btn ghost ico sm" data-nd="${n.id}" aria-label="${esc(t('del'))}">${ic('trash',12)}</button></div><div>${esc(n.text)}</div></div>`).join('')||'<p class="t11 dim">Decisions, meetings, method changes.</p>'}
<textarea class="ta" id="pnT" style="margin-top:10px;min-height:54px"></textarea>
<button class="btn pri sm" id="pnA" style="margin-top:8px">${ic('plus',13)} ${esc(t('add'))}</button></div>`;
$('#pnA',b).onclick=()=>{const v=$('#pnT',b).value.trim();if(!v)return;mkNote({projectId:pid,text:v});paint();};
$$('[data-nd]',b).forEach(x=>x.onclick=()=>{V.notes=V.notes.filter(n=>n.id!==x.dataset.nd);save();paint();});}
else{
b.innerHTML=`<div class="grid2" style="align-items:start">
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Screening keywords</div>
<div class="fld"><label for="stI">Include (green)</label><input class="inp" id="stI" value="${esc((pr.kwIn||[]).join(', '))}"></div>
<div class="fld" style="margin-top:9px"><label for="stE">Exclude (red)</label><input class="inp" id="stE" value="${esc((pr.kwEx||[]).join(', '))}"></div>
<div class="fld" style="margin-top:9px"><label for="stSec">Research area</label><select class="sel" id="stSec">${SECTORS.map(s=>`<option value="${s.id}" ${pr.sector===s.id?'selected':''}>${s.l}</option>`).join('')}</select></div>
<button class="btn pri sm" id="stS" style="margin-top:10px">${ic('save',13)} ${esc(t('save'))}</button></div>
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Version history</div>
${V.history.filter(h=>h.entity==='project'&&h.id===pid).slice(0,6).map(h=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)">
<span class="t11 dim mono" style="flex:1">${fmtDT(h.ts)}</span><button class="btn sm" data-rv="${h.id}">${esc(t('restore'))}</button></div>`).join('')||'<p class="t11 dim">No saved versions yet.</p>'}</div>
<div class="card pad" style="border-left:2px solid var(--danger)"><div class="lbl" style="margin-bottom:9px">Danger zone</div>
<p class="t11 dim" style="margin-bottom:9px">Deleted items stay in Trash for 30 days.</p>
<button class="btn dgr" id="stD">${ic('trash',14)} ${esc(t('del'))} project</button></div></div>`;
$('#stS',b).onclick=()=>{const sp=v=>v.split(',').map(s=>s.trim()).filter(Boolean);
upProject(pid,{kwIn:sp($('#stI',b).value),kwEx:sp($('#stE',b).value),sector:$('#stSec',b).value});toast('Saved','success');paint();};
$$('[data-rv]',b).forEach(x=>x.onclick=()=>{const h=V.history.find(y=>y.id===x.dataset.rv);if(!h)return;
confirmD('Revert to the version from '+fmtD(h.ts)+'?',{label:t('restore')}).then(o=>{if(!o)return;
const cur=proj(pid);hist('project',pid,cur);Object.assign(cur,h.before,{updatedAt:now()});save();paint();toast('Reverted','success');});});
$('#stD',b).onclick=()=>confirmD(t('del')+' “'+pr.name+'”?',{danger:true,label:t('del')}).then(o=>{if(!o)return;
const u=delProject(pid);location.hash='#/projects';toast('Deleted','success',5000,{label:t('undo'),fn:u});});}
compactProject(el);
const stageBar=el.querySelector('.tabs');
if(stageBar)el.querySelector('#dtN').parentElement.after(stageBar);
$$('[data-tab]',el).forEach(x=>x.onclick=()=>{self.tab=x.dataset.tab;history.replaceState(null,'','#/project/'+pid+'?tab='+encodeURIComponent(self.tab));paint();$('#center').scrollTo({top:0,behavior:"instant"});el.querySelector(".tabs .on")?.focus({preventScroll:true});});
$('#dtN',el).onchange=e=>{const v=e.target.value.trim();if(v){upProject(pid,{name:v},true);paint();}};
$('#dtD',el).onchange=e=>{upProject(pid,{deadline:e.target.value?new Date(e.target.value+'T23:59:59').getTime():null});paint();};};
paint();this._change=deb(()=>{if(!self._edit)paint();},220);
el.addEventListener('focusin',()=>self._edit=true);el.addEventListener('focusout',()=>self._edit=false);
},destroy(){this._change=null;this._edit=false;}};
/* ── DISCOVER ── */
const DS={q:'',providers:['openalex','crossref','europepmc'],filters:{y1:'',y2:'',type:'',oa:false},sort:'relevance',
perPage:25,page:1,tab:'all',res:{},running:false,ctrl:null,sel:new Map(),ran:false};
PAGES.discover={title:'discover',render(el,params){
const inLib=id=>!!ref(id);
const caps=()=>{const n=[];if(DS.filters.oa)n.push('OA: OpenAlex, Europe PMC, PubMed');
if(DS.filters.type)n.push('Type: OpenAlex & Crossref only');
if(DS.sort==='cited')n.push('Cited sort: OpenAlex & Crossref');
n.push('PubMed abstracts load on demand.');return n.join(' · ');};
const status=()=>DS.providers.map(pid=>{const p=PROVIDERS.find(x=>x.id===pid),r=DS.res[pid];
if(DS.running&&!r)return `<span class="pstat"><span class="spin"></span>${esc(p.name)}</span>`;
if(!r)return '';
if(r.status==='ok')return `<span class="pstat ok">${ic('check',11)} ${esc(p.name)} · ${r.total.toLocaleString()} · ${r.cached?'cache':r.ms+'ms'} <button data-req="${pid}">request</button></span>`;
return `<span class="pstat err">${ic('alert',11)} ${esc(p.name)}: ${esc(r.error)} <button data-rt="${pid}">retry</button></span>`;}).join('');
const items=()=>DS.tab==='all'?merge(DS.res,DS.providers):((DS.res[DS.tab]&&DS.res[DS.tab].items)||[]);
const paintRes=()=>{const box=$('#dR',el),tabs=$('#dT',el);
if(!DS.ran){box.innerHTML='';tabs.innerHTML='';return;}
const it=items();
tabs.innerHTML=`<div class="tabs" style="margin:12px 0 9px"><button data-tab="all" class="${DS.tab==='all'?'on':''}">All sources</button>
${DS.providers.map(pid=>{const p=PROVIDERS.find(x=>x.id===pid);
return `<button data-tab="${pid}" class="${DS.tab===pid?'on':''}">${esc(p.name)} (${(DS.res[pid]&&DS.res[pid].items.length)||0})</button>`;}).join('')}</div>`;
if(DS.running&&!it.length){box.innerHTML=[0,1,2,3,4].map(()=>`<div class="res"><div class="skel" style="width:15px;height:15px"></div>
<div style="flex:1"><div class="skel" style="height:13px;width:70%"></div><div class="skel" style="height:10px;width:45%;margin-top:7px"></div>
<div class="skel" style="height:10px;width:90%;margin-top:7px"></div></div></div>`).join('')+'<div class="indet"><i></i></div>';return;}
if(!it.length){const ok=DS.providers.some(p=>DS.res[p]&&DS.res[p].status==='ok');
box.innerHTML=`<div class="empty">${EMPTY}<h3>${ok?'No records on this page':'No results available'}</h3>
<p>${ok?'Try different keywords or fewer filters.':'Every enabled source failed or you are offline.'}</p></div>`;return;}
const all=it.every(r=>DS.sel.has(r.id));
box.innerHTML=`<div class="row" style="margin-bottom:8px"><label class="chk"><input type="checkbox" id="selPg" ${all?'checked':''}><span class="bx">${ic('check',10)}</span></label>
<span class="t11 dim">${esc(t('selectAll'))} · selection persists across pages and sorting</span><span class="sp"></span>
<button class="btn ghost sm" id="selInv">Invert page</button>
${DS.sel.size?`<button class="btn ghost sm" id="selIns">Inspect ${DS.sel.size}</button>`:''}</div>`+
it.map(r=>{const sel=DS.sel.has(r.id),lib=inLib(r.id);
const pv=(r.providers||[r.provider]).map(pid=>{const p=PROVIDERS.find(x=>x.id===pid);
return `<span class="badge" style="color:var(--${p?p.c:'info'});border-color:var(--${p?p.c:'info'})">${esc(p?p.name:pid)}</span>`;}).join('');
return `<div class="res"><label class="chk" style="margin-top:2px"><input type="checkbox" data-ck="${esc(r.id)}" ${sel?'checked':''}><span class="bx">${ic('check',10)}</span></label>
<div style="flex:1;min-width:0"><button class="t" data-dt="${esc(r.id)}">${esc(r.title)}</button>
<div class="m">${esc((r.authors||[]).slice(0,3).join(', '))}${(r.authors||[]).length>3?' et al.':''}${r.year?' · '+r.year:''}${r.venue?' · '+esc(r.venue):''}</div>
${r.abstract?`<div class="s clamp2">${esc(r.abstract.slice(0,240))}</div>`:''}
<div class="row wrap" style="margin-top:7px;gap:5px">${pv}${r.oa===true?'<span class="badge" style="color:var(--teal)">Open access</span>':''}
${r.retracted?'<span class="badge" style="color:var(--danger)">Retraction flag</span>':''}
${r.citedBy?`<span class="badge">${r.citedBy.toLocaleString()} citations</span>`:''}${lib?'<span class="badge" style="color:var(--warm)">In library</span>':''}</div></div>
<div class="col" style="gap:5px;align-items:flex-end"><button class="btn sm" data-im="${esc(r.id)}">${ic('plus',12)} ${esc(t('imp'))}</button>
${r.url?`<a class="btn ghost ico sm" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Open source">${ic('ext',13)}</a>`:''}</div></div>`;}).join('');
const si=$('#selIns',el);if(si)si.onclick=()=>modal({title:DS.sel.size+' selected',size:'lg',
body:Array.from(DS.sel.values()).map(r=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">
<span class="t12 trunc" style="flex:1">${esc(r.title)}</span><span class="t11 dim mono">${r.year||''}</span></div>`).join('')});};
const paintSel=()=>{const b=$('#dS',el),n=DS.sel.size;b.classList.toggle('hidden',!n);if(!n)return;
b.innerHTML=`<b class="t12" style="color:var(--warm)">${n} ${esc(t('selected'))}</b><span class="sp"></span>
<button class="btn ghost sm" id="sCl">${esc(t('cancel'))}</button><button class="btn pri sm" id="sIm">${ic('down',13)} ${esc(t('imp'))}…</button>`;
$('#sCl',b).onclick=()=>{DS.sel.clear();paintRes();paintSel();};
$('#sIm',b).onclick=()=>importModal(Array.from(DS.sel.values()));};
const paintPg=()=>{const p=$('#dP',el);if(!DS.ran){p.innerHTML='';return;}
const tots=DS.providers.map(x=>(DS.res[x]&&DS.res[x].total)||0);
const tot=DS.tab==='all'?tots.reduce((a,b)=>a+b,0):((DS.res[DS.tab]&&DS.res[DS.tab].total)||0);
const mx=Math.max(1,Math.ceil(Math.max(1,...tots)/DS.perPage));
p.innerHTML=`<button class="btn sm" id="pP" ${DS.page<=1?'disabled':''}>${ic('cl',12)} Prev</button>
<span class="t11 dim mono">Page ${DS.page} / ~${mx} · ~${tot.toLocaleString()} records</span>
<button class="btn sm" id="pN" ${DS.page>=mx?'disabled':''}>Next ${ic('cr',12)}</button>`;
$('#pP',p).onclick=()=>{DS.page--;run();};$('#pN',p).onclick=()=>{DS.page++;run();};};
const paintSt=()=>$('#dSt',el).innerHTML=status();
function run(){const q=$('#dQ',el).value.trim();
if(!q){toast('Type a query first.','warning');return;}
if(!DS.providers.length){const f=$('#sourceFilters',el);if(f)f.open=true;toast('Enable at least one source.','warning');return;}
DS.q=q;if(DS.ctrl)DS.ctrl.abort();DS.ctrl=new AbortController();
DS.running=true;DS.ran=true;DS.res={};$('#dX',el).classList.remove('hidden');
paintSt();paintRes();paintPg();
const o={query:q,page:DS.page,perPage:DS.perPage,filters:DS.filters,sort:DS.sort,signal:DS.ctrl.signal};
const runRec=startRun('Search: '+q.slice(0,40),DS.providers.map(p=>PROVIDERS.find(x=>x.id===p).name));
Promise.all(DS.providers.map((pid,i)=>search(pid,o).then(r=>{DS.res[pid]=r;
runStep(runRec,i,r.status==='ok'?'done':'fail',r.status==='ok'?r.items.length+' items':r.error);
paintSt();paintRes();paintPg();}).catch(()=>{}))).then(()=>{
DS.running=false;const x=$('#dX',el);if(x)x.classList.add('hidden');
paintSt();paintRes();paintPg();paintSel();
V.searches.unshift({id:uid(),ts:now(),saved:false,query:q,providers:DS.providers.slice(),filters:{...DS.filters},sort:DS.sort,perPage:DS.perPage,
counts:DS.providers.map(p=>(DS.res[p]&&DS.res[p].total)||0)});
const rec=V.searches.filter(s=>!s.saved);if(rec.length>25){const keep=new Set(rec.slice(0,25).map(s=>s.id));V.searches=V.searches.filter(s=>s.saved||keep.has(s.id));}
save();renderRailL();renderInspector();});}
function importModal(recs){if(!recs.length)return;const b=document.createElement('div');
b.innerHTML=`<p class="t12 dim" style="margin-bottom:11px">${recs.length} record(s). Duplicates checked by DOI / PMID / source ID.</p>
<div class="fld"><label for="imD">Destination</label><select class="sel" id="imD">
${V.projects.map(p=>`<option value="${p.id}">${esc(p.name)}${p.sample?' (sample)':''}</option>`).join('')}
<option value="__new">＋ New project…</option><option value="">Library only</option></select></div>
<div class="fld hidden" id="imNW" style="margin-top:9px"><label for="imN">New project name</label><input class="inp" id="imN"></div>
<div class="card pad" style="margin-top:12px"><div class="lbl" style="margin-bottom:6px">Duplicate preview</div><div id="imP" class="t12"></div></div>`;
modal({title:t('imp'),body:b,actions:[{label:t('cancel')},{label:t('imp'),kind:'primary',onClick:c=>{
let d=$('#imD',b).value;
if(d==='__new'){const n=$('#imN',b).value.trim();if(!n){toast('Name the project.','warning');return;}d=mkProject({name:n,type:'review'}).id;}
const rec=startRun('Import '+recs.length+' records',['Validate & deduplicate','Write to vault','Link to project']);
runStep(rec,0,'done');
const res=addRefs(recs,d||null);runStep(rec,1,'done',res.added+' added');runStep(rec,2,'done');
c();DS.sel.clear();paintRes();paintSel();
toast('Import: '+res.added+' added · '+res.skipped+' duplicates','success',7000,
res.added?{label:t('undo'),fn:()=>{const u=delRefs(res.ids);toast('Undone','info',4000,{label:t('restore'),fn:u});rerender();}}:null);
if(d)toast('Open the project to see new sources.','info',5000,{label:t('open'),fn:()=>location.hash='#/project/'+d});
rerender();}}]});
const pv=()=>{const d=$('#imD',b).value;$('#imNW',b).classList.toggle('hidden',d!=='__new');
const lib=recs.filter(r=>inLib(r.id)).length;
$('#imP',b).innerHTML=`<b style="color:var(--teal)">${recs.length-lib}</b> new · <b style="color:var(--warm)">${lib}</b> already in library. Existing records are never overwritten.`;};
$('#imD',b).onchange=pv;pv();}
function detail(r){modal({title:'Record',size:'lg',body:`<h3 style="line-height:1.45;margin-bottom:7px">${esc(r.title)}</h3>
<p class="t12 dim">${esc((r.authors||[]).join(', ')||'Unknown authors')}</p>
<div class="grid2" style="margin:12px 0;font-size:12px">
<div><div class="lbl">Year</div>${r.year||'—'}</div><div><div class="lbl">Venue</div>${esc(r.venue||'—')}</div>
<div><div class="lbl">DOI</div>${r.doi?`<a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">${esc(r.doi)}</a>`:'—'}</div>
<div><div class="lbl">Citations</div>${r.citedBy||'—'}</div></div>
${r.abstract?`<div class="card pad"><div class="lbl" style="margin-bottom:6px">Abstract</div><p class="t12" style="line-height:1.65">${esc(r.abstract)}</p></div>`:'<p class="t12 dim">No abstract provided by this source.</p>'}
<div class="card pad" style="margin-top:11px"><div class="lbl" style="margin-bottom:6px">Citation (APA)</div>
<div class="t12" style="background:var(--raised);padding:9px;border-radius:6px">${esc(cite(r,'apa'))}</div></div>`,
actions:[{label:t('close')},{label:t('imp')+'…',kind:'primary',onClick:c=>{c();importModal([r]);}}]});}
function saved(){const sv=V.searches.filter(s=>s.saved),rc=V.searches.filter(s=>!s.saved).slice(0,10);
const b=document.createElement('div');
const sec=(ti,l)=>!l.length?'':`<div class="lbl" style="margin:9px 0 6px">${ti}</div>`+l.map(s=>`<button class="lrow" data-run="${s.id}">
${ic(s.saved?'star':'clock',14)}<span style="flex:1;min-width:0"><span class="trunc strong" style="display:block">${esc(s.query)}</span>
<span class="t11 dim mono">${fmtD(s.ts)} · ${s.providers.join(', ')}${s.counts?' · '+s.counts.reduce((a,b)=>a+b,0).toLocaleString()+' found':''}</span></span>
<span class="btn ghost ico sm" data-del="${s.id}">${ic('trash',12)}</span></button>`).join('');
b.innerHTML=sec('Saved',sv)+sec('Recent',rc)||'<p class="t12 dim" style="padding:14px">No searches yet.</p>';
const m=modal({title:'Saved searches',body:b});
$$('[data-run]',b).forEach(x=>x.onclick=e=>{if(e.target.closest('[data-del]'))return;
const s=V.searches.find(y=>y.id===x.dataset.run);if(!s)return;
DS.q=s.query;DS.providers=s.providers.slice();DS.filters={...s.filters};DS.sort=s.sort;DS.perPage=s.perPage||25;DS.page=1;
$('#dQ',el).value=s.query;sync();m.close();run();});
$$('[data-del]',b).forEach(x=>x.onclick=e=>{e.stopPropagation();V.searches=V.searches.filter(y=>y.id!==x.dataset.del);save();m.close();saved();});}
function pico(){const b=document.createElement('div');
b.innerHTML=`<p class="t12 dim" style="margin-bottom:11px">Each field becomes an OR group; groups join with AND. Edit before searching.</p>
<div class="grid2"><div class="fld"><label for="piP">Population</label><input class="inp" id="piP" placeholder="medical students OR undergraduates"></div>
<div class="fld"><label for="piI">Intervention</label><input class="inp" id="piI" placeholder="sleep deprivation OR short sleep"></div>
<div class="fld"><label for="piC">Comparator</label><input class="inp" id="piC" placeholder="normal sleep"></div>
<div class="fld"><label for="piO">Outcome</label><input class="inp" id="piO" placeholder="academic performance OR GPA"></div></div>`;
modal({title:'PICO builder',size:'lg',body:b,actions:[{label:t('cancel')},{label:'Use query',kind:'primary',onClick:c=>{
const g=['piP','piI','piC','piO'].map(i=>$('#'+i,b).value.trim()).filter(Boolean);
if(!g.length){toast('Fill at least one field.','warning');return;}
$('#dQ',el).value=g.map(x=>'('+x+')').join(' AND ');c();toast('Query built — review, then search.','success');}}]});}
function sync(){$$('[data-pv]',el).forEach(c=>c.classList.toggle('on',DS.providers.includes(c.dataset.pv)));
$('#fY1',el).value=DS.filters.y1;$('#fY2',el).value=DS.filters.y2;$('#fT',el).value=DS.filters.type;
$('#fO',el).checked=DS.filters.oa;$('#fS',el).value=DS.sort;
$('#fP',el).value=[10,25,50,100].includes(DS.perPage)?String(DS.perPage):'custom';
$('#fPC',el).classList.toggle('hidden',[10,25,50,100].includes(DS.perPage));$('#fPC',el).value=DS.perPage;
$('#dCaps',el).textContent=caps();}
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('discover'))}</h1>
<p class="sub">Four real scholarly databases · official free APIs · nothing scraped, nothing invented.</p></div>
<div class="acts"><button class="btn sm" id="dPico">${ic('filter',13)} PICO</button>
<button class="btn sm" id="dSaved">${ic('star',13)} Saved</button><button class="btn sm" id="dSave">${ic('save',13)} Save search</button></div></div>
<div class="card pad acc" style="margin-bottom:12px">
<div class="row priority" style="margin-bottom:10px"><input class="inp" id="dQ" aria-label="Search literature" style="height:38px;font-size:13.5px" placeholder="Keywords, title, DOI… e.g. sleep quality medical students" value="${esc(DS.q)}">
<button class="btn pri" id="dGo">${ic('search',14)} ${esc(t('search')||'Search')}</button><button class="btn hidden" id="dX">${esc(t('cancel'))}</button></div>
<div class="row wrap" style="margin-bottom:10px"><span class="lbl">Sources</span>
${PROVIDERS.map(p=>`<button class="chip ${DS.providers.includes(p.id)?'on':''}" data-pv="${p.id}" style="color:var(--${p.c})">
<span class="dot" style="background:var(--${p.c})"></span>${esc(p.name)}</button>`).join('')}</div>
<div class="row wrap" style="align-items:flex-end;gap:9px">
<div class="fld" style="width:78px"><label for="fY1">Year from</label><input class="inp sm" id="fY1" type="number" placeholder="Any"></div>
<div class="fld" style="width:78px"><label for="fY2">to</label><input class="inp sm" id="fY2" type="number" placeholder="Any"></div>
<div class="fld" style="width:120px"><label for="fT">Type</label><select class="sel sm" id="fT"><option value="">Any</option><option value="article">Article</option>
<option value="review">Review</option><option value="preprint">Preprint</option><option value="book">Book</option></select></div>
<div class="fld"><label>Access</label><label class="sw" style="height:26px"><input type="checkbox" id="fO"><span class="tr"></span><span class="t11">Open</span></label></div>
<div class="fld" style="width:120px"><label for="fS">Sort</label><select class="sel sm" id="fS"><option value="relevance">Relevance</option>
<option value="newest">Newest</option><option value="cited">Most cited</option></select></div>
<div class="fld" style="width:104px"><label for="fP">Per page</label><select class="sel sm" id="fP"><option>10</option><option>25</option><option>50</option><option>100</option><option value="custom">Custom</option></select></div>
<div class="fld" style="width:70px"><label for="fPC">&nbsp;</label><input class="inp sm hidden" id="fPC" type="number" min="5" max="100" value="25"></div></div>
<p class="t11 dim" id="dCaps" style="margin-top:9px"></p></div>
<div class="row wrap" id="dSt" style="gap:6px"></div><div id="dT"></div><div id="dR"></div>
<div class="bulk hidden" id="dS" style="position:sticky;bottom:10px;z-index:5;margin-top:12px"></div>
<div class="row" id="dP" style="justify-content:center;margin:16px 0;gap:11px"></div>
${!DS.ran?`<div class="empty">${EMPTY}<h3>Point the telescope</h3><p>Search four real databases at once.</p>
<div class="row wrap" style="justify-content:center">${['sleep quality medical students','PRISMA 2020 reporting guideline','telemedicine rural Indonesia','microplastics drinking water'].map(x=>`<button class="chip" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`:''}</div>`;
sync();if(DS.ran){paintSt();paintRes();paintPg();paintSel();}
el.addEventListener('click',e=>{
const pv=e.target.closest('[data-pv]');if(pv){const id=pv.dataset.pv;
DS.providers=DS.providers.includes(id)?DS.providers.filter(x=>x!==id):DS.providers.concat([id]);
pv.classList.toggle('on');$('#dCaps',el).textContent=caps();return;}
const tb=e.target.closest('[data-tab]');if(tb){DS.tab=tb.dataset.tab;paintRes();paintPg();paintSel();return;}
const ex=e.target.closest('[data-ex]');if(ex){const input=$('#dQ',el);input.value=ex.dataset.ex;DS.tab='all';DS.page=1;input.focus();glowAt(input);run();return;}
const dt=e.target.closest('[data-dt]');if(dt){const r=items().find(x=>x.id===dt.dataset.dt)||DS.sel.get(dt.dataset.dt);if(r)detail(r);return;}
const im=e.target.closest('[data-im]');if(im){const r=items().find(x=>x.id===im.dataset.im);if(r)importModal([r]);return;}
const rt=e.target.closest('[data-rt]');if(rt){const pid=rt.dataset.rt;DS.res[pid]=null;paintSt();
search(pid,{query:DS.q,page:DS.page,perPage:DS.perPage,filters:DS.filters,sort:DS.sort}).then(r=>{DS.res[pid]=r;paintSt();paintRes();paintPg();});return;}
const rq=e.target.closest('[data-req]');if(rq){const r=DS.res[rq.dataset.req];
modal({title:'Exact request',size:'lg',body:`<p class="t12 dim" style="margin-bottom:8px">This exact URL was sent. Save it in your methods section with the date.</p>
<div class="t11 mono" style="background:var(--raised);padding:10px;border-radius:6px;word-break:break-all">${esc(r.url)}</div>`,
actions:[{label:'Copy',kind:'primary',onClick:c=>{copy(r.url).then(()=>toast('Copied','success'));c();}},{label:t('close')}]});return;}
if(e.target.closest('#selInv')){items().forEach(r=>DS.sel.has(r.id)?DS.sel.delete(r.id):DS.sel.set(r.id,r));paintRes();paintSel();}});
el.addEventListener('change',e=>{
const c=e.target.closest('[data-ck]');if(c){const id=c.dataset.ck,r=items().find(x=>x.id===id);
if(c.checked&&r)DS.sel.set(id,r);else DS.sel.delete(id);paintSel();return;}
if(e.target.id==='selPg'){items().forEach(r=>e.target.checked?DS.sel.set(r.id,r):DS.sel.delete(r.id));paintRes();paintSel();return;}
if(e.target.id==='fO'){DS.filters.oa=e.target.checked;$('#dCaps',el).textContent=caps();if(DS.ran){DS.page=1;run();}return;}
if(e.target.id==='fT'){DS.filters.type=e.target.value;$('#dCaps',el).textContent=caps();if(DS.ran){DS.page=1;run();}return;}
if(e.target.id==='fS'){DS.sort=e.target.value;$('#dCaps',el).textContent=caps();if(DS.ran){DS.page=1;run();}return;}
if(e.target.id==='fP'){if(e.target.value==='custom'){$('#fPC',el).classList.remove('hidden');return;}
DS.perPage=+e.target.value;$('#fPC',el).classList.add('hidden');if(DS.ran){DS.page=1;run();}return;}
if(e.target.id==='fPC'){DS.perPage=clamp(+e.target.value||25,5,100);if(DS.ran){DS.page=1;run();}}});
const yc=deb(()=>{DS.filters.y1=$('#fY1',el).value;DS.filters.y2=$('#fY2',el).value;
$('#dCaps',el).textContent=caps();if(DS.ran){DS.page=1;run();}},700);
el.addEventListener('input',e=>{if(e.target.id==='fY1'||e.target.id==='fY2')yc();});
el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='dQ'){DS.page=1;run();}});
$('#dGo',el).onclick=()=>{DS.page=1;run();};$('#dX',el).onclick=()=>DS.ctrl&&DS.ctrl.abort();
$('#dSaved',el).onclick=saved;$('#dPico',el).onclick=pico;
$('#dSave',el).onclick=()=>{const l=V.searches[0];if(!l||l.query!==DS.q){toast('Run a search first.','warning');return;}
l.saved=true;save();toast('Search saved — reproducible for your methods section.','success');renderRailL();};
if(params&&params.get&&params.get('q')){$('#dQ',el).value=params.get('q');DS.page=1;DS.tab='all';run();}
this._change=()=>{if(DS.ran){paintRes();paintSel();}};
},destroy(){if(DS.ctrl)DS.ctrl.abort();this._change=null;}};
/* ── LIBRARY ── */
const LS={q:'',project:'',status:'',pdf:false,fav:false,sort:'added',sel:new Set(),tag:''};
PAGES.library={title:'library',render(el,params){
let vl=null;
if(params&&params.get){if(params.get('project'))LS.project=params.get('project');if(params.get('pdf'))LS.pdf=true;}
const filtered=()=>{let l=LS.q.trim().length>2?searchRefs(LS.q,4000):V.refs.slice();
if(LS.project)l=l.filter(r=>!!link(LS.project,r.id));
if(LS.status&&LS.project)l=l.filter(r=>{const x=link(LS.project,r.id);return x&&x.status===LS.status;});
if(LS.pdf)l=l.filter(r=>r.pdf);if(LS.fav)l=l.filter(r=>r.fav);
if(LS.tag)l=l.filter(r=>(r.tags||[]).includes(LS.tag));
if(LS.q&&LS.q.trim().length<=2){const q=LS.q.toLowerCase();l=l.filter(r=>(r.title||'').toLowerCase().includes(q));}
const cmp={added:(a,b)=>b.addedAt-a.addedAt,title:(a,b)=>(a.title||'').localeCompare(b.title||''),
year:(a,b)=>(b.year||0)-(a.year||0),cited:(a,b)=>(b.citedBy||0)-(a.citedBy||0)};
if(!(LS.q&&LS.q.trim().length>2))l.sort(cmp[LS.sort]||cmp.added);return l;};
const paint=()=>{const l=filtered();$('#lbC',el).textContent=l.length.toLocaleString()+' of '+V.refs.length.toLocaleString()+' references';
const host=$('#lbR',el);if(vl){vl.destroy();vl=null;}
if(!V.refs.length){host.className='';host.style.height='';
host.innerHTML=`<div class="empty">${EMPTY}<h3>The library is empty</h3><p>Import from Discover, add a DOI/PMID, or drop a .bib/.ris/.nbib file anywhere.</p>
<a class="btn pri" href="#/discover">${ic('search',14)} ${esc(t('findLit'))}</a></div>`;}
else if(!l.length){host.className='';host.style.height='';host.innerHTML=`<div class="empty"><h3>Nothing matches</h3><p>Clear filters to see all ${V.refs.length}.</p></div>`;}
else{host.style.height=Math.min(540,Math.max(200,l.length*58+2))+'px';
vl=vlist(host,l,58,(row,r)=>{const x=LS.project?link(LS.project,r.id):null;
row.className='vrow'+(LS.sel.has(r.id)?' on':'');
row.innerHTML=`<label class="chk" data-stop><input type="checkbox" data-ck="${esc(r.id)}" ${LS.sel.has(r.id)?'checked':''}><span class="bx">${ic('check',10)}</span></label>
<div style="min-width:0"><div class="strong t12 clamp2" style="font-weight:600">${esc(r.title)}
${r.fav?'<span class="badge" style="color:var(--warm)">★</span>':''}${r.pdf?'<span class="badge" style="color:var(--danger)">PDF</span>':''}
${r.oa?'<span class="badge" style="color:var(--teal)">OA</span>':''}${r.sample?`<span class="badge" style="color:var(--warm)">${esc(t('sample'))}</span>`:''}
${r.curated?'<span class="badge">edited</span>':''}${x?`<span class="badge">${x.status}</span>`:''}</div>
<div class="t11 dim trunc">${esc((r.authors||[]).slice(0,2).join(', '))}${(r.authors||[]).length>2?' et al.':''}${r.venue?' · '+esc(r.venue):''}${(r.tags||[]).length?' · '+r.tags.map(y=>'#'+esc(y)).join(' '):''}</div></div>
<div class="t11 dim mono hm">${r.year||'—'}</div><div class="t11 dim mono hm">${r.citedBy?r.citedBy.toLocaleString():'—'}</div>
<div class="hm" style="color:var(--muted)">${ic('cr',13)}</div>`;});}
const b=$('#lbB',el);b.classList.toggle('hidden',!LS.sel.size);
if(LS.sel.size){const ids=Array.from(LS.sel);
b.innerHTML=`<b class="t12" style="color:var(--warm)">${LS.sel.size} ${esc(t('selected'))}</b><span class="sp"></span>
<button class="btn sm" id="bP">${ic('folder',12)} Project</button><button class="btn sm" id="bT">${ic('tag',12)} Tag</button>
<button class="btn sm" id="bF">${ic('star',12)} Favourite</button><button class="btn sm" id="bE">${ic('down',12)} ${esc(t('exp'))}</button>
<button class="btn dgr sm" id="bD">${ic('trash',12)} ${esc(t('del'))}</button><button class="btn ghost sm" id="bC">${esc(t('cancel'))}</button>`;
$('#bC',b).onclick=()=>{LS.sel.clear();paint();};
$('#bE',b).onclick=()=>expMenu(V.refs.filter(r=>LS.sel.has(r.id)));
$('#bF',b).onclick=()=>{ids.forEach(i=>{const r=ref(i);if(r)r.fav=!r.fav;});save();paint();};
$('#bD',b).onclick=()=>confirmD('Delete '+ids.length+' references, notes and links?',{danger:true,label:t('del')}).then(o=>{
if(!o)return;const u=delRefs(ids);LS.sel.clear();paint();toast('Deleted','success',5000,{label:t('undo'),fn:()=>{u();paint();}});});
$('#bT',b).onclick=()=>modal({title:'Add tag',size:'sm',body:`<div class="fld"><label for="tgI">Tag for ${ids.length}</label><input class="inp" id="tgI"></div>`,
actions:[{label:t('cancel')},{label:'Apply',kind:'primary',onClick:c=>{const v=$('#tgI').value.trim().replace(/^#/,'');if(!v)return;
ids.forEach(i=>{const r=ref(i);if(r){r.tags=r.tags||[];if(!r.tags.includes(v))r.tags.push(v);}});idxDirty=true;save();c();paint();}}]});
$('#bP',b).onclick=()=>{if(!V.projects.length){toast('Create a project first.','warning');return;}
modal({title:'Add to project',size:'sm',body:`<div class="fld"><label for="bpD">Destination</label><select class="sel" id="bpD">
${V.projects.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>`,
actions:[{label:t('cancel')},{label:t('add'),kind:'primary',onClick:c=>{const pid=$('#bpD').value;let n=0;
ids.forEach(i=>{if(!link(pid,i)){V.links.push({id:pid+':'+i,projectId:pid,refId:i,status:'unscreened',reason:'',history:[],votes:{},addedAt:now(),decidedAt:null});n++;}});
save();c();paint();toast(n+' linked','success');}}]});};}
paintViews();};
const expMenu=rs=>{if(!rs.length){toast('Nothing to export.','warning');return;}
const m=modal({title:t('exp')+' '+rs.length,size:'sm',body:`<div class="menu">
<button data-f="bib">${ic('file',15)} BibTeX (.bib)</button><button data-f="ris">${ic('file',15)} RIS (.ris)</button>
<button data-f="csl">${ic('file',15)} CSL JSON</button><button data-f="csv">${ic('file',15)} CSV (.csv)</button>
<button data-f="doc">${ic('file',15)} Bibliography (.doc)</button><button data-f="json">${ic('file',15)} Full JSON</button></div>`});
setTimeout(()=>$$('[data-f]').forEach(b=>b.onclick=()=>{expRefs(rs,b.dataset.f);m.close();}),50);};
const impModal=()=>{const b=document.createElement('div');
b.innerHTML=`<div class="card pad"><div class="lbl" style="margin-bottom:7px">From a file</div>
<p class="t11 dim" style="margin-bottom:8px">PubMed NBIB, BibTeX, RIS or StrigideX JSON. Max 5 MB. You can also drop files anywhere.</p>
<input type="file" id="imF" accept=".bib,.ris,.nbib,.json,.txt" class="inp" style="height:auto;padding:7px"></div>
<div class="card pad" style="margin-top:11px"><div class="lbl" style="margin-bottom:7px">DOI / PMID</div>
<div class="row"><input class="inp" id="imI" placeholder="10.1136/bmj.n71 or 33785895"><button class="btn pri" id="imL">Look up</button></div>
<div id="imR" style="margin-top:9px"></div></div>`;
const m=modal({title:t('imp'),body:b});
setTimeout(()=>{$('#imF').onchange=e=>{const f=e.target.files[0];if(f)importFile(f).then(()=>{m.close();paint();});};
$('#imL').onclick=()=>{const box=$('#imR');box.innerHTML='<div class="skel" style="height:48px"></div>';
lookup($('#imI').value).then(r=>{box.innerHTML=`<div class="card pad"><b class="t12 strong">${esc(r.title)}</b>
<p class="t11 dim" style="margin:4px 0 9px">${esc((r.authors||[]).slice(0,3).join(', '))} · ${r.year||'n.d.'}</p>
<button class="btn pri sm" id="imA">${ic('plus',12)} Add</button></div>`;
$('#imA').onclick=()=>{const res=addRefs([r]);toast(res.added?'Added':'Already in library',res.added?'success':'info');m.close();paint();};})
.catch(e=>box.innerHTML='<p class="t12" style="color:var(--danger)">'+esc(e.message)+'</p>');};},50);};
const paintViews=()=>{const box=$('#lbV',el);
const tags=Array.from(new Set(V.refs.flatMap(r=>r.tags||[]))).slice(0,10);
box.innerHTML=V.views.map((v,i)=>`<span class="chip"><button data-v="${i}" style="font:inherit;color:inherit">${ic('eye',11)} ${esc(v.name)}</button>
<span class="x" data-vd="${i}">${ic('x',10)}</span></span>`).join('')+
tags.map(x=>`<button class="chip ${LS.tag===x?'on':''}" data-tf="${esc(x)}">#${esc(x)}</button>`).join('')+
`<button class="chip" id="vS">${ic('plus',11)} Save view</button>`;
$$('[data-v]',box).forEach(b=>b.onclick=()=>{Object.assign(LS,V.views[+b.dataset.v].f);LS.sel=new Set();sync();paint();});
$$('[data-vd]',box).forEach(b=>b.onclick=()=>{V.views.splice(+b.dataset.vd,1);save();paintViews();});
$$('[data-tf]',box).forEach(b=>b.onclick=()=>{LS.tag=LS.tag===b.dataset.tf?'':b.dataset.tf;paint();});
$('#vS',box).onclick=()=>modal({title:'Save view',size:'sm',body:'<div class="fld"><label for="vN">Name</label><input class="inp" id="vN"></div>',
actions:[{label:t('cancel')},{label:t('save'),kind:'primary',onClick:c=>{const n=$('#vN').value.trim();if(!n)return;
V.views.push({name:n,f:{q:LS.q,project:LS.project,status:LS.status,pdf:LS.pdf,fav:LS.fav,sort:LS.sort,tag:LS.tag}});
save();c();paintViews();toast('View saved','success');}}]});};
const sync=()=>{$('#lbQ',el).value=LS.q;$('#lbP',el).value=LS.project;$('#lbS',el).value=LS.status;
$('#lbS',el).disabled=!LS.project;$('#lbF',el).classList.toggle('on',LS.pdf);$('#lbV2',el).classList.toggle('on',LS.fav);$('#lbO',el).value=LS.sort;};
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('library'))}</h1><p class="sub" id="lbC"></p></div>
<div class="acts"><button class="btn sm" id="lbI">${ic('upload',13)} ${esc(t('imp'))}</button>
<button class="btn sm" id="lbE">${ic('down',13)} ${esc(t('exp'))} all</button>
<a class="btn pri sm" href="#/discover">${ic('search',13)} ${esc(t('findLit'))}</a></div></div>
<div class="row priority wrap" style="margin-bottom:10px"><input class="inp" id="lbQ" aria-label="Search library" placeholder="Search indexed library…" style="max-width:280px">
<select class="sel" id="lbP" style="width:auto"><option value="">All projects</option>${V.projects.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
<select class="sel" id="lbS" style="width:auto"><option value="">Any status</option><option value="unscreened">Unscreened</option>
<option value="include">Included</option><option value="maybe">Maybe</option><option value="exclude">Excluded</option></select>
<button class="chip" id="lbF">${ic('file',11)} Has PDF</button><button class="chip" id="lbV2">${ic('star',11)} Favourites</button>
<select class="sel" id="lbO" style="width:auto"><option value="added">Newest</option><option value="title">Title A–Z</option>
<option value="year">Year</option><option value="cited">Most cited</option></select></div>
<div class="row wrap" id="lbV" style="margin-bottom:10px;gap:5px"></div>
<div class="bulk hidden" id="lbB"></div>
<div class="vhead"><label class="chk"><input type="checkbox" id="lbA"><span class="bx">${ic('check',10)}</span></label>
<div class="lbl">Reference</div><div class="lbl hm">Year</div><div class="lbl hm">Cited</div><div class="hm"></div></div>
<div id="lbR"></div></div>`;
sync();paint();
const qc=deb(()=>{LS.q=$('#lbQ',el).value;paint();},220);
el.addEventListener('input',e=>{if(e.target.id==='lbQ')qc();});
el.addEventListener('change',e=>{
if(e.target.id==='lbP'){LS.project=e.target.value;$('#lbS',el).disabled=!LS.project;if(!LS.project)LS.status='';paint();}
if(e.target.id==='lbS'){LS.status=e.target.value;paint();}
if(e.target.id==='lbO'){LS.sort=e.target.value;paint();}
const c=e.target.closest('[data-ck]');if(c){c.checked?LS.sel.add(c.dataset.ck):LS.sel.delete(c.dataset.ck);
const row=c.closest('.vrow');if(row)row.classList.toggle('on',c.checked);paint();}
if(e.target.id==='lbA'){const l=filtered();l.forEach(r=>e.target.checked?LS.sel.add(r.id):LS.sel.delete(r.id));paint();}});
el.addEventListener('click',e=>{if(e.target.closest('[data-stop]'))return;
if(e.target.closest('#lbF')){LS.pdf=!LS.pdf;$('#lbF',el).classList.toggle('on',LS.pdf);paint();return;}
if(e.target.closest('#lbV2')){LS.fav=!LS.fav;$('#lbV2',el).classList.toggle('on',LS.fav);paint();return;}
const row=e.target.closest('.vrow');if(row&&row.dataset.id)refDrawer(row.dataset.id);});
$('#lbI',el).onclick=impModal;$('#lbE',el).onclick=()=>expMenu(filtered());
if(params&&params.get&&params.get('ref'))refDrawer(params.get('ref'));
this._change=deb(paint,220);this._drop=f=>importFile(f).then(()=>paint());
},destroy(){this._change=null;this._drop=null;}};
/* ── SCREENING ── */
const SS={filter:'unscreened',q:'',focus:null,view:'focus',reason:null,pid:null,rankSort:false};
function counts(pid){const l=linksOf(pid);return{total:l.length,un:l.filter(x=>x.status==='unscreened').length,
inc:l.filter(x=>x.status==='include').length,may:l.filter(x=>x.status==='maybe').length,exc:l.filter(x=>x.status==='exclude').length,
conf:l.filter(x=>x.conflict).length};}
function prisma(p){const c=counts(p.id),id=Math.max((p.stats&&p.stats.identified)||0,c.total),du=(p.stats&&p.stats.dupes)||0;
const sc=c.inc+c.may+c.exc,rs={};linksOf(p.id).filter(l=>l.status==='exclude').forEach(l=>{const k=l.reason||'No reason';rs[k]=(rs[k]||0)+1;});
const box=(x,y,w,h,ti,n,su)=>`<g><rect class="pbox" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>
<text class="ptx" x="${x+12}" y="${y+20}">${esc(ti)}</text><text class="pnm" x="${x+12}" y="${y+40}">n = ${n}</text>
${su?`<text class="psb" x="${x+12}" y="${y+56}">${esc(su)}</text>`:''}</g>`;
const pa=(d,de)=>`<path class="draw" pathLength="1" d="${d}" style="animation-delay:${de}s"/>`;
return `<svg class="prisma" viewBox="0 0 700 440" role="img" aria-label="PRISMA-style flow from real counts">
${box(30,16,270,66,'Records identified',id,'imports across searches')}${box(400,16,260,66,'Duplicates removed',du,'DOI / PMID match')}
${box(30,130,270,66,'Title & abstract screened',sc,c.un+' pending')}${box(400,130,260,84,'Excluded',c.exc,Object.keys(rs).slice(0,2).map(k=>k+': '+rs[k]).join(' · ')||'none yet')}
${box(30,250,270,66,'Maybe / conflicts',c.may,c.conf+' awaiting adjudication')}${box(30,360,270,66,'Included so far',c.inc,'full text in Library')}
${pa('M300 49 L400 49',.1)}${pa('M165 82 L165 130',.25)}${pa('M300 163 L400 163',.4)}${pa('M165 196 L165 250',.55)}${pa('M165 316 L165 360',.7)}</svg>
<div class="card pad" style="margin-top:12px"><div class="lbl" style="margin-bottom:7px">Exclusion reasons</div>
${Object.keys(rs).map(k=>`<div class="mini-bar"><span class="l" style="width:auto;flex:1">${esc(k)}</span><b class="mono">${rs[k]}</b></div>`).join('')||'<p class="t11 dim">None yet.</p>'}</div>
<p class="t11 dim" style="margin-top:9px">Counts are real. A complete PRISMA 2020 diagram also needs full-text retrieval and exclusion stages.</p>`;}
PAGES.screening={title:'screening',render(el,params){
const pid=params.id,self=this;
if(!pid){el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('screening'))}</h1>
<p class="sub">Include / maybe / exclude with reasons, keywords, two local reviewers and a real PRISMA flow.</p></div></div>
${V.projects.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px" data-stag>
${V.projects.map(p=>{const c=counts(p.id),pct=c.total?Math.round((c.total-c.un)/c.total*100):0;
return `<button class="card pad hov" data-pick="${p.id}" style="text-align:left;border-left:2px solid var(--${(TYPES[p.type]||TYPES.other).c})">
<h3>${esc(p.name)}</h3><div class="row wrap t11 dim mono" style="margin:8px 0"><span>${c.total} records</span><span>${c.un} pending</span>
${c.conf?`<span style="color:var(--warm)">${c.conf} conflicts</span>`:''}</div>
<div class="pbar"><span style="width:${pct}%"></span></div><div class="t11 dim" style="margin-top:6px">${pct}% screened</div></button>`;}).join('')}</div>`
:`<div class="empty">${EMPTY}<h3>${esc(t('noData'))}</h3><a class="btn pri" href="#/projects">${esc(t('newProject'))}</a></div>`}</div>`;
$$('[data-pick]',el).forEach(b=>b.onclick=()=>location.hash='#/screening/'+b.dataset.pick);return;}
const p=proj(pid);
if(!p){el.innerHTML=`<div class="empty"><h3>Project not found</h3><a class="btn" href="#/screening">${esc(t('back'))}</a></div>`;return;}
if(SS.pid!==pid){SS.filter='unscreened';SS.q=''}
let last=null,locked=false;const reviewFoldUndo=root=>root.querySelector('#undoRecord')?.click();
const resetScroll=()=>$('#center').scrollTo({top:0,behavior:'instant'});
const undoLast=()=>{
 if(!last||last.by!==reviewer()||locked)return;
 const l=last.link;
 if(l.history.at(-1)!==last.entry)return;
 l.history.pop();Object.assign(l,last.saved);
if(last.model)V.model=last.model;
 SS.focus=l.id;SS.reason=null;last=null;save();paint();resetScroll();toast(dual('Decision undone','Keputusan dibatalkan'),'info')
};
SS.pid=pid;SS.focus=null;SS.view=params.params.get('view')==='conflicts'?'conflicts':'focus';SS.reason=null;
let records,cache;
const score=id=>{if(!cache.has(id))cache.set(id,rankScore(records.get(id)));return cache.get(id)};
const queue=()=>{records=new Map(V.refs.map(r=>[r.id,r]));cache=new Map();let l=linksOf(pid);
if(SS.filter==='conflicts')l=l.filter(x=>x.conflict);else if(SS.filter!=='all')l=l.filter(x=>x.status===SS.filter);
if(SS.q){const q=SS.q.toLowerCase();l=l.filter(x=>{const r=records.get(x.refId);return r&&(r.title||'').toLowerCase().includes(q);});}
l=l.sort((a,b)=>a.addedAt-b.addedAt);
if(SS.rankSort&&V.settings.rank){l=l.slice().sort((a,b)=>(score(b.refId)||0)-(score(a.refId)||0));}
return l;};
const paint=()=>{if(!el.isConnected)return;
const pr=proj(pid);if(!pr)return;const c=counts(pid),pct=c.total?(c.total-c.un)/c.total*100:0;
const R=22,C=2*Math.PI*R;
$('#scH',el).innerHTML=`<div class="row wrap" style="margin-bottom:10px">
<a class="btn ghost ico" href="#/project/${pid}" aria-label="${esc(t('back'))}">${ic('cl',16)}</a>
<div style="flex:1;min-width:180px"><h2>${esc(pr.name)}</h2><div class="t11 dim">${esc(t('screening'))} · ${esc((V.reviewers.find(r=>r.id===reviewer())||{}).name||'Reviewer 1')}</div></div>
<svg width="54" height="54" viewBox="0 0 60 60" style="transform:rotate(-90deg)" aria-label="${Math.round(pct)}% screened">
<circle cx="30" cy="30" r="${R}" fill="none" stroke="var(--raised2)" stroke-width="5"/>
<circle cx="30" cy="30" r="${R}" fill="none" stroke="var(--teal)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct/100)}" style="transition:stroke-dashoffset .6s var(--ease)"/>
<text x="30" y="34" text-anchor="middle" transform="rotate(90 30 30)" style="font:600 12px var(--mono);fill:var(--strong)">${Math.round(pct)}%</text></svg>
<div class="col" style="gap:4px"><span class="chip" style="color:var(--teal)">${c.inc} ${esc(t('included'))}</span>
<span class="chip" style="color:var(--warm)">${c.may} ${esc(t('maybe'))}</span></div>
<div class="col" style="gap:4px"><span class="chip" style="color:var(--danger)">${c.exc} ${esc(t('excluded'))}</span>
<span class="chip">${c.un} ${esc(t('pending'))}</span></div></div>
<div class="row wrap" style="margin-bottom:12px">
<div class="seg">${V.reviewers.map(r=>`<button data-rv="${r.id}" class="${reviewer()===r.id?'on':''}">${esc(r.name)}</button>`).join('')}</div>
<label class="sw"><input type="checkbox" id="scBl" ${V.settings.blind?'checked':''}><span class="tr"></span><span class="t11">Blind</span></label>
<label class="sw"><input type="checkbox" id="scAu" ${V.settings.auto?'checked':''}><span class="tr"></span><span class="t11">Auto-advance</span></label>
<label class="sw"><input type="checkbox" id="scRk" ${SS.rankSort?'checked':''}><span class="tr"></span><span class="t11">${esc(t('rank'))}</span></label>
<span class="sp"></span><button class="btn sm" id="scCf">${ic('users',12)} ${esc(t('conflicts'))} ${c.conf?'('+c.conf+')':''}</button>
<button class="btn sm" id="scKa">${ic('chart',12)} ${esc(t('agreement'))}</button>
<a class="btn sm" href="#/project/${pid}?tab=extract">${ic('table',12)} ${esc(t('extraction'))}</a></div>`;
const controls=$('#scBl',el).closest('.row');
const reviewFold=foldItems(dual('Review options','Opsi tinjauan'),[...controls.children].filter(x=>x.matches('.seg,.sw')),null,false,true);
const conflicts=$('#scCf',el);
if(!c.conf)reviewFold.lastElementChild.append(conflicts);
else conflicts.classList.add('urgent');
reviewFold.lastElementChild.append($('#scKa',el),controls.querySelector('a'));
const jump=document.createElement('button');jump.id='queueJump';jump.className='btn sm';
jump.textContent=dual('Queue','Antrean')+' · '+c.un;
jump.onclick=()=>{$('#scQi',el).focus({preventScroll:true});$('#scQ',el).scrollIntoView({block:'start'})};
controls.prepend(jump);
if(last?.by===reviewer()&&SS.view==='focus'){
 const u=document.createElement('button');u.id='dU';u.className='btn sm';
 u.textContent=t('undo');u.title=ref(last.link.refId)?.title||'';u.onclick=undoLast;controls.prepend(u)
}
const q=queue();jump.textContent=dual('Queue','Antrean')+' · '+q.length;if(!SS.focus||!q.some(x=>x.id===SS.focus))SS.focus=q.length?q[0].id:null;
const labels={unscreened:t('pending'),all:'All',include:t('included'),maybe:t('maybe'),exclude:t('excluded')};
const offset=60*Math.floor(Math.max(0,q.findIndex(x=>x.id===SS.focus))/60);
$('#scQ',el).innerHTML=`<div class="seg" style="width:100%">${['unscreened','all','include','maybe','exclude'].map(f=>
`<button data-fl="${f}" class="${SS.filter===f?'on':''}" style="flex:1;padding:0 6px">${esc(labels[f])}</button>`).join('')}</div>
<input class="inp sm" id="scQi" aria-label="Filter queue" placeholder="Filter queue…" value="${esc(SS.q)}" style="margin:8px 0">
<div class="queue">${q.slice(offset,offset+60).map(l=>{const r=records.get(l.refId),mine=(l.votes||{})[reviewer()];
const sc=V.settings.rank?rankScore(r):null;
return `<button class="qi ${l.id===SS.focus?'on':''}" data-fc="${esc(l.id)}"><span class="t">${esc(r?r.title:'Missing')}</span>
<span class="m"><span class="dot" style="background:var(--${l.status==='include'?'teal':l.status==='exclude'?'danger':l.status==='maybe'?'warm':'muted'})"></span>
${l.status}${l.conflict?' ⚑':''}${mine?' · you: '+mine.status:''}${sc!=null?' · '+Math.round(sc*100):''}</span></button>`;}).join('')||'<p class="t11 dim" style="padding:10px">Queue empty.</p>'}</div>`;
if(q.length>60){
 const pager=document.createElement('div');pager.className='row';
 pager.innerHTML=`<button class="btn sm" aria-label="Previous queue page" ${offset?'':'disabled'}>←</button><span class="t12">${offset+1}–${Math.min(offset+60,q.length)} of ${q.length}</span><button class="btn sm" aria-label="Next queue page" ${offset+60<q.length?'':'disabled'}>→</button>`;
 $('#scQi',el).after(pager);
 $$('button',pager).forEach((b,i)=>b.onclick=()=>{SS.focus=q[offset+(i?60:-60)].id;SS.reason=null;SS.view='focus';paint();$('#scQi',el).focus({preventScroll:true})});
}
const F=$('#scF',el);
if(SS.view==='prisma'){F.innerHTML=`<div class="card pad"><div class="row" style="margin-bottom:11px"><h3 style="flex:1">PRISMA flow</h3>
<button class="btn sm" id="scCs">${ic('down',12)} CSV</button><button class="btn sm" id="scSv">${ic('down',12)} SVG</button>
<button class="btn ghost sm" id="scBk">${esc(t('back'))}</button></div>
<div style="overflow:auto">${prisma(pr)}</div></div>`;
$('#scBk',el).onclick=()=>{SS.view='focus';paint();};
$('#scCs',el).onclick=()=>{const rows=[['ref','title','doi','consensus','reason','r1','r2','conflict']];
linksOf(pid).forEach(l=>{const r=ref(l.refId);rows.push([l.refId,r?r.title:'',r&&r.doi||'',l.status,l.reason||'',
(l.votes&&l.votes.r1&&l.votes.r1.status)||'',(l.votes&&l.votes.r2&&l.votes.r2.status)||'',l.conflict?'yes':'no']);});
dl('screening.csv',csvR(rows),'text/csv');toast('Exported','success');};
$('#scSv',el).onclick=()=>{dl('prisma.svg',prisma(pr).split('</svg>')[0]+'</svg>','image/svg+xml');toast('SVG exported','success');};}
else if(SS.view==='conflicts'){const cf=linksOf(pid).filter(l=>l.conflict);
F.innerHTML=`<div class="card pad"><div class="row" style="margin-bottom:11px"><h3 style="flex:1">${esc(t('conflicts'))}</h3>
<button class="btn ghost sm" id="scBk">${esc(t('back'))}</button></div>
${cf.length?cf.map(l=>{const r=ref(l.refId);
return `<div class="card pad" style="margin-bottom:8px;border-left:2px solid var(--warm)">
<b class="t12 strong">${esc(r?r.title:'')}</b><div class="row wrap" style="margin-top:7px">
${V.reviewers.map(rv=>{const v=(l.votes||{})[rv.id];
return `<span class="chip">${esc(rv.name)}: ${v?v.status:'—'}${v&&v.reason?' · '+esc(v.reason):''}</span>`;}).join('')}</div>
<div class="row" style="margin-top:9px">${['include','maybe','exclude'].map(s=>
`<button class="btn sm ${s==='include'?'pri':s==='maybe'?'gold':'dgr'}" data-rs="${l.id}|${s}">${esc(t(s))}</button>`).join('')}</div></div>`;}).join('')
:'<p class="t12 dim">No conflicts. Two reviewers must vote differently.</p>'}</div>`;
$('#scBk',el).onclick=()=>{SS.view='focus';paint();};
$$('[data-rs]',F).forEach(b=>b.onclick=()=>{const p2=b.dataset.rs.split('|'),l=V.links.find(x=>x.id===p2[0]);
if(l){l.status=p2[1];l.conflict=false;l.reason='Adjudicated';l.history.push({r:reviewer(),s:'consensus:'+p2[1],ts:now()});save();paint();toast('Resolved','success');}});}
else if(SS.view==='kappa'){const k=kappa(pid);
const it=k.k==null?'Not enough dual-coded records':k.k<0?'Poor':k.k<.2?'Slight':k.k<.4?'Fair':k.k<.6?'Moderate':k.k<.8?'Substantial':'Almost perfect';
F.innerHTML=`<div class="card pad"><div class="row" style="margin-bottom:11px"><h3 style="flex:1">${esc(t('agreement'))}</h3>
<button class="btn ghost sm" id="scBk">${esc(t('back'))}</button></div>
${k.k==null?`<p class="t12 dim">${esc(it)}. ${k.n} dual-coded record(s).</p>`:
`<div class="grid3">
<div class="tile"><div class="v">${num(k.k,3)}</div><div class="k">Cohen’s κ</div></div>
<div class="tile"><div class="v">${num(k.po*100,1)}%</div><div class="k">Observed</div></div>
<div class="tile"><div class="v">${num(k.pe*100,1)}%</div><div class="k">Chance</div></div>
<div class="tile"><div class="v">${k.n}</div><div class="k">Dual-coded</div></div></div>
<p class="t12" style="margin-top:11px">Landis & Koch: <b class="strong">${it}</b>. κ does not replace discussing disagreements.</p>`}
<p class="t11 dim" style="margin-top:9px">Reviewers are local identities on this device. Server-enforced blinding arrives with accounts.</p></div>`;
$('#scBk',el).onclick=()=>{SS.view='focus';paint();};}
else{const l=V.links.find(x=>x.id===SS.focus),r=l?ref(l.refId):null;
if(!l||!r){F.innerHTML=`<div class="card"><div class="empty">${EMPTY}<h3>${c.total?'Nothing left in this filter':'No sources to screen'}</h3>
${c.total?'':`<a class="btn pri" href="#/discover">${ic('search',14)} ${esc(t('findLit'))}</a>`}</div></div>`;SS._mv=SS._dc=SS._l=null;}
else{const mine=(l.votes||{})[reviewer()];
const others=V.reviewers.filter(x=>x.id!==reviewer()).map(x=>({rv:x,v:(l.votes||{})[x.id]})).filter(x=>x.v);
const show=!V.settings.blind||!!mine;const sc=V.settings.rank?rankScore(r):null;
F.innerHTML=`<div class="card focus" id="fCard"><div class="verdict" role="group" aria-label="Decision">
<button class="btn pri" id="dI">${ic('check',14)} ${esc(t('include'))} <kbd>I</kbd></button>
<button class="btn gold" id="dM">${ic('help',14)} ${esc(t('maybe'))} <kbd>M</kbd></button>
<button class="btn dgr" id="dE">${ic('x',14)} ${esc(t('exclude'))} <kbd>E</kbd></button>
</div>
${SS.reason===l.id?`<div class="card pad" style="margin-top:11px"><div class="lbl" style="margin-bottom:7px">${esc(t('reason'))}</div>
<div class="row wrap">${REASONS.map(x=>`<button class="chip" data-rs2="${esc(x)}">${esc(x)}</button>`).join('')}</div>
<div class="row" style="margin-top:8px"><input class="inp sm" id="rsC" placeholder="Custom reason…" style="flex:1">
<button class="btn ghost sm" id="rsX">${esc(t('cancel'))}</button></div></div>`:''}
<div class="recordTools">
<span class="badge">${l.status}${l.conflict?' · conflict':''}${l.reason?' · '+esc(l.reason):''}</span>
${mine?`<span class="chip">you: ${mine.status}</span>`:''}
${sc!=null?`<span class="chip" style="color:var(--info)" title="Local suggestion — you decide">${esc(t('rank'))} ${Math.round(sc*100)}</span><details class="t12"><summary>Why this score?</summary>Local word counts from ${V.model.np} include and ${V.model.nn} exclude examples, including any loaded samples. Strongest terms in the title and abstract · ${[...new Set(toks(r.title+' '+(r.abstract||'').slice(0,900)))].map(w=>[w,Math.log(((V.model.pos[w]||0)+1)/((V.model.neg[w]||0)+1))]).filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,5).map(([w,d])=>esc(w)+(d>0?' ↑':' ↓')).join(', ')||'None'}. This score is uncalibrated. Decide manually.</details>`:''}
<div class="row">
<button class="btn ghost ico sm" id="scP" aria-label="Previous">${ic('au',13)}</button><button class="btn ghost ico sm" id="scN" aria-label="Next">${ic('ad',13)}</button>
<a class="btn ghost ico sm" href="#/library?ref=${encodeURIComponent(r.id)}" aria-label="Open in library">${ic('ext',13)} ${esc(t("library"))}</a></div></div>
<h3 tabindex="-1" aria-live="polite" style="line-height:1.4">${highlight(r.title,pr.kwIn,pr.kwEx)}</h3>
<div class="t12 dim" style="margin:7px 0 10px">${esc((r.authors||[]).slice(0,6).join(', '))}${(r.authors||[]).length>6?' et al.':''} · ${r.year||'n.d.'} · ${esc(r.venue||'')}
${r.doi?` · <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">DOI</a>`:''}</div>
<div class="abs">${r.abstract?highlight(r.abstract,pr.kwIn,pr.kwEx):'<span class="dim">No abstract — judge by title or retrieve the full text.</span>'}</div>
${show&&others.length?`<div class="row wrap" style="margin-top:10px">${others.map(o=>`<span class="chip">${esc(o.rv.name)}: ${o.v.status}${o.v.reason?' · '+esc(o.v.reason):''}</span>`).join('')}</div>`:
(V.settings.blind&&!mine&&others.length?`<p class="t11 dim" style="margin-top:9px">${ic('eyeoff',12)} Other votes hidden until you decide (blind mode).</p>`:'')}
<div class="row wrap t11 dim mono" style="margin-top:11px;gap:10px"><span><kbd>↑</kbd><kbd>↓</kbd> move</span>
<span><kbd>I</kbd>/<kbd>M</kbd>/<kbd>E</kbd> decide</span><span><kbd>U</kbd> undo</span><span>swipe on touch</span></div></div>`;
const previous=l.history?.at(-1);
if(previous?.r===reviewer()&&!previous.s?.startsWith('consensus:')&&last?.link!==l){
 const revert=document.createElement('button');revert.id='undoRecord';revert.className='btn sm';revert.textContent=dual('Undo this vote','Batalkan suara ini');
 revert.onclick=()=>{if(!locked&&l.history.at(-1)===previous&&unvote(l)){paint();resetScroll();toast(t('undo'),'info')}};
 reviewFold.lastElementChild.append(revert)
}
const decide=(s,rs)=>{const card=$('#fCard',el);if(card)card.classList.add('flash-'+s);
if(locked)return;
locked=true;
last={link:l,by:reviewer(),model:structuredClone(V.model),saved:{votes:{...l.votes},status:l.status,reason:l.reason,decidedAt:l.decidedAt,conflict:l.conflict}};
vote(l,s,rs);last.entry=l.history.at(-1);SS.reason=null;
setTimeout(()=>{if(V.settings.auto){const q2=queue(),i=q2.findIndex(x=>x.id===l.id),n=q2[i+1]||q2[i]||q2[0];
if(n&&n.id!==l.id)SS.focus=n.id;}locked=false;if(el.isConnected){paint();resetScroll();$('#fCard h3',el)?.focus({preventScroll:true})}},canMove()?160:0);};
$('#dI',el).onclick=()=>decide('include');$('#dM',el).onclick=()=>decide('maybe');
$('#dE',el).onclick=()=>{SS.reason=l.id;paint();};
if(SS.reason===l.id){resetScroll();$('[data-rs2]',el)?.focus({preventScroll:true})}
const rx=$('#rsX',el);if(rx)rx.onclick=()=>{SS.reason=null;paint();};
$$('[data-rs2]',F).forEach(b=>b.onclick=()=>decide('exclude',b.dataset.rs2));
const rc=$('#rsC',el);if(rc)rc.onkeydown=e=>{if(e.key==='Enter'&&e.target.value.trim())decide('exclude',e.target.value.trim());};
const mv=d=>{const q2=queue();let i=q2.findIndex(x=>x.id===SS.focus);
const n=q2[Math.min(q2.length-1,Math.max(0,i+d))];if(n){SS.focus=n.id;SS.reason=null;paint();resetScroll();$('#fCard h3',el)?.focus({preventScroll:true})}};
$('#scP',el).onclick=()=>mv(-1);$('#scN',el).onclick=()=>mv(1);
SS._mv=mv;SS._dc=decide;
 for(const [id,key] of [['dI','I'],['dE','E'],['dM','M'],['dU','U']])el.querySelector('#'+id)?.setAttribute('aria-keyshortcuts',key);SS._l=l;
let tx=null,ty=0;const fc=$('#fCard',el);
fc.addEventListener('touchstart',e=>{tx=e.target.closest('button,input,a')?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
fc.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;
if(Math.abs(dx)>90&&Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-ty)){dx>0?decide('include'):(SS.reason=l.id,paint());}},{passive:true});}}
const bar2=(l,n,col)=>`<div class="mini-bar"><span class="l">${esc(l)}</span><span class="b"><i style="width:${c.total?n/c.total*100:0}%;background:var(--${col})"></i></span><span class="n">${n}</span></div>`;
$('#scS',el).innerHTML=`<div class="card pad"><div class="lbl" style="margin-bottom:9px">Progress</div>
${bar2(t('included'),c.inc,'teal')}${bar2(t('maybe'),c.may,'warm')}${bar2(t('excluded'),c.exc,'danger')}${bar2(t('pending'),c.un,'muted')}
<button class="btn sm" id="scPr" style="width:100%;margin-top:9px">${ic('filter',12)} PRISMA</button></div>
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Keywords</div>
<div class="t11 dim" style="margin-bottom:5px">Include (green)</div>
<div class="chipin">${(pr.kwIn||[]).map(k=>`<span class="chip" style="color:var(--teal)">${esc(k)}<span class="x" data-kr="in:${esc(k)}">${ic('x',10)}</span></span>`).join('')}
<input id="kwI" placeholder="+ keyword"></div>
<div class="t11 dim" style="margin:9px 0 5px">Exclude (red)</div>
<div class="chipin">${(pr.kwEx||[]).map(k=>`<span class="chip" style="color:var(--danger)">${esc(k)}<span class="x" data-kr="ex:${esc(k)}">${ic('x',10)}</span></span>`).join('')}
<input id="kwE" placeholder="+ keyword"></div></div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">${esc(t('rank'))}</div>
<p class="t11 dim">A local model learns from your include/exclude labels (${V.model.np}+ / ${V.model.nn}−). It suggests an order; you decide.</p>
<button class="btn sm" id="scRst" style="margin-top:8px">${ic('refresh',12)} Reset model</button></div>`;
$('#scPr',el).onclick=()=>{SS.view=SS.view==='prisma'?'focus':'prisma';paint();};
$('#scCf',el).onclick=()=>{SS.view='conflicts';paint();};
$('#scKa',el).onclick=()=>{SS.view='kappa';paint();};
$('#scRst',el).onclick=()=>confirmD('Reset the local ranking model? Decisions are kept.',{label:t('reset')}).then(o=>{if(o){resetModel();paint();toast('Model reset','success');}});
$('#scBl',el).onchange=e=>{V.settings.blind=e.target.checked;save();paint();};
$('#scAu',el).onchange=e=>{V.settings.auto=e.target.checked;save();};
$('#scRk',el).onchange=e=>{SS.rankSort=e.target.checked;paint();};
$$('[data-rv]',el).forEach(b=>b.onclick=()=>{V.settings.reviewer=b.dataset.rv;save();paint();});
const add=(k,v)=>{const key=k==='in'?'kwIn':'kwEx',l=(pr[key]||[]).slice();if(v&&!l.includes(v))l.push(v);
const pa2={};pa2[key]=l;upProject(pid,pa2);paint();};
$('#kwI',el).onkeydown=e=>{if(e.key==='Enter')add('in',e.target.value.trim());};
$('#kwE',el).onkeydown=e=>{if(e.key==='Enter')add('ex',e.target.value.trim());};
$$('[data-kr]',el).forEach(x=>x.onclick=()=>{const p2=x.dataset.kr.split(':'),key=p2[0]==='in'?'kwIn':'kwEx';
const pa2={};pa2[key]=(pr[key]||[]).filter(k=>k!==p2[1]);upProject(pid,pa2);paint();});};
el.innerHTML=`<div class="page"><div id="scH"></div>
<div style="display:grid;grid-template-columns:236px minmax(0,1fr) 232px;gap:12px;align-items:start" id="scG">
<div id="scF" role="region" aria-label="Screening"></div><div id="scQ"></div><div class="col" id="scS" style="gap:11px"></div></div></div>`;
if(innerWidth<1100)$('#scG',el).style.gridTemplateColumns='1fr';
paint();
el.addEventListener('click',e=>{const f=e.target.closest('[data-fc]');
if(f){SS.focus=f.dataset.fc;SS.reason=null;SS.view='focus';paint();resetScroll();$('#fCard h3',el)?.focus({preventScroll:true});return;}
const fl=e.target.closest('[data-fl]');if(fl){SS.filter=fl.dataset.fl;SS.focus=null;paint();}});
el.addEventListener('input',deb(e=>{if(e.target.id==='scQi'){SS.q=e.target.value;paint();const q=$('#scQi',el);if(q)q.focus();}},250));
this._key=e=>{if(e.target.matches('input,textarea,select'))return;
if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.isContentEditable||$('.mwrap')||$('.dwrap')||$('.pwrap')||SS.view!=='focus')return;
const k=e.key.toLowerCase();
if(k==='arrowdown'||k==='j'){e.preventDefault();SS._mv&&SS._mv(1);}
else if(k==='arrowup'||k==='k'){e.preventDefault();SS._mv&&SS._mv(-1);}
else if(k==='i'){e.preventDefault();SS._dc&&SS._dc('include');}
else if(k==='m'){e.preventDefault();SS._dc&&SS._dc('maybe');}
else if(k==='e'){e.preventDefault();if(SS._l){SS.reason=SS._l.id;paint();}}
else if(k==='u'){e.preventDefault();if(last?.by===reviewer())undoLast();else reviewFoldUndo(el);}};
document.addEventListener('keydown',this._key);
this._change=deb(paint,220);
},destroy(){if(this._key)document.removeEventListener('keydown',this._key);this._key=null;this._change=null;SS._mv=SS._dc=SS._l=null;}};
/* ── LAUNCHPAD ── */
const LP={step:1,type:null,brief:{field:'',theme:'',deadline:'',team:1,exp:'new',hours:6,org:'',link:''},
ideas:null,chosen:null,custom:'',name:'',w:{rubric:3,evidence:3,feasibility:4,originality:2,time:3,comm:2}};
PAGES.launchpad={title:'launchpad',render(el){
const dts=()=>LP.brief.deadline?new Date(LP.brief.deadline+'T23:59:59').getTime():null;
const badge=f=>`<span class="badge" style="color:var(--${f.level==='ok'?'teal':f.level==='risk'?'danger':f.level==='tight'?'warm':'muted'});border-color:currentColor">${esc(f.label)}</span>`;
const steps=()=>{const n=['Type','Brief','Ideas','Compare','Blueprint'];
return `<div class="row wrap" style="margin-bottom:16px;gap:6px">${n.map((x,i)=>{const k=i+1;
return (i?'<span style="width:18px;height:1px;background:var(--line2)"></span>':'')+
`<span class="row" style="gap:6px;color:${k===LP.step?'var(--warm)':k<LP.step?'var(--teal)':'var(--muted)'}">
<span class="mono" style="width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;background:${k===LP.step?'var(--warm)':k<LP.step?'var(--tealS)':'var(--raised2)'};color:${k===LP.step?'#141A05':'inherit'}">${k<LP.step?'✓':k}</span>
<span class="t11 mono" style="letter-spacing:.08em;text-transform:uppercase">${x}</span></span>`;}).join('')}
<span class="sp"></span><button class="btn ghost sm" id="lpR">${esc(t('reset'))}</button></div>`;};
const matrix=()=>{const W=LP.w,tot=Object.values(W).reduce((a,b)=>a+b,0)||1;
return LP.ideas.map(i=>{const s=i.scores;
return{i,score:(s.rubric*W.rubric+s.evidence*W.evidence+s.feasibility*W.feasibility+s.originality*W.originality+s.time*W.time+s.comm*W.comm)/tot};})
.sort((a,b)=>b.score-a.score);};
const step=()=>{const b=$('#ideaBody',el);
if(LP.step===1){b.innerHTML=`<h2 style="margin-bottom:5px">What are you preparing?</h2>
<p class="t12 dim" style="margin-bottom:14px">StrigideX builds the foundation — topic, evidence plan, outline, checklist, timeline. The final artefact is made in your own tools.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px" data-stag>
${Object.keys(LAUNCH).map(k=>{const ty=TYPES[k];
return `<button class="card pad hov" data-ty="${k}" data-tilt style="text-align:left;${LP.type===k?'border-color:var(--warm);box-shadow:0 0 0 2px var(--warmS)':''}">
<span style="width:34px;height:34px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:var(--${ty.c}S);color:var(--${ty.c})">${ic(ty.i,18)}</span>
<h3 style="margin:8px 0 5px">${esc(ty.l)}</h3><p class="t11 dim" style="line-height:1.5">${esc(LAUNCH[k].b)}</p>
<div class="t11 mono dim" style="margin-top:7px">≈ ${ty.h} h typical</div></button>`;}).join('')}</div>
<div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn pri" id="lpN" ${LP.type?'':'disabled'}>${esc(t('next2'))} ${ic('ar',13)}</button></div>`;
$$('[data-ty]',b).forEach(x=>x.onclick=()=>{LP.type=x.dataset.ty;step();});
$('#lpN',b).onclick=()=>{LP.step=2;paint();};}
else if(LP.step===2){b.innerHTML=`<h2 style="margin-bottom:14px">Tell StrigideX about the competition</h2>
<div class="grid2" style="max-width:820px">
<div class="fld"><label for="bF">Field</label><input class="inp" id="bF" list="fl" value="${esc(LP.brief.field)}" placeholder="Medicine & health">
<datalist id="fl">${['Medicine & health','Biology','Computer science & AI','Engineering','Social science','Education','Business','Environment','Humanities','Public policy'].map(f=>`<option value="${f}">`).join('')}</datalist></div>
<div class="fld"><label for="bD">Deadline (organizer's date)</label><input class="inp" id="bD" type="date" value="${esc(LP.brief.deadline)}" min="${isoD(now())}"></div>
<div class="fld" style="grid-column:1/-1"><label for="bT">Theme or rough interest</label><textarea class="ta" id="bT" placeholder="e.g. sleep, students, exam performance">${esc(LP.brief.theme)}</textarea></div>
<div class="fld"><label for="bO">Organizer (optional)</label><input class="inp" id="bO" value="${esc(LP.brief.org)}"></div>
<div class="fld"><label for="bL">Official rules link</label><input class="inp" id="bL" value="${esc(LP.brief.link)}" placeholder="https://…"></div>
<div class="fld"><label>Team size</label><div class="row"><button class="btn ico" id="tM" aria-label="Fewer">${ic('minus',13)}</button>
<b class="mono" id="tN" style="min-width:22px;text-align:center">${LP.brief.team}</b><button class="btn ico" id="tP" aria-label="More">${ic('plus',13)}</button>
<span class="t11 dim">including you</span></div></div>
<div class="fld"><label>Experience</label><div class="seg">${['new','some','experienced'].map(x=>
`<button data-ex="${x}" class="${LP.brief.exp===x?'on':''}">${x==='new'?'New':x==='some'?'Some':'Experienced'}</button>`).join('')}</div></div>
<div class="fld" style="grid-column:1/-1"><label>Hours per week: <b id="hN">${LP.brief.hours} h</b></label>
<input class="rng" id="bH" type="range" min="2" max="30" value="${LP.brief.hours}"></div></div>
<p class="t11 dim" style="margin-top:11px">${ic('info',12)} Nothing is sent anywhere. Suggestions come from editable templates — you verify them. Deadlines and rules are never invented.</p>
<div class="row" style="margin-top:16px;justify-content:space-between"><button class="btn" id="lpB">${ic('cl',13)} ${esc(t('back'))}</button>
<button class="btn pri" id="lpN">Generate options ${ic('spark',13)}</button></div>`;
const col=()=>{LP.brief.field=$('#bF',b).value.trim();LP.brief.theme=$('#bT',b).value.trim();
LP.brief.deadline=$('#bD',b).value;LP.brief.hours=+$('#bH',b).value;LP.brief.org=$('#bO',b).value.trim();LP.brief.link=$('#bL',b).value.trim();};
$('#tM',b).onclick=()=>{LP.brief.team=Math.max(1,LP.brief.team-1);$('#tN',b).textContent=LP.brief.team;};
$('#tP',b).onclick=()=>{LP.brief.team=Math.min(8,LP.brief.team+1);$('#tN',b).textContent=LP.brief.team;};
$$('[data-ex]',b).forEach(x=>x.onclick=()=>{LP.brief.exp=x.dataset.ex;$$('[data-ex]',b).forEach(y=>y.classList.toggle('on',y===x));});
$('#bH',b).oninput=e=>$('#hN',b).textContent=e.target.value+' h';
$('#lpB',b).onclick=()=>{col();LP.step=1;paint();};
$('#lpN',b).onclick=()=>{col();if(!LP.brief.theme&&!LP.brief.field){toast('Give a field or a rough theme.','warning');return;}
LP.ideas=ideas(LP.type,LP.brief);LP.chosen=null;LP.custom='';LP.step=3;paint();};}
else if(LP.step===3){const f=feas(LP.type,dts(),LP.brief.hours,LP.brief.team);
b.innerHTML=`<div class="row wrap" style="margin-bottom:5px"><h2 style="flex:1">Three feasible directions</h2>${badge(f)}</div>
<p class="t12 dim" style="margin-bottom:14px">${esc(f.note)} Template-guided starting points, not claims of novelty — check the literature.</p>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:10px" data-stag>
${LP.ideas.map(i=>`<article class="card pad ideaCard"><button class="ideaChoice" aria-pressed="${LP.chosen===i.id}" data-id="${i.id}" style="text-align:left;${LP.chosen===i.id?'border-color:var(--warm);box-shadow:0 0 0 2px var(--warmS)':''}">
<span class="chip" style="color:var(--info)">${esc(i.angle)}</span><h3 style="margin:8px 0 5px;line-height:1.35">${esc(i.title)}</h3>
<p class="t11 dim" style="line-height:1.55">${esc(i.problem)}</p>
<div class="t11 mono dim" style="margin:7px 0">search: ${esc(i.query)}</div>
</button><a class="btn sm" href="#/discover?q=${encodeURIComponent(i.query)}" data-stop>${ic('search',12)} Check literature</a></article>`).join('')}</div>
<div class="card pad" style="margin-top:14px"><div class="lbl" style="margin-bottom:7px">Prefer your own topic?</div>
<input class="inp" id="lpC" value="${esc(LP.custom)}" placeholder="Your working title…"></div>
<div class="row" style="margin-top:16px;justify-content:space-between"><button class="btn" id="lpB">${ic('cl',13)} ${esc(t('back'))}</button>
<button class="btn pri" id="lpN" ${LP.chosen||LP.custom.trim()?'':'disabled'}>Compare ${ic('ar',13)}</button></div>`;
$$('[data-id]',b).forEach(x=>x.addEventListener('click',e=>{if(e.target.closest('[data-stop]'))return;
LP.chosen=x.dataset.id;LP.custom='';step();$('.ideaChoice[aria-pressed=true]',b)?.focus({preventScroll:true});}));
$('#lpC',b).oninput=e=>{LP.custom=e.target.value;if(LP.custom.trim()){LP.chosen=null;$$('[data-id]',b).forEach(y=>{y.style.boxShadow='';y.setAttribute('aria-pressed','false')});}
$('#lpN',b).disabled=!(LP.chosen||LP.custom.trim());};
$('#lpB',b).onclick=()=>{LP.step=2;paint();};$('#lpN',b).onclick=()=>{LP.step=4;paint();};}
else if(LP.step===4){const rows=matrix();
const crit=[['rubric','Rubric fit'],['evidence','Evidence'],['feasibility','Feasibility'],['originality','Originality'],['time','Time'],['comm','Communication']];
b.innerHTML=`<h2 style="margin-bottom:5px">Transparent decision matrix</h2>
<p class="t12 dim" style="margin-bottom:13px">Scores are template heuristics (1–5), not predictions. Move the weights to match your rubric.</p>
<div class="card pad" style="margin-bottom:12px"><div class="lbl" style="margin-bottom:9px">Weights</div>
<div class="row wrap" style="gap:16px">${crit.map(c=>`<div class="row" style="gap:7px"><span class="t11" style="min-width:118px">${c[1]}</span>
<input class="rng" style="width:80px" type="range" min="0" max="5" value="${LP.w[c[0]]}" data-w="${c[0]}" aria-label="${c[1]} weight">
<b class="t11 mono" data-wv="${c[0]}">${LP.w[c[0]]}</b></div>`).join('')}</div></div>
<div class="card" style="overflow:auto;margin-bottom:12px"><table class="tbl"><thead><tr><th>Direction</th>
${crit.map(c=>`<th>${c[1].split(' ')[0]}</th>`).join('')}<th>Weighted</th><th></th></tr></thead><tbody id="mx">
${rows.map((r,i)=>`<tr style="${i===0?'background:var(--tealS)':''}"><td><b class="strong">${esc(r.i.title)}</b><div class="t11 dim">${esc(r.i.angle)}</div></td>
${crit.map(c=>`<td class="num">${r.i.scores[c[0]]}</td>`).join('')}<td class="num strong">${num(r.score,2)}</td>
<td><button class="btn sm ${LP.chosen===r.i.id?'pri':''}" data-pk="${r.i.id}">${LP.chosen===r.i.id?'Selected':'Select'}</button></td></tr>`).join('')}
</tbody></table></div>
<p class="t11 dim">Highest weighted score highlighted. A high score never guarantees acceptance.</p>
<div class="row" style="margin-top:16px;justify-content:space-between"><button class="btn" id="lpB">${ic('cl',13)} ${esc(t('back'))}</button>
<button class="btn pri" id="lpN" ${LP.chosen||LP.custom.trim()?'':'disabled'}>Build blueprint ${ic('ar',13)}</button></div>`;
const wire=()=>$$('[data-pk]',b).forEach(x=>x.onclick=()=>{LP.chosen=x.dataset.pk;LP.custom='';step();});
$$('[data-w]',b).forEach(i=>i.oninput=()=>{LP.w[i.dataset.w]=+i.value;
$(`[data-wv="${i.dataset.w}"]`,b).textContent=i.value;
const rr=matrix();$('#mx',b).innerHTML=rr.map((r,k)=>`<tr style="${k===0?'background:var(--tealS)':''}"><td><b class="strong">${esc(r.i.title)}</b><div class="t11 dim">${esc(r.i.angle)}</div></td>
${crit.map(c=>`<td class="num">${r.i.scores[c[0]]}</td>`).join('')}<td class="num strong">${num(r.score,2)}</td>
<td><button class="btn sm ${LP.chosen===r.i.id?'pri':''}" data-pk="${r.i.id}">${LP.chosen===r.i.id?'Selected':'Select'}</button></td></tr>`).join('');wire();});
wire();$('#lpB',b).onclick=()=>{LP.step=3;paint();};$('#lpN',b).onclick=()=>{LP.step=5;paint();};}
else{const idea=LP.chosen?LP.ideas.find(i=>i.id===LP.chosen):
{title:LP.custom.trim(),problem:'Your own direction — validate it with a literature search.',query:LP.brief.theme||LP.brief.field,angle:'Custom'};
const tpl=LAUNCH[LP.type],tl2=timeline(LP.type,dts()),f=feas(LP.type,dts(),LP.brief.hours,LP.brief.team);
LP.name=LP.name||idea.title.slice(0,70);
const bp={idea,sections:tpl.s,checklist:tpl.c.map(x=>({title:x,done:false})),timeline:tl2};
const run=activeRun(),last=V.runs[0];
const stages=[{k:'done',l:t('completed'),d:'Brief, direction and evidence plan drafted',i:'circle'},
{k:run?'run':'',l:t('inprogress'),d:run?run.label:'Foundation pack ready to create',i:'refresh'},
{k:'',l:t('pending'),d:'External design, writing or filming',i:'clock'}];
if(last&&last.state==='fail')stages.push({k:'fail',l:t('failed'),d:last.label,i:'alert'});
b.innerHTML=`<div class="row wrap" style="margin-bottom:13px"><h2 style="flex:1">Foundation pack</h2>${badge(f)}
${dts()?`<span class="chip" style="color:var(--${dts()<now()?'danger':'teal'})">${daysLeft(dts())} days left</span>`:''}</div>
<div class="strand" id="lpStrand">${run?`<span class="tag">${esc(run.label.slice(0,30))}</span>`:''}</div>
<div class="stage" style="margin:12px 0">${stages.map(s=>
`<div class="stg ${s.k}"><div class="h"><span style="color:var(--${s.k==='done'?'teal':s.k==='run'?'live':s.k==='fail'?'danger':'muted'})">${ic(s.i,14)}</span>
<span class="badge">${esc(s.l)}</span></div><div class="d">${esc(s.d)}</div></div>`).join('')}</div>
${last?`<div class="card pad" style="margin-bottom:12px"><div class="lbl" style="margin-bottom:8px">Run details · ${esc(last.label)}</div>
${last.steps.map(s=>`<div class="row t11" style="padding:4px 0;border-bottom:1px solid var(--line)">
<span style="color:var(--${s.state==='done'?'teal':s.state==='fail'?'danger':'muted'})">${ic(s.state==='done'?'circle':s.state==='fail'?'alert':'clock',12)}</span>
<span style="flex:1">${esc(s.t)}</span><span class="dim mono">${esc(s.d||s.state)}</span></div>`).join('')}</div>`:''}
<div class="fld" style="max-width:540px;margin-bottom:13px"><label for="lpN2">Project name</label><input class="inp" id="lpN2" value="${esc(LP.name)}"></div>
<div class="card pad" style="margin-bottom:13px;border-left:2px solid var(--warm)"><div class="lbl">Direction</div>
<h3 style="margin:7px 0 5px">${esc(idea.title)}</h3><p class="t12 dim">${esc(idea.problem)}</p>
${LP.brief.link?`<p class="t11" style="margin-top:7px">Rules: <a href="${esc(LP.brief.link)}" target="_blank" rel="noopener">${esc(LP.brief.link)}</a></p>`:''}</div>
<div class="lbl" style="margin-bottom:7px">Outline & word budgets</div>
${tpl.s.map((s,i)=>`<div class="card" style="margin-bottom:6px"><button class="row" data-ac style="width:100%;padding:10px 12px;text-align:left">
${ic('cd',13)}<span class="strong" style="flex:1;font-weight:600;font-size:12.5px">${esc(s[0])}</span><span class="t11 mono dim">${esc(s[1])}</span></button>
<div class="t12 dim" style="padding:0 12px 11px;display:${i===0?'block':'none'}" data-bd>${esc(s[2])}</div></div>`).join('')}
<div class="card pad" style="margin:12px 0"><div class="lbl" style="margin-bottom:6px">${ic('shield',12)} Reporting guidance</div>
<p class="t12">Follow <a href="${esc(tpl.g[1])}" target="_blank" rel="noopener">${esc(tpl.g[0])}</a>. Templates are guidance, not compliance certification.</p></div>
<div class="lbl" style="margin:14px 0 7px">Checklist (${tpl.c.length} become tasks)</div>
<div class="chklist">${tpl.c.slice(0,6).map(c=>`<div class="chki">${ic('checksq',13)} ${esc(c)}</div>`).join('')}
<p class="t11 dim" style="padding:3px 9px">+ ${Math.max(0,tpl.c.length-6)} more in the project</p></div>
<div class="lbl" style="margin:14px 0 7px">Timeline — backward from ${dts()?fmtD(dts()):'your (unset) deadline'}</div>
${f.level==='risk'?`<p class="t12" style="color:var(--danger);margin-bottom:9px">${ic('alert',13)} ${esc(f.note)}</p>`:''}
<div class="tl">${tl2.map(x=>`<div class="tli ${x.warn?'warn':''}"><span class="d">${x.due?fmtD(x.due):'set a deadline'}</span><div class="t12 strong">${esc(x.title)}</div></div>`).join('')}</div>
<div class="row wrap" style="margin-top:18px;justify-content:space-between"><button class="btn" id="lpB">${ic('cl',13)} ${esc(t('back'))}</button>
<div class="row"><button class="btn" id="lpE">${ic('down',13)} .md</button>
<button class="btn pri lg" id="lpC2">${ic('rocket',15)} Create project</button></div></div>`;
strandCtl=strand($('#lpStrand',b),()=>!!activeRun());
$$('[data-ac]',b).forEach(x=>x.onclick=()=>{const d=x.parentElement.querySelector('[data-bd]');d.style.display=d.style.display==='none'?'block':'none';});
$('#lpN2',b).oninput=e=>LP.name=e.target.value;
$('#lpB',b).onclick=()=>{LP.step=4;paint();};
const asP=()=>({name:LP.name.trim()||idea.title.slice(0,70),type:LP.type,field:LP.brief.field,theme:LP.brief.theme,
deadline:dts(),blueprint:bp,desc:LP.brief.org?'Organizer: '+LP.brief.org+(LP.brief.link?' · '+LP.brief.link:''):''});
$('#lpE',b).onclick=()=>{dl('foundation-pack.md',bpMD(asP()),'text/markdown');toast('Exported','success');};
$('#lpC2',b).onclick=()=>{const rec=startRun('Create project + plan',['Create project','Schedule timeline','Create checklist tasks']);
const p=mkProject(asP());runStep(rec,0,'done');
bp.timeline.forEach(x=>mkTask(p.id,x.title,x.due));runStep(rec,1,'done');
bp.checklist.forEach(c=>mkTask(p.id,c.title,null));runStep(rec,2,'done');
if(LP.brief.link)V.opportunities.push({id:uid(),name:LP.brief.org||idea.title,category:LP.brief.field,url:LP.brief.link,
deadline:dts(),organizer:LP.brief.org,verified:false,checked:now(),bookmark:true});
toast('Project created with blueprint and backward plan.','success',6000);
Object.assign(LP,{step:1,type:null,ideas:null,chosen:null,custom:'',name:''});
location.hash='#/project/'+p.id;};}};
const paint=()=>{$('#lpS',el).innerHTML=steps();
$('#lpR',el).onclick=()=>{Object.assign(LP,{step:1,type:null,ideas:null,chosen:null,custom:'',name:''});paint();};
if(strandCtl){strandCtl.destroy();strandCtl=null;}step();};
el.innerHTML=`<div class="page"><div class="phead"><div><h1>Competition Launchpad</h1>
<p class="sub">From “I don’t know where to begin” to a feasible, evidence-backed foundation. Final work is made outside the app.</p></div></div>
<div id="lpS"></div><div id="ideaBody"></div></div>`;
paint();
this._change=deb(()=>{if(LP.step===5&&!selfEdit())step();},400);
const selfEdit=()=>document.activeElement&&document.activeElement.matches('input,textarea');
},destroy(){if(strandCtl){strandCtl.destroy();strandCtl=null;}this._change=null;}};
/* ── NOTEBOOK ── */
PAGES.notebook={title:'notebook',render(el,params){
let active=params&&params.get&&params.get('page')?(V.pages.find(p=>p.title.toLowerCase()===params.get('page').toLowerCase())||{}).id:(V.pages[0]||{}).id;
let mode='read';
const paint=()=>{const pg=V.pages.find(p=>p.id===active);
const back=pg?V.pages.filter(p=>p.id!==pg.id&&p.body.toLowerCase().includes('[['+pg.title.toLowerCase()+']]')):[];
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('notebook'))}</h1>
<p class="sub">Linked notes with backlinks. Use [[Title]] to link another page.</p></div>
<div class="acts"><button class="btn pri sm" id="nbN">${ic('plus',13)} New page</button></div></div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px;align-items:start" id="nbG">
<div class="col" style="gap:12px">
${pg?`<div class="card pad"><div class="row wrap" style="margin-bottom:11px">
<input class="inp" id="nbT" aria-label="Page title" value="${esc(pg.title)}" style="flex:1;font:600 16px var(--sans);height:34px">
<div class="seg"><button id="nbR" class="${mode==='read'?'on':''}">Read</button><button id="nbE" class="${mode==='edit'?'on':''}">${esc(t('edit'))}</button></div>
<button class="btn sm" id="nbC">${ic('cards',12)} Card</button><button class="btn ghost ico sm" id="nbD" aria-label="${esc(t('del'))}">${ic('trash',13)}</button></div>
${mode==='edit'?`<textarea class="ta" id="nbB" style="min-height:320px;font-family:var(--mono);font-size:12.5px">${esc(pg.body)}</textarea>
<div class="row" style="margin-top:9px"><button class="btn pri sm" id="nbS">${ic('save',12)} ${esc(t('save'))}</button>
<span class="t11 dim"># heading · **bold** · - list · &gt; quote · [[Page]]</span></div>`:`<div class="md">${mdRender(pg.body)}</div>`}</div>`
:`<div class="empty">${EMPTY}<h3>No pages yet</h3><button class="btn pri" id="nbN2">${ic('plus',14)} New page</button></div>`}
${pg&&back.length?`<div class="card pad"><div class="lbl" style="margin-bottom:8px">${ic('link',12)} Backlinks</div>
${back.map(b=>`<div class="row" style="padding:5px 0"><a href="#/notebook?page=${encodeURIComponent(b.title)}" style="flex:1">${esc(b.title)}</a>
<span class="t11 dim mono">${fmtD(b.updatedAt)}</span></div>`).join('')}</div>`:''}</div>
<div class="col" style="gap:12px"><div class="card pad"><div class="lbl" style="margin-bottom:8px">Pages (${V.pages.length})</div>
${V.pages.map(p=>`<button class="lrow" data-pg="${p.id}" style="${p.id===active?'border-color:var(--warm)':''}">${ic('file',13)}
<span style="flex:1;min-width:0"><span class="trunc strong" style="display:block">${esc(p.title)}</span><span class="t11 dim mono">${fmtD(p.updatedAt)}</span></span></button>`).join('')||'<p class="t11 dim">None.</p>'}</div>
<div class="card pad"><div class="lbl" style="margin-bottom:8px">Reference notes</div>
${V.notes.filter(n=>n.refId).slice(0,6).map(n=>{const r=ref(n.refId);
return `<div class="note"><div class="t11 dim trunc">${esc(r?r.title.slice(0,42):'')}</div><div>${esc(n.text.slice(0,120))}</div></div>`;}).join('')||'<p class="t11 dim">None yet.</p>'}</div></div></div></div>`;
if(innerWidth<900)$('#nbG',el).style.gridTemplateColumns='1fr';
$$('[data-pg]',el).forEach(b=>b.onclick=()=>{active=b.dataset.pg;mode='read';paint();});
const nn=$('#nbN',el)||$('#nbN2',el);
if(nn)nn.onclick=()=>modal({title:'New page',size:'sm',body:'<div class="fld"><label for="npT">Title</label><input class="inp" id="npT"></div>',
actions:[{label:t('cancel')},{label:t('add'),kind:'primary',onClick:c=>{const ti=$('#npT').value.trim();if(!ti)return;
const p={id:uid(),title:ti,body:'# '+ti+'\n\n',createdAt:now(),updatedAt:now()};V.pages.unshift(p);save();active=p.id;mode='edit';c();paint();}}]});
if(!pg)return;
$('#nbR',el).onclick=()=>{mode='read';paint();};$('#nbE',el).onclick=()=>{mode='edit';paint();};
$('#nbT',el).onchange=e=>{const v=e.target.value.trim();if(v){pg.title=v;pg.updatedAt=now();save();paint();}};
const sv=$('#nbS',el);if(sv)sv.onclick=()=>{pg.body=$('#nbB',el).value;pg.updatedAt=now();save();mode='read';paint();toast('Saved','success');};
$('#nbC',el).onclick=()=>modal({title:'Flashcard from page',size:'sm',body:`<div class="col" style="gap:9px">
<div class="fld"><label for="fcF">Front</label><input class="inp" id="fcF"></div>
<div class="fld"><label for="fcB">Back</label><textarea class="ta" id="fcB">${esc(pg.body.replace(/[#*>]/g,'').slice(0,280))}</textarea></div></div>`,
actions:[{label:t('cancel')},{label:t('add'),kind:'primary',onClick:c=>{const f=$('#fcF').value.trim(),b2=$('#fcB').value.trim();
if(!f||!b2)return;V.cards.push({id:uid(),pageId:pg.id,front:f,back:b2,ef:2.5,ivl:0,reps:0,due:now()});save();c();toast('Card created','success');}}]});
$('#nbD',el).onclick=()=>confirmD('Delete “'+pg.title+'”?',{danger:true,label:t('del')}).then(o=>{if(!o)return;
V.pages=V.pages.filter(p=>p.id!==pg.id);active=(V.pages[0]||{}).id;save();paint();});
$$('[data-wiki]',el).forEach(a=>a.onclick=e=>{e.preventDefault();const n=a.dataset.wiki;
const f=V.pages.find(p=>p.title.toLowerCase()===n.toLowerCase());
if(f){active=f.id;mode='read';paint();}
else{const p={id:uid(),title:n,body:'# '+n+'\n\n',createdAt:now(),updatedAt:now()};V.pages.unshift(p);save();active=p.id;mode='edit';paint();toast('Page created from link','success');}});};
paint();this._change=deb(()=>{if(mode==='read')paint();},250);},destroy(){this._change=null;}};
/* ── FLASHCARDS ── */
PAGES.cards={title:'cards',render(el){
let q=[],i=0,shown=false,done=0;
const due=()=>V.cards.filter(c=>c.due<=now()).sort((a,b)=>a.due-b.due);
const sched=(c,g)=>{let{ef,ivl,reps}=c;
if(g<3){reps=0;ivl=1;}else{reps++;ivl=reps===1?1:reps===2?6:Math.round(ivl*ef);
ef=Math.max(1.3,ef+(.1-(5-g)*(.08+(5-g)*.02)));}
c.ef=ef;c.ivl=ivl;c.reps=reps;c.due=now()+ivl*DAY;save();};
const src=c=>c.refId?((ref(c.refId)||{}).title||'Reference').slice(0,58):c.pageId?((V.pages.find(p=>p.id===c.pageId)||{}).title||'Notebook'):'Manual';
const paint=()=>{q=due();if(i>=q.length){i=0;shown=false;}const c=q[i];
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('cards'))}</h1>
<p class="sub">Spaced repetition (SM-2) built from your own references and notes.</p></div>
<div class="acts"><button class="btn pri sm" id="fcN">${ic('plus',13)} New card</button></div></div>
<div class="grid3" style="margin-bottom:14px">
<div class="tile"><div class="v">${V.cards.length}</div><div class="k">Total</div></div>
<div class="tile"><div class="v">${q.length}</div><div class="k">Due now</div></div>
<div class="tile"><div class="v">${done}</div><div class="k">This session</div></div>
<div class="tile"><div class="v">${V.cards.filter(x=>x.reps>2).length}</div><div class="k">Mature</div></div></div>
${c?`<div class="card" style="max-width:700px;margin:0 auto;border-left:2px solid var(--teal)">
<div class="face"><div class="t11 mono dim">${esc(src(c))}</div><div>${esc(c.front)}</div>
${shown?`<hr style="width:100%"><div style="color:var(--teal);font-weight:600" class="burst">${esc(c.back)}</div>`:''}</div>
<div style="padding:0 18px 18px">${shown?`<div class="grades">
<button class="btn dgr sm" data-g="0">Again</button><button class="btn gold sm" data-g="3">Hard</button>
<button class="btn sm" data-g="4">Good</button><button class="btn pri sm" data-g="5">Easy</button></div>
<p class="t11 dim mono" style="text-align:center;margin-top:9px">ease ${num(c.ef,2)} · interval ${c.ivl} d</p>`:
`<div class="grades"><button class="btn pri" id="fcS">Show answer <kbd>Space</kbd></button></div>`}
<div class="row" style="margin-top:11px;justify-content:center"><button class="btn ghost sm" id="fcE">${ic('edit',12)} Edit</button>
<button class="btn ghost sm" id="fcD">${ic('trash',12)} Delete</button><span class="t11 dim mono">${i+1}/${q.length}</span></div></div></div>`
:`<div class="empty">${EMPTY}<h3>${V.cards.length?'Nothing due right now':'No flashcards yet'}</h3>
<p>${V.cards.length?'Stop when nothing is due — that is how spaced repetition works.':'Create cards from reference notes, PDF passages or notebook pages.'}</p>
<button class="btn pri" id="fcN2">${ic('plus',14)} New card</button></div>`}
<div class="card pad" style="margin-top:16px"><div class="lbl" style="margin-bottom:8px">All cards</div>
${V.cards.slice(0,40).map(x=>`<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">
<span class="t12 trunc" style="flex:1">${esc(x.front)}</span>
<span class="badge" style="${x.due<=now()?'color:var(--warm)':''}">${x.due<=now()?'due':fmtD(x.due)}</span>
<button class="btn ghost ico sm" data-cd="${x.id}" aria-label="${esc(t('del'))}">${ic('trash',11)}</button></div>`).join('')||'<p class="t11 dim">None.</p>'}</div></div>`;
const nn=$('#fcN',el)||$('#fcN2',el);if(nn)nn.onclick=newCard;
const sh=$('#fcS',el);if(sh)sh.onclick=()=>{shown=true;paint();};
$$('[data-g]',el).forEach(b=>b.onclick=()=>{sched(c,+b.dataset.g);done++;shown=false;q=due();if(i>=q.length)i=0;paint();});
const ed=$('#fcE',el);if(ed)ed.onclick=()=>modal({title:'Edit card',size:'sm',body:`<div class="col" style="gap:9px">
<div class="fld"><label for="ecF">Front</label><input class="inp" id="ecF" value="${esc(c.front)}"></div>
<div class="fld"><label for="ecB">Back</label><textarea class="ta" id="ecB">${esc(c.back)}</textarea></div></div>`,
actions:[{label:t('cancel')},{label:t('save'),kind:'primary',onClick:x=>{c.front=$('#ecF').value.trim();c.back=$('#ecB').value.trim();save();x();paint();}}]});
const dl2=$('#fcD',el);if(dl2)dl2.onclick=()=>{V.cards=V.cards.filter(x=>x.id!==c.id);save();shown=false;paint();};
$$('[data-cd]',el).forEach(b=>b.onclick=()=>{V.cards=V.cards.filter(x=>x.id!==b.dataset.cd);save();paint();});
if(this._k)document.removeEventListener('keydown',this._k);
this._k=e=>{if(e.target.matches('input,textarea')||!c)return;
if(e.code==='Space'){e.preventDefault();shown=!shown;paint();}
else if(shown&&['0','3','4','5'].includes(e.key)){sched(c,+e.key);done++;shown=false;paint();}};
document.addEventListener('keydown',this._k);};
const newCard=()=>modal({title:'New flashcard',size:'sm',body:`<div class="col" style="gap:9px">
<div class="fld"><label for="ncF">Front</label><input class="inp" id="ncF"></div><div class="fld"><label for="ncB">Back</label><textarea class="ta" id="ncB"></textarea></div>
<div class="fld"><label for="ncR">Reference (optional)</label><select class="sel" id="ncR"><option value="">None</option>
${V.refs.slice(0,200).map(r=>`<option value="${r.id}">${esc(r.title.slice(0,66))}</option>`).join('')}</select></div></div>`,
actions:[{label:t('cancel')},{label:t('add'),kind:'primary',onClick:c=>{const f=$('#ncF').value.trim(),b=$('#ncB').value.trim();
if(!f||!b)return;V.cards.push({id:uid(),refId:$('#ncR').value||null,front:f,back:b,ef:2.5,ivl:0,reps:0,due:now()});save();c();paint();toast('Card added','success');}}]});
paint();},destroy(){if(this._k)document.removeEventListener('keydown',this._k);this._k=null;}};
/* ── CALENDAR ── */
const CS={cur:new Date(),sel:null};
const dkey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();};
PAGES.calendar={title:'calendar',render(el){
const entries=()=>{const o=[];V.tasks.forEach(x=>{if(x.due)o.push({k:'task',ts:x.due,t:x.title,done:x.done,p:x.projectId});});
V.projects.forEach(p=>{if(p.deadline)o.push({k:'deadline',ts:p.deadline,t:p.name,done:false,p:p.id});});
V.opportunities.forEach(x=>{if(x.deadline)o.push({k:'deadline',ts:x.deadline,t:x.name,done:false,p:null});});return o;};
const paint=()=>{const all=entries(),c=CS.cur,y=c.getFullYear(),m=c.getMonth();
const first=new Date(y,m,1),sd=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),td=new Date();
const sel=CS.sel||dkey(td.getTime());
const mn=first.toLocaleDateString(undefined,{month:'long',year:'numeric'});
const dows=[0,1,2,3,4,5,6].map(i=>new Date(2024,0,i+1).toLocaleDateString(undefined,{weekday:'short'}));
let cells='';for(let i=0;i<sd;i++)cells+='<div class="cday dim"></div>';
for(let d=1;d<=days;d++){const ts=new Date(y,m,d,12).getTime(),k=dkey(ts);
const it=all.filter(e=>dkey(e.ts)===k);
cells+=`<button class="cday ${dkey(ts)===dkey(td.getTime())?'today':''} ${k===sel?'on':''}" data-d="${k}" aria-label="${d} ${mn}, ${it.length} items">
<span class="n">${d}</span><span class="dots">${it.slice(0,6).map(e=>`<i style="background:var(--${!e.done&&e.ts<now()?'danger':e.k==='deadline'?'warm':'teal'})"></i>`).join('')}</span></button>`;}
const si=all.filter(e=>dkey(e.ts)===sel),up=all.filter(e=>!e.done&&e.ts>=now()).sort((a,b)=>a.ts-b.ts).slice(0,6);
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('calendar'))}</h1>
<p class="sub">Deadlines and dated tasks from your real projects. Export to any calendar app.</p></div>
<div class="acts"><button class="btn sm" id="caT">Today</button>
<button class="btn sm" id="caI">${ic('down',13)} .ics</button></div></div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:14px;align-items:start" id="caG">
<div class="card pad"><div class="row" style="margin-bottom:11px"><button class="btn ghost ico sm" id="caP" aria-label="Previous month">${ic('cl',14)}</button>
<h3 style="flex:1;text-align:center">${esc(mn)}</h3><button class="btn ghost ico sm" id="caN" aria-label="Next month">${ic('cr',14)}</button></div>
<div class="cal">${dows.map(d=>`<span class="cdow">${esc(d)}</span>`).join('')}${cells}</div>
<div class="row wrap t11 dim" style="margin-top:11px;gap:13px">
<span><i class="dot" style="display:inline-block;background:var(--teal)"></i> Task</span>
<span><i class="dot" style="display:inline-block;background:var(--warm)"></i> Deadline</span>
<span><i class="dot" style="display:inline-block;background:var(--danger)"></i> ${esc(t('overdue'))}</span></div></div>
<div class="col" style="gap:12px"><div class="card pad"><div class="lbl" style="margin-bottom:8px">Due this day</div>
${si.length?si.map(e=>`<div class="item"><span class="dot" style="background:var(--${e.done?'teal':e.ts<now()?'danger':'warm'})"></span>
${e.p?`<a href="#/project/${e.p}" class="trunc" style="flex:1">${esc(e.t)}</a>`:`<span class="trunc" style="flex:1">${esc(e.t)}</span>`}</div>`).join(''):'<p class="t11 dim">Nothing due.</p>'}</div>
<div class="card pad"><div class="lbl" style="margin-bottom:8px">${esc(t('upcoming'))}</div>
${up.length?up.map(e=>`<div class="item">${e.p?`<a href="#/project/${e.p}" class="trunc" style="flex:1">${esc(e.t)}</a>`:`<span class="trunc" style="flex:1">${esc(e.t)}</span>`}<span class="when">${fmtD(e.ts)}</span></div>`).join(''):'<p class="t11 dim">Nothing upcoming.</p>'}</div></div></div></div>`;
if(innerWidth<1000)$('#caG',el).style.gridTemplateColumns='1fr';
$('#caP',el).onclick=()=>{CS.cur=new Date(y,m-1,1);paint();};
$('#caN',el).onclick=()=>{CS.cur=new Date(y,m+1,1);paint();};
$('#caT',el).onclick=()=>{CS.cur=new Date();CS.sel=null;paint();};
$('#caI',el).onclick=()=>{const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StrigideX//EN','CALSCALE:GREGORIAN'];
const st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
all.forEach((e,i)=>L.push('BEGIN:VEVENT','UID:'+e.k+'-'+i+'-'+isoD(e.ts).replace(/-/g,'')+'@strigidex','DTSTAMP:'+st,
'DTSTART;VALUE=DATE:'+isoD(e.ts).replace(/-/g,''),'SUMMARY:'+(e.k==='deadline'?'Deadline: ':'')+e.t.replace(/[,;\\]/g,' '),'END:VEVENT'));
L.push('END:VCALENDAR');dl('strigidex.ics',L.join('\r\n'),'text/calendar');toast('Exported','success');};
$$('[data-d]',el).forEach(b=>b.onclick=()=>{CS.sel=b.dataset.d;paint();});};
paint();this._change=deb(paint,220);},destroy(){this._change=null;}};
/* ── OPPORTUNITIES ── */
PAGES.opportunities={title:'opportunities',render(el){
const paint=()=>{const list=V.opportunities.slice().sort((a,b)=>(a.deadline||9e15)-(b.deadline||9e15));
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('opportunities'))}</h1>
<p class="sub">Competitions you added, with an official source link. Nothing here is scraped or invented; unknown values stay unknown.</p></div>
<div class="acts"><button class="btn pri sm" id="opN">${ic('plus',13)} Add opportunity</button></div></div>
${list.length?list.map(o=>{const stale=o.checked&&now()-o.checked>30*DAY;
return `<div class="opp ${stale?'stale':''}" data-reveal>
<div class="row wrap"><div style="flex:1;min-width:180px"><h3>${esc(o.name)}</h3>
<div class="t11 dim mono" style="margin-top:3px">${esc(o.organizer||'Organizer unknown')}${o.category?' · '+esc(o.category):''}</div></div>
${o.deadline?`<span class="chip" style="color:var(--${o.deadline<now()?'danger':'teal'})">${o.deadline<now()?'closed':daysLeft(o.deadline)+' days'}</span>`:'<span class="badge">deadline unknown</span>'}
<span class="badge" style="color:var(--${o.verified?'teal':'warm'})">${o.verified?'verified by you':'unverified'}</span>
<button class="btn ghost ico sm" data-bm="${o.id}" aria-label="Bookmark">${ic('star',13)}</button>
<button class="btn ghost ico sm" data-od="${o.id}" aria-label="${esc(t('del'))}">${ic('trash',13)}</button></div>
<div class="row wrap t11 dim" style="margin-top:8px;gap:12px">
${o.url?`<a href="${esc(o.url)}" target="_blank" rel="noopener">${ic('ext',11)} Official source</a>`:'<span>No source link</span>'}
<span>Last checked ${o.checked?fmtD(o.checked):'never'}</span>${stale?'<span style="color:var(--warm)">Stale — re-check the rules</span>':''}</div>
${o.notes?`<p class="t12 dim" style="margin-top:7px">${esc(o.notes)}</p>`:''}
<div class="row" style="margin-top:9px"><button class="btn sm" data-ck2="${o.id}">${ic('refresh',12)} Mark checked</button>
<button class="btn sm" data-vf="${o.id}">${ic('shield',12)} ${o.verified?'Unverify':'Mark verified'}</button>
<button class="btn sm" data-pl="${o.id}">${ic('rocket',12)} Plan a project</button></div></div>`;}).join('')
:`<div class="empty">${EMPTY}<h3>No opportunities yet</h3><p>Add a competition you actually found, with its official link and deadline. StrigideX never invents events.</p>
<button class="btn pri" id="opN2">${ic('plus',14)} Add opportunity</button></div>`}</div>`;
reveal(el);
const nn=$('#opN',el)||$('#opN2',el);if(nn)nn.onclick=addModal;
$$('[data-bm]',el).forEach(b=>b.onclick=()=>{const o=V.opportunities.find(x=>x.id===b.dataset.bm);if(o){o.bookmark=!o.bookmark;save();paint();}});
$$('[data-od]',el).forEach(b=>b.onclick=()=>confirmD('Delete this opportunity?',{danger:true,label:t('del')}).then(o=>{
if(!o)return;V.opportunities=V.opportunities.filter(x=>x.id!==b.dataset.od);save();paint();}));
$$('[data-ck2]',el).forEach(b=>b.onclick=()=>{const o=V.opportunities.find(x=>x.id===b.dataset.ck2);if(o){o.checked=now();save();paint();toast('Marked checked','success');}});
$$('[data-vf]',el).forEach(b=>b.onclick=()=>{const o=V.opportunities.find(x=>x.id===b.dataset.vf);if(o){o.verified=!o.verified;o.checked=now();save();paint();}});
$$('[data-pl]',el).forEach(b=>b.onclick=()=>{const o=V.opportunities.find(x=>x.id===b.dataset.pl);if(!o)return;
const p=mkProject({name:o.name,type:'poster',field:o.category||'',theme:o.name,deadline:o.deadline,
desc:'Organizer: '+(o.organizer||'unknown')+(o.url?' · '+o.url:'')});
toast('Project created from opportunity','success',5000,{label:t('open'),fn:()=>location.hash='#/project/'+p.id});rerender();});};
const addModal=()=>{const b=document.createElement('div');
b.innerHTML=`<div class="col" style="gap:10px">
<div class="fld"><label for="oN">Competition name</label><input class="inp" id="oN"></div>
<div class="row wrap"><div class="fld" style="flex:1;min-width:140px"><label for="oO">Organizer</label><input class="inp" id="oO"></div>
<div class="fld" style="flex:1;min-width:140px"><label for="oC">Category</label><input class="inp" id="oC"></div></div>
<div class="fld"><label for="oU">Official source URL</label><input class="inp" id="oU" placeholder="https://…"></div>
<div class="row wrap"><div class="fld" style="flex:1;min-width:140px"><label for="oD">Deadline (if published)</label><input class="inp" id="oD" type="date"></div>
<div class="fld" style="flex:1;min-width:140px"><label for="oE">Eligibility</label><input class="inp" id="oE" placeholder="e.g. undergraduate"></div></div>
<div class="fld"><label for="oX">Notes</label><textarea class="ta" id="oX"></textarea></div>
<p class="t11 dim">Leave unknown fields empty. StrigideX will label them unknown rather than guessing.</p></div>`;
modal({title:'Add opportunity',body:b,actions:[{label:t('cancel')},{label:t('add'),kind:'primary',onClick:c=>{
const n=$('#oN',b).value.trim();if(!n){toast('Name required.','warning');return;}
const d=$('#oD',b).value;
V.opportunities.unshift({id:uid(),name:n,organizer:$('#oO',b).value.trim(),category:$('#oC',b).value.trim(),
url:$('#oU',b).value.trim(),deadline:d?new Date(d+'T23:59:59').getTime():null,eligibility:$('#oE',b).value.trim(),
notes:$('#oX',b).value.trim(),verified:false,checked:now(),bookmark:false});
save();c();paint();toast('Opportunity added','success');}}]});};
paint();this._change=deb(paint,220);},destroy(){this._change=null;}};
/* ── PROFILE ── */
PAGES.profile={title:'profile',visitor:false,render(el){
const self=this,BAN=['nebula','aurora','dusk','deep','gold','live','magenta'];
const chips=(id,list,cb)=>{const b=$('#'+id,el);if(!b)return;
b.querySelector('input').onkeydown=e=>{if(e.key!=='Enter')return;const v=e.target.value.trim();if(!v)return;
if(!list.includes(v))list.push(v);cb(list);};
$$('[data-rm]',b).forEach(x=>x.onclick=()=>cb(list.filter(y=>y!==x.dataset.rm)));};
const crop=(file,done)=>{const img=new Image(),url=URL.createObjectURL(file);
img.onload=()=>{const b=document.createElement('div');
b.innerHTML=`<canvas id="crC" width="220" height="220" style="border-radius:50%;display:block;margin:0 auto;cursor:move;touch-action:none"></canvas>
<div class="fld" style="margin-top:12px"><label for="crZ">Zoom</label><input class="rng" id="crZ" type="range" min="1" max="3" step=".05" value="1"></div>
<p class="t11 dim" style="text-align:center;margin-top:7px">Drag to reposition. Saved at 256 px, metadata stripped.</p>`;
let z=1,ox=0,oy=0,dg=null;
modal({title:'Crop avatar',size:'sm',body:b,actions:[{label:t('cancel'),onClick:c=>{URL.revokeObjectURL(url);c();}},
{label:t('save'),kind:'primary',onClick:c=>{const o=document.createElement('canvas');o.width=o.height=256;
draw(o.getContext('2d'),256);URL.revokeObjectURL(url);done(o.toDataURL('image/png'));c();}}]});
const cv=$('#crC',b);
function draw(g,s){const bs=Math.max(s/img.width,s/img.height)*z,w=img.width*bs,h=img.height*bs;
g.clearRect(0,0,s,s);g.drawImage(img,(s-w)/2+ox*(s/220),(s-h)/2+oy*(s/220),w,h);}
const rp=()=>draw(cv.getContext('2d'),220);rp();
$('#crZ',b).oninput=e=>{z=+e.target.value;rp();};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dg={x:e.clientX-ox,y:e.clientY-oy};};
cv.onpointermove=e=>{if(!dg)return;ox=clamp(e.clientX-dg.x,-110,110);oy=clamp(e.clientY-dg.y,-110,110);rp();};
cv.onpointerup=()=>dg=null;};
img.onerror=()=>{URL.revokeObjectURL(url);toast('Could not read image.','error');};img.src=url;};
const paint=()=>{const p=V.profile,sh=p.show.map(id=>proj(id)).filter(Boolean),ed=!self.visitor;
const av=p.avatar?`<img src="${p.avatar}" alt="">`:esc(((p.name||'').trim()[0]||'R').toUpperCase());
const complete=[['Name',!!p.name],['Headline',!!p.headline],['Bio',!!p.bio],['Interests',p.interests.length>0],['Avatar',!!p.avatar],['Featured work',p.show.length>0]];
const pct=Math.round(complete.filter(c=>c[1]).length/complete.length*100);
const canSee=k=>!self.visitor||p.vis[k]==='members'||p.vis[k]==='public';
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('profile'))}</h1>
<p class="sub">Your identity. Only you can edit it.</p></div>
<div class="acts"><div class="seg"><button id="pvO" class="${!self.visitor?'on':''}">Owner</button>
<button id="pvV" class="${self.visitor?'on':''}">${ic('eye',12)} Visitor</button></div>
${ed?`<button class="btn pri" id="pS">${ic('save',14)} ${esc(t('save'))}</button>`:''}</div></div>
${self.visitor?`<div class="card pad" style="margin-bottom:12px;border-left:2px solid var(--info)"><p class="t12">This is how members will see you once cloud profiles launch. Private sections are hidden.</p></div>`:''}
<div class="banner b-${p.banner}"></div>
<div class="row wrap" style="margin-top:-38px;padding:0 18px;position:relative;align-items:flex-end">
<div class="pav ${p.frame!=='none'?'f-'+p.frame:''}">${av}</div>
<div style="flex:1;min-width:190px;padding-bottom:5px"><h2>${esc(p.name||'Unnamed researcher')}</h2>
<div class="t11 dim mono">@${esc(p.handle)} · joined ${new Date(p.joined).toLocaleDateString(undefined,{month:'short',year:'numeric'})}${p.orcid?' · ORCID '+esc(p.orcid):''}</div>
<div class="t12" style="margin-top:3px">${esc(p.headline||'')}${p.inst?' · '+esc(p.inst):''}</div></div>
${ed?`<div class="row"><button class="btn sm" id="pA">${ic('upload',12)} Avatar</button>
${p.avatar?`<button class="btn ghost sm" id="pAR">Remove</button>`:''}<input type="file" id="pAF" accept="image/*" class="hidden"></div>`:''}</div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;margin-top:16px;align-items:start" id="pG">
<div class="col" style="gap:12px">
<div class="card pad"><div class="lbl" style="margin-bottom:9px">About</div>
${ed?`<div class="col" style="gap:9px"><div class="row wrap">
<div class="fld" style="flex:1;min-width:150px"><label for="fN">Name</label><input class="inp" id="fN" value="${esc(p.name)}"></div>
<div class="fld" style="flex:1;min-width:130px"><label for="fH">Handle</label><input class="inp" id="fH" value="${esc(p.handle)}"></div></div>
<div class="fld"><label for="fHe">Headline</label><input class="inp" id="fHe" value="${esc(p.headline)}"></div>
<div class="row wrap"><div class="fld" style="flex:1;min-width:150px"><label for="fI">Institution</label><input class="inp" id="fI" value="${esc(p.inst)}"></div>
<div class="fld" style="flex:1;min-width:150px"><label for="fO">ORCID (self-declared)</label><input class="inp" id="fO" value="${esc(p.orcid||'')}"></div></div>
<div class="fld"><label for="fB">Bio</label><textarea class="ta" id="fB">${esc(p.bio)}</textarea></div>
<div class="fld"><label for="fAv">Availability</label><select class="sel" id="fAv">${[['open','Open to collaborate'],['busy','Busy'],['closed','Not available']].map(x=>`<option value="${x[0]}" ${p.avail===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div></div>`:
(canSee('bio')?`<p class="t12" style="line-height:1.65">${esc(p.bio||'No bio yet.')}</p>`:'<p class="t11 dim">This section is private.</p>')}</div>
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Featured work ${ed?'<span class="t11 dim" style="font-weight:400;text-transform:none;letter-spacing:0">· drag to reorder</span>':''}</div>
${canSee('show')?(sh.length?sh.map(x=>`<div class="show" ${ed?`draggable="true" data-sw="${x.id}"`:''}>
${ed?`<span class="g" style="color:var(--muted);cursor:grab;display:flex">${ic('grip',13)}</span>`:''}
<span class="dot" style="background:var(--${(TYPES[x.type]||TYPES.other).c})"></span>
<div style="flex:1;min-width:0"><b class="t12 strong trunc" style="display:block">${esc(x.name)}</b>
<span class="t11 dim">${esc((TYPES[x.type]||TYPES.other).l)} · unverified self-declared</span></div>
${ed?`<button class="btn ghost ico sm" data-us="${x.id}" aria-label="${esc(t('del'))}">${ic('x',12)}</button>`:''}</div>`).join(''):'<p class="t11 dim">Nothing featured. Nothing is shown without your choice.</p>'):'<p class="t11 dim">This section is private.</p>'}
${ed&&V.projects.length?`<div class="fld" style="margin-top:9px"><label for="fS">Feature a project</label><select class="sel" id="fS">
<option value="">Choose…</option>${V.projects.filter(x=>!p.show.includes(x.id)).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div>`:''}</div></div>
<div class="col" style="gap:12px">
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Interests</div>
${ed?`<div class="chipin" id="fInt">${p.interests.map(x=>`<span class="chip on">${esc(x)}<span class="x" data-rm="${esc(x)}">${ic('x',10)}</span></span>`).join('')}<input placeholder="Add + Enter"></div>`:
(canSee('interests')&&p.interests.length?`<div class="row wrap">${p.interests.map(x=>`<span class="chip" style="color:var(--info)">${esc(x)}</span>`).join('')}</div>`:'<p class="t11 dim">Private or empty.</p>')}</div>
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Skills (self-declared)</div>
${ed?`<div class="chipin" id="fSk">${p.skills.map(x=>`<span class="chip on">${esc(x)}<span class="x" data-rm="${esc(x)}">${ic('x',10)}</span></span>`).join('')}<input placeholder="Add + Enter"></div>`:
(canSee('skills')&&p.skills.length?`<div class="row wrap">${p.skills.map(x=>`<span class="chip" style="color:var(--teal)">${esc(x)}</span>`).join('')}</div>`:'<p class="t11 dim">Private or empty.</p>')}</div>
${ed?`<div class="card pad"><div class="lbl" style="margin-bottom:9px">Visibility per section</div>
${[['bio','Bio'],['interests','Interests'],['skills','Skills'],['show','Featured work']].map(v=>
`<div class="row" style="padding:5px 0"><span class="t12" style="flex:1">${v[1]}</span>
<select class="sel sm" data-vis="${v[0]}" style="width:118px">${[['private','Private'],['members','Members'],['public','Public (later)']].map(o=>
`<option value="${o[0]}" ${p.vis[v[0]]===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`).join('')}
<p class="t11 dim" style="margin-top:7px">Email is never shown. Public visibility activates only when cloud profiles ship.</p></div>
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Appearance</div>
<div class="fld"><label>Banner</label><div class="row wrap">${BAN.map(b=>`<button class="swatch b-${b} ${p.banner===b?'on':''}" data-bn="${b}" aria-label="${b}"></button>`).join('')}</div></div>
<div class="fld" style="margin-top:11px"><label for="fF">Avatar frame</label><select class="sel" id="fF">
${[['none','None'],['aurora','Aurora'],['gold','Gold'],['live','Live'],['magenta','Magenta']].map(x=>`<option value="${x[0]}" ${p.frame===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div></div>
<div class="card pad"><div class="row" style="margin-bottom:8px"><span class="lbl" style="flex:1">Profile completeness</span><span class="t12 mono" style="color:var(--teal)">${pct}%</span></div>
<div class="pbar" style="margin-bottom:9px"><span style="width:${pct}%"></span></div>
${complete.map(c=>`<div class="row t11" style="padding:3px 0"><span style="color:var(--${c[1]?'teal':'muted'})">${ic(c[1]?'circle':'clock',11)}</span><span>${c[0]}</span></div>`).join('')}
<p class="t11 dim" style="margin-top:7px">Owner-only checklist. No pressure to disclose anything.</p></div>`:''}
<div class="card pad" style="border-left:2px solid var(--info)"><p class="t11">Local profile today. Visitable profiles, connections and messaging arrive with accounts — nothing is public now.</p></div></div></div></div>`;
if(innerWidth<1000)$('#pG',el).style.gridTemplateColumns='1fr';
$('#pvO',el).onclick=()=>{self.visitor=false;paint();};$('#pvV',el).onclick=()=>{self.visitor=true;paint();};
if(!ed)return;
const col=()=>({name:$('#fN',el).value.trim(),handle:($('#fH',el).value.trim()||'researcher').replace(/[^\w.-]/g,'').toLowerCase(),
headline:$('#fHe',el).value.trim(),inst:$('#fI',el).value.trim(),orcid:$('#fO',el).value.trim(),bio:$('#fB',el).value.trim(),
frame:$('#fF',el).value,avail:$('#fAv',el).value});
$('#pS',el).onclick=()=>{Object.assign(V.profile,col());save();paintAvatar();toast('Profile saved on this device','success');paint();};
$('#pA',el).onclick=()=>$('#pAF',el).click();
$('#pAF',el).onchange=e=>{const f=e.target.files[0];if(!f)return;
if(!f.type.startsWith('image/')){toast('Choose an image.','error');return;}
if(f.size>8e6){toast('Image larger than 8 MB.','error');return;}
crop(f,d=>{V.profile.avatar=d;Object.assign(V.profile,col());save();paintAvatar();paint();toast('Avatar updated','success');});};
const ar=$('#pAR',el);if(ar)ar.onclick=()=>{V.profile.avatar=null;save();paintAvatar();paint();};
$$('[data-bn]',el).forEach(b=>b.onclick=()=>{V.profile.banner=b.dataset.bn;Object.assign(V.profile,col());save();paint();});
$$('[data-vis]',el).forEach(s=>s.onchange=()=>{V.profile.vis[s.dataset.vis]=s.value;save();toast('Visibility updated','success');});
chips('fInt',V.profile.interests.slice(),l=>{V.profile.interests=l;Object.assign(V.profile,col());save();paint();});
chips('fSk',V.profile.skills.slice(),l=>{V.profile.skills=l;Object.assign(V.profile,col());save();paint();});
const fs=$('#fS',el);if(fs)fs.onchange=e=>{if(!e.target.value)return;V.profile.show.push(e.target.value);Object.assign(V.profile,col());save();paint();};
$$('[data-us]',el).forEach(b=>b.onclick=()=>{V.profile.show=V.profile.show.filter(x=>x!==b.dataset.us);Object.assign(V.profile,col());save();paint();});
let drag=null;
$$('[data-sw]',el).forEach(row=>{
row.addEventListener('dragstart',e=>{drag=row.dataset.sw;row.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag);});
row.addEventListener('dragend',()=>{row.classList.remove('drag');$$('.show.over',el).forEach(x=>x.classList.remove('over'));});
row.addEventListener('dragover',e=>{e.preventDefault();row.classList.add('over');});
row.addEventListener('dragleave',()=>row.classList.remove('over'));
row.addEventListener('drop',e=>{e.preventDefault();row.classList.remove('over');const tg=row.dataset.sw;if(!drag||drag===tg)return;
const ids=V.profile.show.filter(x=>x!==drag);ids.splice(ids.indexOf(tg),0,drag);V.profile.show=ids;save();paint();});});};
paint();},destroy(){}};
/* ── NETWORK ── */
PAGES.network={title:'network',render(el){
const p=V.profile;
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('network'))}</h1>
<p class="sub">Accounts, directory and messaging need a configured Supabase project. Nothing here is faked.</p></div></div>
<div class="grid2" style="align-items:start" data-stag>
<div class="card pad acc"><h3 style="margin-bottom:9px">What exists today</h3>
<p class="t12 dim">Your local profile is real and fully editable. Export a portable card and share it yourself.</p>
<div class="row wrap" style="margin:11px 0"><a class="btn pri sm" href="#/profile">${ic('user',13)} Edit profile</a>
<button class="btn sm" id="neE">${ic('down',13)} Profile card</button><button class="btn sm" id="neC">${ic('copy',13)} Copy summary</button>
<button class="btn sm" id="neB">${ic('down',13)} Project bundle</button></div>
<div class="card pad"><div class="lbl" style="margin-bottom:7px">Public-safe card</div>
<div class="grid2" style="font-size:12px"><div><div class="lbl">Name</div>${esc(p.name||'—')}</div>
<div><div class="lbl">Handle</div>@${esc(p.handle)}</div>
<div style="grid-column:1/-1"><div class="lbl">Interests</div>${esc(p.interests.join(', ')||'—')}</div>
<div style="grid-column:1/-1"><div class="lbl">Featured</div>${esc(p.show.map(id=>(proj(id)||{}).name).filter(Boolean).join(', ')||'—')}</div></div>
<p class="t11 dim" style="margin-top:8px">Email, private projects, PDFs and unpublished work are never included.</p></div></div>
<div class="card pad" style="border-left:2px solid var(--warm)"><h3 style="margin-bottom:9px">${esc(t('notAvailable'))}</h3>
<p class="t12 dim" style="line-height:1.6">Accounts, invitations, member directory, connections, teams, direct messages and sync require a Supabase project with Row Level Security. Nothing is uploaded today and no member records are invented.</p>
<div class="lbl" style="margin:12px 0 7px">Owner setup checklist</div><div class="chklist">
${['Create a Supabase project on the free plan','Enable email auth; confirm sender limits','Configure Google OAuth with PKCE and a tested redirect','Apply RLS: deny by default, project-scoped membership','Ship only the publishable anon key','Test two accounts: owner edits, visitor reads, stranger denied'].map(x=>`<div class="chki">${ic('checksq',13)} ${esc(x)}</div>`).join('')}</div>
<p class="t11 dim" style="margin-top:9px">Free-tier figures change — verify official pricing before enabling anything.</p></div>
<div class="card pad"><h3 style="margin-bottom:9px">Collaboration without accounts</h3><div class="chklist">
${['Export a project bundle (references + decisions + extraction) for a teammate','Use two local reviewers for dual screening practice','Export RIS/BibTeX so a colleague can import into their manager','Share PDFs only when you have the right to, with named recipients'].map(x=>`<div class="chki">${ic('check',13)} ${esc(x)}</div>`).join('')}</div></div>
<div class="card pad"><h3 style="margin-bottom:9px">Team-finding board</h3>
<p class="t12 dim">A board needs real members. Until accounts exist, describe the roles you need and share the text yourself.</p>
<textarea class="ta" id="tfB" style="margin-top:9px" placeholder="Looking for: statistician (R), designer (Figma). Commitment: 6 h/week for 4 weeks. Topic: sleep and exam performance.">${esc(lg('teamfind')||'')}</textarea>
<div class="row" style="margin-top:8px"><button class="btn sm" id="tfS">${ic('save',12)} Save locally</button>
<button class="btn sm" id="tfC">${ic('copy',12)} Copy</button></div></div></div></div>`;
$('#neE',el).onclick=()=>{dl('strigidex-profile.json',JSON.stringify({app:'strigidex-profile',v:1,exportedAt:new Date().toISOString(),
name:p.name,handle:p.handle,headline:p.headline,inst:p.inst,bio:p.bio,interests:p.interests,skills:p.skills,
featured:p.show.map(id=>proj(id)).filter(Boolean).map(x=>({name:x.name,type:x.type}))},null,2),'application/json');toast('Exported','success');};
$('#neC',el).onclick=()=>copy([p.name||'Unnamed researcher','@'+p.handle,p.headline,p.inst].filter(Boolean).join('\n')).then(o=>toast(o?'Copied':'Failed',o?'success':'error'));
$('#tfS',el).onclick=()=>{ls('teamfind',$('#tfB',el).value);toast('Saved locally','success');};
$('#tfC',el).onclick=()=>copy($('#tfB',el).value).then(o=>toast(o?'Copied':'Failed',o?'success':'error'));
$('#neB',el).onclick=()=>{if(!V.projects.length){toast('Create a project first.','warning');return;}
modal({title:'Export bundle',size:'sm',body:`<div class="fld"><label for="nbP">Project</label><select class="sel" id="nbP">
${V.projects.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div>`,
actions:[{label:t('cancel')},{label:t('exp'),kind:'primary',onClick:c=>{const pid=$('#nbP').value,p2=proj(pid),L=linksOf(pid);
dl('bundle.json',JSON.stringify({app:'strigidex-bundle',v:1,project:p2,
references:L.map(l=>{const r=ref(l.refId);const x={...r};delete x.pdf;return x;}),
decisions:L.map(l=>({refId:l.refId,status:l.status,reason:l.reason,votes:l.votes})),
tasks:tasksOf(pid),extraction:p2.extraction,deliverables:V.deliverables.filter(d=>d.projectId===pid)},null,2),'application/json');
c();toast('Bundle exported (PDFs excluded by design)','success');}}]});};},destroy(){}};
/* ── VAULT ── */
PAGES.vault={title:'vault',render(el){
const paint=()=>{const atts=V.refs.filter(r=>r.pdf);
const bytes=atts.reduce((a,r)=>a+(r.pdf.size||0),0);
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('vault'))}</h1>
<p class="sub">Changes save locally. Use Sync devices for a private cloud copy.</p></div>
<div class="acts"><a class="btn sm" href="#/settings">${ic('cog',13)} Backup & settings</a></div></div>
<div class="grid3" style="margin-bottom:14px" data-stag>
<div class="tile"><div class="v">${V.projects.length}</div><div class="k">Projects</div></div>
<div class="tile"><div class="v">${V.refs.length}</div><div class="k">References</div></div>
<div class="tile"><div class="v">${atts.length}</div><div class="k">Attachments</div></div>
<div class="tile"><div class="v">${(bytes/1048576).toFixed(1)}</div><div class="k">PDF MB</div></div>
<div class="tile"><div class="v">${V.notes.length}</div><div class="k">Notes</div></div>
<div class="tile"><div class="v">${MODE==='idb'?'IDB':'LS'}</div><div class="k">Engine</div></div></div>
<div class="card pad" style="margin-bottom:12px"><div class="lbl" style="margin-bottom:9px">Attachment integrity</div>
${atts.length?`<div class="ext"><table><thead><tr><th>Reference</th><th>File</th><th>Size</th><th>State</th><th></th></tr></thead><tbody>
${atts.map(r=>`<tr><td style="max-width:260px"><a href="#/library?ref=${encodeURIComponent(r.id)}" class="strong">${esc(r.title.slice(0,70))}</a></td>
<td class="t11 dim">${esc(r.pdf.name)}</td><td class="num t11">${(r.pdf.size/1048576).toFixed(1)} MB</td>
<td><span class="badge" data-int="${r.id}">checking…</span></td>
<td><button class="btn ghost ico sm" data-rm="${r.id}" aria-label="Remove">${ic('trash',12)}</button></td></tr>`).join('')}
</tbody></table></div>`:'<p class="t12 dim">No attachments. PDFs stay local and are never included in backups.</p>'}</div>
<div class="grid2">
<div class="card pad"><div class="lbl" style="margin-bottom:9px">Portability</div>
<p class="t12 dim">Export your whole workspace, or a single project bundle for a teammate.</p>
<div class="row wrap" style="margin-top:9px"><a class="btn sm" href="#/settings">${ic('down',12)} Backup options</a>
<a class="btn sm" href="#/network">${ic('box',12)} Project bundle</a></div></div>
<div class="card pad" style="border-left:2px solid var(--danger)"><div class="lbl" style="margin-bottom:9px">Deletion</div>
<p class="t12 dim">Deleted items rest in Trash for 30 days. Purging removes bytes permanently.</p>
<div class="row wrap" style="margin-top:9px"><a class="btn sm" href="#/trash">${ic('archive',12)} ${esc(t('trash'))} (${V.trash.length})</a></div></div></div></div>`;
cloudPanel(el);atts.forEach(r=>{bGet(r.pdf.key).then(d=>{const b=$(`[data-int="${r.id}"]`,el);if(!b)return;
b.textContent=d?'present':'missing';b.style.color=d?'var(--teal)':'var(--danger)';});});
$$('[data-rm]',el).forEach(b=>b.onclick=()=>confirmD('Remove this attachment? The reference and notes stay.',{danger:true,label:'Remove'}).then(o=>{
if(!o)return;const r=ref(b.dataset.rm);if(r&&r.pdf){bDel(r.pdf.key);r.pdf=null;save();paint();}}));};
paint();this._change=deb(paint,250);},destroy(){this._change=null;}};
/* ── TRASH ── */
PAGES.trash={title:'trash',render(el){
const paint=()=>{const cut=now()-30*DAY;
const old=V.trash.filter(x=>x.ts<cut);
if(old.length){old.forEach(it=>{if(it.kind==='refs'&&it.payload.R)it.payload.R.forEach(r=>{if(r.pdf)bDel(r.pdf.key);});});
V.trash=V.trash.filter(x=>x.ts>=cut);save();}
const items=V.trash;
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('trash'))}</h1>
<p class="sub">Deleted items are kept 30 days, then purged. Restore anytime before that.</p></div>
<div class="acts">${items.length?`<button class="btn dgr sm" id="trE">${ic('trash',13)} Empty trash</button>`:''}</div></div>
${items.length?`<div class="card" data-stag>${items.map(it=>{const left=Math.max(0,30-Math.floor((now()-it.ts)/DAY));
return `<div class="row" style="padding:12px;border-bottom:1px solid var(--line)">
<span style="width:32px;height:32px;border-radius:8px;background:var(--raised);display:flex;align-items:center;justify-content:center;color:var(--muted)">${ic(it.kind==='project'?'grid':'book',15)}</span>
<span style="flex:1;min-width:0"><b class="t12 strong trunc" style="display:block">${esc(it.label)}</b>
<span class="t11 dim mono">${it.kind==='project'?'Project':'References'} · ${fmtD(it.ts)} · ${left}d left</span></span>
<button class="btn sm" data-rs="${it.id}">${ic('undo',12)} ${esc(t('restore'))}</button>
<button class="btn ghost sm" data-pg="${it.id}" style="color:var(--danger)">Purge</button></div>`;}).join('')}</div>`
:`<div class="empty">${EMPTY}<h3>Trash is empty</h3></div>`}</div>`;
const te=$('#trE',el);if(te)te.onclick=()=>confirmD('Empty trash? This cannot be undone.',{danger:true,label:'Empty'}).then(o=>{
if(!o)return;V.trash.forEach(it=>{if(it.kind==='refs'&&it.payload.R)it.payload.R.forEach(r=>{if(r.pdf)bDel(r.pdf.key);});});
V.trash=[];save();paint();toast('Trash emptied','success');});
$$('[data-rs]',el).forEach(b=>b.onclick=()=>{const it=V.trash.find(x=>x.id===b.dataset.rs);if(!it)return;
const p=it.payload;
if(it.kind==='project'){V.projects.unshift(p.p);V.links=V.links.concat(p.L);V.tasks=V.tasks.concat(p.T);V.notes=V.notes.concat(p.N);V.deliverables=V.deliverables.concat(p.D||[]);}
else{V.refs=V.refs.concat(p.R);V.links=V.links.concat(p.L);V.notes=V.notes.concat(p.N);}
V.trash=V.trash.filter(x=>x.id!==it.id);idxDirty=true;save();paint();toast('Restored','success');});
$$('[data-pg]',el).forEach(b=>b.onclick=()=>confirmD('Delete forever?',{danger:true,label:'Purge'}).then(o=>{if(!o)return;
const it=V.trash.find(x=>x.id===b.dataset.pg);
if(it&&it.kind==='refs'&&it.payload.R)it.payload.R.forEach(r=>{if(r.pdf)bDel(r.pdf.key);});
V.trash=V.trash.filter(x=>x.id!==b.dataset.pg);save();paint();}));};
paint();this._change=deb(paint,220);},destroy(){this._change=null;}};
/* ── HELP ── */
PAGES.help={title:'help',render(el){
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('help'))}</h1>
<p class="sub">Search, sign-in and cloud transfers need a connection. PDFs stay local.</p></div>
<div class="acts"><button class="btn pri sm" id="hpT">${ic('spark',13)} Guided tour</button></div></div>
<div class="grid2" style="align-items:start" data-stag>
<div class="card pad"><h3 style="margin-bottom:9px">The five-minute path</h3><div class="chklist">
${['Create a project (or start from Launchpad)','Search Discover across four databases','Select records across pages and import','Screen with I / M / E and record reasons','Extract numbers with page provenance','Run Analysis and read the forest plot','Export the foundation pack or bibliography'].map((x,i)=>`<div class="chki"><b class="mono">${i+1}</b> ${esc(x)}</div>`).join('')}</div></div>
<div class="card pad"><h3 style="margin-bottom:9px">Keyboard</h3>
<div class="grid2" style="font-size:12px;gap:6px 12px">
<div><kbd>⌘/Ctrl K</kbd></div><div>Command palette</div><div><kbd>Esc</kbd></div><div>Close overlays / clear selection</div>
<div><kbd>↑ ↓</kbd></div><div>Move in queue / graph</div><div><kbd>I M E</kbd></div><div>Screening decisions</div>
<div><kbd>U</kbd></div><div>Undo vote</div><div><kbd>Space</kbd></div><div>Flip flashcard</div>
<div><kbd>0 3 4 5</kbd></div><div>Grade flashcard</div><div><kbd>F</kbd></div><div>Fit graph</div>
<div><kbd>?</kbd></div><div>This page</div><div><kbd>⌘/Ctrl S</kbd></div><div>Force save</div></div>
<p class="t11 dim" style="margin-top:9px">Swipe right on a screening card to include, left to exclude.</p></div>
<div class="card pad"><h3 style="margin-bottom:9px">Honest limits</h3><div class="chklist">
${['Personal transfer is manual. Team reviews support shared screening and messaging.','Two reviewers are local identities, not server-enforced blinding','Meta-analysis is computed locally — verify inputs and compatibility','GRADE and RoB are human judgments, never automatic scores','The priority model suggests an order; it never decides','PDF viewing uses your browser’s reader; highlights are page-linked notes','Sample projects are labelled and built on real published papers','Long methodological guidance is written in English'].map(x=>`<div class="chki">${ic('info',13)} ${esc(x)}</div>`).join('')}</div></div>
<div class="card pad"><h3 style="margin-bottom:9px">Data sources</h3><div class="chklist">
${PROVIDERS.map(p=>`<div class="chki"><span class="dot" style="background:var(--${p.c})"></span><b>${esc(p.name)}</b> — ${p.caps.abs?'abstracts included':'abstracts on demand'}${p.caps.oa?', OA filter':''}${p.caps.cited?', cited sort':''}</div>`).join('')}</div>
<p class="t11 dim" style="margin-top:9px">Add a contact email in Settings for polite API pools. Never paste anyone else’s key.</p></div>
<div class="card pad"><h3 style="margin-bottom:9px">Feedback log</h3>
<p class="t11 dim" style="margin-bottom:8px">No telemetry. Write issues locally; export when you want to share.</p>
<textarea class="ta" id="fbT" placeholder="What broke, what confused you…"></textarea>
<div class="row" style="margin-top:8px"><button class="btn sm" id="fbA">${ic('plus',12)} Save entry</button>
<button class="btn ghost sm" id="fbE">${ic('down',12)} Export</button></div><div id="fbL" class="t11 dim" style="margin-top:9px"></div></div>
<div class="card pad"><h3 style="margin-bottom:9px">About</h3>
<p class="t12 dim">StrigideX 3.5 · control-room build. Local-first, zero spend, human-owned research. Free data via OpenAlex, Crossref, Europe PMC and PubMed official APIs.</p>
<div class="marquee" style="margin-top:11px"><div class="t11 mono dim">DISCOVER → UNDERSTAND → PLAN → ORGANISE → COLLABORATE → SYNTHESISE → EXPORT → SHOWCASE ·&nbsp;DISCOVER → UNDERSTAND → PLAN → ORGANISE → COLLABORATE → SYNTHESISE → EXPORT → SHOWCASE ·&nbsp;</div></div></div></div></div>`;
$('#hpT',el).onclick=()=>tour();
const fb=()=>lg('feedback')||[];
const paint=()=>{const f=fb();$('#fbL',el).innerHTML=f.length?f.slice(-5).reverse().map(x=>`<div class="note"><span class="mono">${fmtD(x.ts)}</span><div>${esc(x.text)}</div></div>`).join(''):'No entries yet.';};
paint();
$('#fbA',el).onclick=()=>{const v=$('#fbT',el).value.trim();if(!v)return;
const f=fb();f.push({ts:now(),text:v});ls('feedback',f);$('#fbT',el).value='';paint();toast('Saved locally','success');};
$('#fbE',el).onclick=()=>{dl('feedback.json',JSON.stringify(fb(),null,2),'application/json');toast('Exported','success');};
reveal(el);},destroy(){}};
/* ── SETTINGS ── */
PAGES.settings={title:'settings',render(el){
let fps=0,frames=0,raf=0,last=performance.now();
const loop=ts=>{frames++;if(ts-last>=1000){fps=Math.round(frames*1000/(ts-last));frames=0;last=ts;
const e=$('#pfFps');if(e)e.textContent=fps;}raf=requestAnimationFrame(loop);};
raf=requestAnimationFrame(loop);this._raf=()=>cancelAnimationFrame(raf);
const paint=()=>{const s=V.settings;
el.innerHTML=`<div class="page"><div class="phead"><div><h1>${esc(t('settings'))}</h1><p class="sub">${esc(t('autosave'))}</p></div></div>
<div class="grid2" style="align-items:start" data-stag>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('sun',15)} Appearance</h3>
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="t12">Theme</span>
<div class="seg" id="stT">${[['dark','Dark'],['light','Light'],['system','System']].map(x=>`<button data-t="${x[0]}" class="${s.theme===x[0]?'on':''}">${x[1]}</button>`).join('')}</div></div>
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="t12">${lang()==="id"?"Efek":"Effects"}</span>
<div class="seg" id="stM">${(lang()==='id'?[['full','Penuh'],['subtle','Ringan'],['off','Mati']]:[['full','Full'],['subtle','Lite'],['off','Off']]).map(x=>`<button data-m="${x[0]}" class="${s.motion===x[0]?'on':''}">${x[1]}</button>`).join('')}</div></div>
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="t12">Language</span>
<div class="seg" id="stL"><button data-l="en" class="${s.lang!=='id'?'on':''}">English</button><button data-l="id" class="${s.lang==='id'?'on':''}">Indonesia</button></div></div>
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="t12">Personalised greeting</span>
<label class="sw"><input type="checkbox" id="stG" ${s.greet?'checked':''}><span class="tr"></span></label></div>
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="t12">${esc(t('notifications'))}</span>
<label class="sw"><input type="checkbox" id="stN" ${s.notify?'checked':''}><span class="tr"></span></label></div>
<div class="row" style="justify-content:space-between"><span class="t12">${esc(t('rank'))}</span>
<label class="sw"><input type="checkbox" id="stRk" ${s.rank?'checked':''}><span class="tr"></span></label></div></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('users',15)} Reviewers</h3>
${V.reviewers.map(r=>`<div class="row" style="margin-bottom:7px"><input class="inp sm" aria-label="Reviewer name" data-rn="${r.id}" value="${esc(r.name)}" style="flex:1">
<span class="badge">${esc(r.id)}</span></div>`).join('')}
<div class="row" style="justify-content:space-between;margin:9px 0"><span class="t12">Blind mode</span>
<label class="sw"><input type="checkbox" id="stB" ${s.blind?'checked':''}><span class="tr"></span></label></div>
<p class="t11 dim">Blind mode hides the other reviewer’s vote until you decide. These are local identities.</p>
<button class="btn sm" id="stRS" style="margin-top:9px">${ic('save',12)} ${esc(t('save'))}</button></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('search',15)} Discovery</h3>
<div class="fld"><label for="stE">Contact email for polite API pools</label><input class="inp" id="stE" type="email" value="${esc(s.email||'')}" placeholder="you@example.com"></div>
<p class="t11 dim" style="margin:8px 0">Stored locally, sent only to OpenAlex / Crossref / PubMed as the documented contact parameter.</p>
<button class="btn sm" id="stES">${ic('save',12)} ${esc(t('save'))}</button>
<hr><div class="lbl" style="margin-bottom:7px">Provider smoke test</div>
<button class="btn sm" id="stP">Run live test</button><div id="stPO" class="t11 dim" style="margin-top:8px"></div></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('chart',15)} Performance & quotas</h3>
<div class="grid3">
<div class="tile"><div class="v" id="pfFps">${fps||'—'}</div><div class="k">FPS</div></div>
<div class="tile"><div class="v">${V.refs.length}</div><div class="k">References</div></div>
<div class="tile"><div class="v">${idxStat.terms}</div><div class="k">Index terms</div></div>
<div class="tile"><div class="v">${idxStat.ms}</div><div class="k">Index ms</div></div>
<div class="tile"><div class="v">${V.usage.req||0}</div><div class="k">API calls</div></div>
<div class="tile"><div class="v">${MODE==='idb'?'IDB':'LS'}</div><div class="k">Storage</div></div></div>
<div class="row wrap" style="margin-top:10px"><button class="btn sm" id="stR">${ic('refresh',12)} Rebuild index</button>
<button class="btn sm" id="stV">${ic('circle',12)} Verify statistics</button></div><div id="stVO" style="margin-top:9px"></div>
<div id="stU" style="margin-top:10px"><div class="skel" style="height:30px"></div></div></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('folder',15)} Vault & data</h3>
<div class="row wrap"><button class="btn sm" id="stX">${ic('down',12)} Export backup</button>
<button class="btn sm" id="stXE">${ic('lock',12)} Encrypted</button>
<button class="btn sm" id="stI">${ic('upload',12)} Import</button><input type="file" id="stIF" accept=".json,.sxb" class="hidden"></div>
<p class="t11 dim" style="margin:9px 0">Backups include projects, references, notes, tasks, cards, pages and settings. PDFs stay on this device.</p>
<div class="row wrap"><a class="btn sm" href="#/vault">${ic('box',12)} ${esc(t('vault'))}</a>
<a class="btn sm" href="#/trash">${ic('archive',12)} ${esc(t('trash'))}</a></div><hr>
<div class="row" style="justify-content:space-between"><span class="t12">Legacy vault migration</span>
<button class="btn sm" id="stRescan">${ic('refresh',12)} Re-scan</button></div>
<p class="t11 dim" style="margin:7px 0">Scans LocalSR / sr.* keys. Originals are never deleted.</p>
<div class="row wrap">${!V.projects.some(p=>p.sample)&&!V.refs.some(r=>r.sample)?'<button class="btn sm" id="loadExamples">'+(lang()==='id'?'Muat contoh':'Load examples')+'</button>':''}
<button class="btn sm" id="stS">${ic('trash',12)} Remove sample data</button>
<button class="btn dgr sm" id="stW">${ic('alert',12)} Wipe everything…</button></div></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('globe',15)} Sync</h3>
<div class="row"><span class="dot"></span><b class="t12">Local-only</b><span class="sp"></span>
<span class="badge">${MODE==='idb'?'IndexedDB':'localStorage'}</span></div>
<p class="t12 dim" style="margin-top:9px;line-height:1.6">Everything is stored on this device. Cloud accounts, sharing and sync are a later phase — nothing is uploaded today.</p></div>
<div class="card pad"><h3 style="margin-bottom:11px">${ic('help',15)} About</h3>
<p class="t12 dim">StrigideX 3.5 · control-room build. Free data via official APIs. Local-first, zero spend, human-owned research.</p>
<div class="row wrap" style="margin-top:10px"><a class="btn sm" href="#/help">${ic('help',12)} ${esc(t('help'))}</a>
<button class="btn sm" id="stTour">${ic('spark',12)} Guided tour</button></div></div></div></div>`;
$$('#stT [data-t]',el).forEach(b=>b.onclick=()=>{V.settings.theme=b.dataset.t;save();applySettings();paint();});
$$('#stM [data-m]',el).forEach(b=>b.onclick=()=>{V.settings.motion=b.dataset.m;save();applySettings();paint();});
installAction($('#stL',el).parentElement);$$('#stL [data-l]',el).forEach(b=>b.onclick=()=>{V.settings.lang=b.dataset.l;save();applySettings();renderRailL();buildMobile();rerender();});
$('#stG',el).onchange=e=>{V.settings.greet=e.target.checked;save();};
$('#stN',el).onchange=e=>{V.settings.notify=e.target.checked;save();paintBell();};
$('#stRk',el).onchange=e=>{V.settings.rank=e.target.checked;save();};
$('#stB',el).onchange=e=>{V.settings.blind=e.target.checked;save();};
$('#stRS',el).onclick=()=>{$$('[data-rn]',el).forEach(i=>{const r=V.reviewers.find(x=>x.id===i.dataset.rn);if(r)r.name=i.value.trim()||r.id;});save();toast('Saved','success');};
$('#stES',el).onclick=()=>{V.settings.email=$('#stE',el).value.trim();save();toast('Saved','success');};
$('#stR',el).onclick=()=>{idxDirty=true;buildIdx(true);toast('Rebuilding…','info');setTimeout(paint,600);};
$('#stTour',el).onclick=()=>tour();
$('#stV',el).onclick=()=>{const r=selfTest();
$('#stVO',el).innerHTML='<div class="card pad">'+r.map(x=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)">
<span style="color:var(--${x.p?'teal':'danger'})">${ic(x.p?'circle':'alert',13)}</span>
<span class="t11" style="flex:1">${esc(x.n)}</span><span class="t11 mono dim">${esc(x.d)}</span></div>`).join('')+
`<p class="t11 dim" style="margin-top:7px">${r.filter(x=>x.p).length}/${r.length} checks passed in this browser. Internal consistency against hand calculations, not certification against published datasets.</p></div>`;};
$('#stP',el).onclick=()=>{const o=$('#stPO',el);o.innerHTML='<span class="pstat"><span class="spin"></span> Testing…</span>';
Promise.all(PROVIDERS.map(p=>search(p.id,{query:'PRISMA 2020',page:1,perPage:5,filters:{},sort:'relevance'})
.then(r=>({p,ok:r.status==='ok',n:r.items.length,ms:r.ms,e:r.error})))).then(rs=>{
o.innerHTML=rs.map(r=>`<div class="row" style="padding:4px 0"><span style="color:var(--${r.ok?'teal':'danger'})">${ic(r.ok?'circle':'alert',12)}</span>
<span class="t11" style="flex:1">${esc(r.p.name)}</span><span class="t11 mono dim">${r.ok?r.n+' items · '+r.ms+'ms':esc(r.e)}</span></div>`).join('');});};
const data=()=>({app:'strigidex',version:4,exportedAt:new Date().toISOString(),
data:{projects:V.projects,refs:V.refs.map(r=>{const c={...r};delete c.pdf;return c;}),links:V.links,notes:V.notes,
tasks:V.tasks,searches:V.searches,views:V.views,cards:V.cards,pages:V.pages,reviewers:V.reviewers,
opportunities:V.opportunities,deliverables:V.deliverables,model:V.model,profile:V.profile,settings:V.settings}});
$('#stX',el).onclick=()=>{dl('strigidex-backup-'+isoD(now())+'.json',JSON.stringify(data(),null,2),'application/json');
ls('backupReminder',Date.now());toast('Backup downloaded. PDFs are not included.','success',6500);};
$('#stXE',el).onclick=()=>{if(!(window.crypto&&crypto.subtle)){toast('WebCrypto unavailable here — use the plain backup.','warning',7000);return;}
modal({title:'Encrypted backup',size:'sm',body:`<p class="t12 dim" style="margin-bottom:11px">AES-GCM 256 with PBKDF2 (210,000 iterations). Lose the passphrase and the file cannot be recovered.</p>
<div class="fld"><label for="enP">Passphrase</label><input class="inp" id="enP" type="password"></div>
<div class="fld" style="margin-top:9px"><label for="enP2">Repeat</label><input class="inp" id="enP2" type="password"></div>`,
actions:[{label:t('cancel')},{label:t('exp'),kind:'primary',onClick:async c=>{
const a=$('#enP').value,b=$('#enP2').value;
if(a.length<8){toast('At least 8 characters.','warning');return;}
if(a!==b){toast('Passphrases do not match.','error');return;}
try{const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
const key=await dk(a,salt);
const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(data())));
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
dl('strigidex.sxb',JSON.stringify({app:'strigidex-encrypted',v:1,salt:b64(salt),iv:b64(iv),ct:b64(ct)}),'application/json');
c();toast('Encrypted backup downloaded','success');}catch(e){toast('Encryption failed: '+e.message,'error');}}}]});};
$('#stI',el).onclick=()=>$('#stIF',el).click();
$('#stIF',el).onchange=e=>{const f=e.target.files[0];if(!f)return;
readF(f).then(async txt=>{let d=JSON.parse(txt);
if(d.app==='strigidex-encrypted'){
const pass=await new Promise(res=>modal({title:'Decrypt',size:'sm',body:'<div class="fld"><label for="deP">Passphrase</label><input class="inp" id="deP" type="password"></div>',
actions:[{label:t('cancel'),onClick:c=>{c();res(null);}},{label:'Decrypt',kind:'primary',onClick:c=>{const v=$('#deP').value;c();res(v);}}]}));
if(!pass)return;
const ub=s=>{const bin=atob(s),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a;};
const key=await dk(pass,ub(d.salt));
const pl=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(d.iv)},key,ub(d.ct));
d=JSON.parse(new TextDecoder().decode(pl));}
if(d.app!=='strigidex'||!d.data)throw new Error('Not a StrigideX backup');
const n=Object.keys(d.data).reduce((a,k)=>a+(Array.isArray(d.data[k])?d.data[k].length:0),0);
const ok=await confirmD('Import '+n+' records? Matching IDs are overwritten.',{label:t('imp')});
if(!ok)return;Object.keys(d.data).forEach(k=>{if(k in V)V[k]=d.data[k];});
V.settings={...DEF_SET,...V.settings,g:{...DEF_SET.g,...(V.settings.g||{})}};
V.profile={...DEF_PROF,...V.profile,vis:{...DEF_PROF.vis,...(V.profile.vis||{})}};
idxDirty=true;save(true);applySettings();rerender();toast('Backup imported','success');})
.catch(e2=>toast('Import failed: '+e2.message,'error',7000));};
$('#stRescan',el).onclick=()=>{const r=migrate();
toast(r.f?'Migrated '+r.pc+' projects, '+r.rc+' references (originals untouched).':'No legacy keys found.',r.f?'success':'info',6000);rerender();};
const examples=$('#loadExamples',el);
if(examples)examples.onclick=()=>welcomeChoice();
$('#stS',el).onclick=()=>{const sp=V.projects.filter(p=>p.sample),sr=V.refs.filter(r=>r.sample);
if(!sp.length&&!sr.length){toast('No sample data.','info');return;}
confirmD('Remove '+sp.length+' sample projects and '+sr.length+' sample references? Your own work is untouched.',{danger:true,label:t('del')}).then(o=>{
if(!o)return;sp.forEach(p=>delProject(p.id));if(sr.length)delRefs(sr.map(r=>r.id));
toast('Sample data removed (restorable from Trash)','success');rerender();});};
$('#stW',el).onclick=()=>modal({title:'Wipe everything',size:'sm',body:'<p class="t12 dim" style="margin-bottom:11px">Permanently deletes all local data. Export a backup first. Type <b class="mono">DELETE</b>.</p><input class="inp" id="wpI" placeholder="DELETE">',
actions:[{label:t('cancel')},{label:'Wipe',kind:'danger',onClick:c=>{if($('#wpI').value!=='DELETE'){toast('Type DELETE exactly.','warning');return;}
V=blank();V.first=true;save(true);try{Object.keys(localStorage).forEach(k=>{if(k.startsWith('sx.'+accountScope+'b.'))localStorage.removeItem(k);});}catch(e){}
c();location.reload();}}]});
if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(est=>{
const box=$('#stU',el);if(!box)return;
const mb=est.usage?(est.usage/1048576).toFixed(1):null,q=est.quota?Math.round(est.quota/1048576):null;
const pct=est.quota?Math.min(100,est.usage/est.quota*100):2;
box.innerHTML=`<div class="row t11 dim" style="margin-bottom:5px"><span>${mb?mb+' MB used':'—'}</span><span class="sp"></span><span>${q?'of ~'+q+' MB':''}</span></div>
<div class="pbar"><span style="width:${pct}%"></span></div>
${pct>80?'<p class="t11" style="color:var(--warm);margin-top:6px">Storage is nearly full. Export a backup and remove large PDFs.</p>':''}
<p class="t11 dim" style="margin-top:6px">${V.projects.length} projects · ${V.refs.length} refs · ${V.notes.length} notes · ${V.cards.length} cards · ${V.pages.length} pages</p>`;}).catch(()=>{});};
paint();},destroy(){if(this._raf)this._raf();this._raf=null;}};
async function dk(pass,salt){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
/* ══════════════ 22 · RAILS ══════════════ */
const NAV=[{g:'gWork',items:[['home','home'],['teams','users'],['screening','checksq'],['projects','grid'],['library','book'],['vault','box'],['atlas','network']]},
{g:'gKnow',items:[['notebook','note'],['cards','cards'],['calendar','cal'],['opportunities','target']]},
{g:'gDisc',items:[['discover','search'],['launchpad','rocket']]},
{g:'gYou',items:[['profile','user'],['network','users']]},
{g:'gSys',items:[['settings','cog'],['trash','archive'],['help','help']]}];
function navBadge(k){if(k==='screening'){const n=V.links.filter(l=>l.status==='unscreened').length;return n?String(n):'';}
if(k==='cards'){const n=V.cards.filter(c=>c.due<=now()).length;return n?String(n):'';}
if(k==='library')return V.refs.length?String(V.refs.length):'';
if(k==='trash')return V.trash.length?String(V.trash.length):'';
if(k==='opportunities')return V.opportunities.length?String(V.opportunities.length):'';return '';}
let clockT=0;
function renderRailL(){
const rail=$('#railL');if(!rail)return;
const td=new Date(),due=V.tasks.filter(x=>!x.done&&x.due&&x.due<now()+14*DAY).sort((a,b)=>a.due-b.due);
const over=V.tasks.filter(x=>!x.done&&x.due&&x.due<now());
const week=V.tasks.filter(x=>x.createdAt>now()-7*DAY),wdone=week.filter(x=>x.done).length;
const pct=week.length?Math.round(wdone/week.length*100):0;
const spark=[];for(let i=6;i>=0;i--){const d0=new Date();d0.setHours(0,0,0,0);d0.setDate(d0.getDate()-i);
const d1=d0.getTime()+DAY;spark.push(V.tasks.filter(x=>x.done&&x.doneAt&&x.doneAt>=d0.getTime()&&x.doneAt<d1).length);}
const mx=Math.max(1,...spark);
const dec=V.links.filter(l=>l.decidedAt&&l.decidedAt>now()-7*DAY).length;
const imp=V.refs.filter(r=>r.addedAt>now()-7*DAY).length;
const backlog=[['Unscreened',V.links.filter(l=>l.status==='unscreened').length,'teal'],
['Conflicts',V.links.filter(l=>l.conflict).length,'warm'],
['Cards due',V.cards.filter(c=>c.due<=now()).length,'violet'],
['Open tasks',V.tasks.filter(x=>!x.done).length,'info']];
const bmax=Math.max(1,...backlog.map(b=>b[1]));
rail.innerHTML=`<div class="sec"><div class="lbl">${ic('clock',11)} ${esc(t('today'))}</div>
<div class="clock" id="rlClock">${String(td.getHours()).padStart(2,'0')}:${String(td.getMinutes()).padStart(2,'0')}<small>:${String(td.getSeconds()).padStart(2,'0')}</small></div>
<div class="t11 dim mono" style="margin-top:4px">${td.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'}).toUpperCase()}</div>
<div class="t11 dim" style="margin-top:2px">${Intl.DateTimeFormat().resolvedOptions().timeZone}</div></div>
<div class="sec"><div class="lbl">${ic('cal',11)} ${esc(t('upcoming'))}</div>
${due.length?due.slice(0,6).map(x=>`<div class="item"><span class="dot" style="background:var(--${x.due<now()?'danger':x.due<now()+2*DAY?'warm':'teal'})"></span>
<a href="#/project/${x.projectId}" class="trunc" style="flex:1">${esc(x.title)}</a>
<span class="when ${x.due<now()?'hot':''}">${fmtD(x.due)}</span></div>`).join(''):'<p class="t11 dim">No dated tasks in 14 days.</p>'}</div>
<div class="sec"><div class="lbl">${ic('chart',11)} ${esc(t('progress'))}</div>
<div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="t12">${wdone}/${week.length} tasks</span><span class="t12 mono" style="color:var(--teal)">${pct}%</span></div>
<div class="pbar"><span style="width:${pct}%"></span></div>
<div class="spark" style="margin-top:10px">${spark.map((v,i)=>`<i style="height:${Math.max(8,v/mx*100)}%" class="${i===6?'hot':''}"></i>`).join('')}</div>
<div class="t11 dim mono" style="margin-top:4px">7-DAY COMPLETIONS</div></div>
${over.length?`<div class="sec"><div class="lbl" style="color:var(--danger)">${ic('alert',11)} ${esc(t('overdue'))} (${over.length})</div>
${over.slice(0,4).map(x=>`<div class="item"><a href="#/project/${x.projectId}" class="trunc" style="flex:1;color:var(--danger)">${esc(x.title)}</a>
<span class="when hot">${fmtD(x.due)}</span></div>`).join('')}</div>`:''}
<div class="sec"><div class="lbl">${ic('hist',11)} ${esc(t('activity'))}</div>
<div class="mini-bar"><span class="l">Decisions</span><span class="b"><i style="width:${Math.min(100,dec*10)}%;background:var(--teal)"></i></span><span class="n">${dec}</span></div>
<div class="mini-bar"><span class="l">Imported</span><span class="b"><i style="width:${Math.min(100,imp*5)}%;background:var(--info)"></i></span><span class="n">${imp}</span></div>
<div class="mini-bar"><span class="l">Projects</span><span class="b"><i style="width:${Math.min(100,V.projects.length*12)}%;background:var(--violet)"></i></span><span class="n">${V.projects.length}</span></div>
<div class="t11 dim mono" style="margin-top:4px">LAST 7 DAYS</div></div>
<div class="sec"><div class="lbl">${ic('box',11)} ${esc(t('backlog'))}</div>
${backlog.map(b=>`<div class="mini-bar"><span class="l">${esc(b[0])}</span><span class="b"><i style="width:${b[1]/bmax*100}%;background:var(--${b[2]})"></i></span><span class="n">${b[1]}</span></div>`).join('')}</div>
<nav class="nav" id="navList">${NAV.map(g=>`<div class="grp">${esc(t(g.g))}</div>`+
g.items.map(i=>{const b=navBadge(i[0]);
return `<a href="#/${i[0]}" data-r="${i[0]}">${ic(i[1],15)}<span>${esc(i[0]==="vault"?dual("Vault & sync","Brankas & sinkron"):t(i[0]))}</span>${b?`<span class="n">${b}</span>`:''}</a>`;}).join('')).join('')}</nav>
<div class="sec" style="margin-top:auto;border-bottom:none"><div class="t11 dim mono">STRIGIDEX 3.5.1 · LOCAL-FIRST</div>
<div class="t11 dim" style="margin-top:3px">${MODE==='idb'?'IndexedDB':'localStorage'} · ${idxStat.terms} terms indexed</div></div>`;
markNav();compactNav(rail);
clearInterval(clockT);
clockT=setInterval(()=>{const c=$('#rlClock');if(!c){clearInterval(clockT);return;}
const d=new Date();c.innerHTML=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}<small>:${String(d.getSeconds()).padStart(2,'0')}</small>`;},1000);}
function nodeById(id){if(!id)return null;const d=buildAtlas();return d.nodes.find(n=>n.id===id);}
function renderInspector(){
const rail=$('#railR');if(!rail)return;
const n=nodeById(ATLAS.sel);
let html='';
if(!n){
const pend=V.links.filter(l=>l.status==='unscreened').length,conf=V.links.filter(l=>l.conflict).length;
const dueC=V.cards.filter(c=>c.due<=now()).length;
const run=V.runs[0];
const rank=V.projects.map(p=>({p,n:linksOf(p.id).length})).sort((a,b)=>b.n-a.n).slice(0,6);
const routines=[['Screen pending',pend,'#/screening'],['Review flashcards',dueC,'#/cards'],
['Check opportunities',V.opportunities.filter(o=>!o.checked||now()-o.checked>30*DAY).length,'#/opportunities'],
['Export a backup',0,'#/settings']];
html=`<div class="insp"><div class="hd"><h3>${esc(t('inspector'))}</h3><span class="badge">Global</span></div>
<p class="t11 dim">Select a node in the Atlas or a planet on Home to inspect it here.</p>
<div class="kfig"><div class="v">${V.refs.length}</div><div class="k">References in vault</div>
<div class="t11 dim" style="margin-top:6px;position:relative">${V.projects.length} projects · ${V.notes.length} notes · ${V.pages.length} pages</div></div>
<div class="grid2"><div class="tile"><div class="v">${pend}</div><div class="k">To screen</div></div>
<div class="tile"><div class="v">${conf}</div><div class="k">Conflicts</div></div>
<div class="tile"><div class="v">${dueC}</div><div class="k">Cards due</div></div>
<div class="tile"><div class="v">${V.tasks.filter(x=>!x.done).length}</div><div class="k">Open tasks</div></div></div>
<div><div class="lbl" style="margin-bottom:8px">${esc(t('waiting'))}</div>
${conf?`<a class="rel" href="#/screening/${V.links.find(x=>x.conflict).projectId}?view=conflicts">${ic('users',13)}<span style="flex:1">${conf} conflicts need adjudication</span>${ic('cr',12)}</a>`:''}
${pend?`<a class="rel" href="#/screening">${ic('checksq',13)}<span style="flex:1">${pend} records awaiting screening</span>${ic('cr',12)}</a>`:''}
${dueC?`<a class="rel" href="#/cards">${ic('cards',13)}<span style="flex:1">${dueC} flashcards due</span>${ic('cr',12)}</a>`:''}
${!conf&&!pend&&!dueC?'<p class="t11 dim">Nothing waiting. All clear.</p>':''}</div>
<div><div class="lbl" style="margin-bottom:8px">Ranked projects</div>
${rank.length?rank.map((r,i)=>`<div class="rank"><span class="i">${i+1}</span>
<a href="#/project/${r.p.id}" class="trunc" style="flex:1;color:var(--text)">${esc(r.p.name)}</a><span class="v">${r.n}</span></div>`).join(''):'<p class="t11 dim">No projects yet.</p>'}</div>
<div><div class="lbl" style="margin-bottom:8px">${esc(t('quick'))}</div>
<div class="col" style="gap:5px"><button class="btn sm" id="iqN">${ic('plus',12)} ${esc(t('newProject'))}</button>
<a class="btn sm" href="#/discover">${ic('search',12)} ${esc(t('findLit'))}</a>
<a class="btn sm" href="#/launchpad">${ic('rocket',12)} ${esc(t('startComp'))}</a></div></div>
<div><div class="lbl" style="margin-bottom:8px">${esc(t('routines'))}</div>
${routines.map(r=>`<a class="rel" href="${r[2]}">${ic(r[1]?'alert':'circle',13)}<span style="flex:1">${esc(r[0])}</span>
${r[1]?`<span class="badge" style="color:var(--warm)">${r[1]}</span>`:ic('cr',12)}</a>`).join('')}</div>
${run?`<div><div class="lbl" style="margin-bottom:8px">Last process</div>
<div class="card pad"><div class="row"><span class="badge" style="color:var(--${run.state==='run'?'live':run.state==='done'?'teal':run.state==='block'?'warm':'danger'})">${esc(run.state)}</span>
<span class="t11 dim mono">${fmtDT(run.started)}</span></div>
<div class="t12 strong" style="margin:6px 0">${esc(run.label)}</div>
${run.steps.map(s=>`<div class="row t11" style="padding:3px 0"><span style="color:var(--${s.state==='done'?'teal':s.state==='fail'?'danger':'muted'})">${ic(s.state==='done'?'circle':s.state==='fail'?'alert':'clock',11)}</span>
<span style="flex:1">${esc(s.t)}</span><span class="dim">${esc(s.d||s.state)}</span></div>`).join('')}</div></div>`:''}</div>`;
}else{
const d=buildAtlas();
const rel=d.links.filter(l=>l.a===n.id||l.b===n.id).map(l=>d.nodes.find(x=>x.id===(l.a===n.id?l.b:l.a))).filter(Boolean);
const sec=secOf(n.sector);
const stats=n.kind==='project'?[['Sources',linksOf(n.ref).length],['Tasks',V.tasks.filter(x=>x.projectId===n.ref).length],
['Screened',linksOf(n.ref).filter(l=>l.status!=='unscreened').length],['Notes',V.notes.filter(x=>x.projectId===n.ref).length]]:
n.kind==='ref'?[['Projects',V.links.filter(l=>l.refId===n.ref).length],['Notes',V.notes.filter(x=>x.refId===n.ref).length],
['Citations',n.meta.citedBy||0],['Year',n.meta.year||'—']]:
n.kind==='note'?[['Words',(n.meta.body||'').split(/\s+/).length],['Links',((n.meta.body||'').match(/\[\[/g)||[]).length],['Updated',fmtD(n.meta.updatedAt)],['Created',fmtD(n.meta.createdAt)]]:
[['Links',rel.length],['Sector',sec.l],['Status',n.status],['Kind',n.kind]];
html=`<div class="insp"><div class="hd"><h3>${esc(n.label)}</h3>
<button class="btn ghost ico sm" id="isX" aria-label="Clear selection">${ic('x',13)}</button></div>
<div class="row wrap"><span class="badge" style="color:var(--${sec.c});border-color:var(--${sec.c})">${esc(n.kind)}</span>
<span class="badge">${esc(n.status)}</span>${n.meta&&n.meta.sample?`<span class="badge" style="color:var(--warm)">${esc(t('sample'))}</span>`:''}</div>
<div class="kfig"><div class="v">${n.count||rel.length}</div><div class="k">${n.kind==='project'?'Linked sources':'Connections'}</div>
<div class="t11 dim" style="margin-top:6px;position:relative">${esc(sec.l)}${n.meta&&n.meta.updatedAt?' · updated '+fmtD(n.meta.updatedAt):''}</div></div>
<button class="btn pri" id="isO">${ic('ar',13)} Open ${esc(n.kind)}</button>
<div class="grid2">${stats.map(s=>`<div class="tile"><div class="v" style="font-size:16px">${esc(String(s[1]))}</div><div class="k">${esc(s[0])}</div></div>`).join('')}</div>
<div><div class="lbl" style="margin-bottom:8px">${esc(t('related'))} (${rel.length})</div>
${rel.length?rel.slice(0,10).map(r=>`<button class="rel" data-rel="${esc(r.id)}">
<span class="dot" style="background:var(--${secOf(r.sector).c})"></span><span class="trunc" style="flex:1">${esc(r.label)}</span>${ic('cr',12)}</button>`).join(''):'<p class="t11 dim">No links yet.</p>'}</div>
${n.kind==='ref'&&n.meta.abstract?`<div><div class="lbl" style="margin-bottom:7px">Source abstract</div>
<div class="card pad"><p class="t11" style="line-height:1.6">${esc(n.meta.abstract.slice(0,340))}${n.meta.abstract.length>340?'…':''}</p>
<p class="t11 dim" style="margin-top:7px">Verbatim from the provider — not a model summary.</p></div></div>`:''}
${n.kind==='project'?`<div><div class="lbl" style="margin-bottom:7px">${esc(t('analysis'))}</div>
<div class="card pad"><p class="t11" style="line-height:1.6">${esc(strixAnalysis(n))}</p>
<p class="t11 dim" style="margin-top:7px">${esc(t('deterministic'))}</p></div></div>`:''}</div>`;}
rail.innerHTML=html+strixBar();
hydrate(rail);
const x=$('#isX',rail);if(x)x.onclick=()=>{ATLAS.sel=null;if(graph)graph.setSel(null);renderInspector();};
const o=$('#isO',rail);if(o)o.onclick=()=>openNode(ATLAS.sel);
$$('[data-rel]',rail).forEach(b=>b.onclick=()=>{ATLAS.sel=b.dataset.rel;if(graph)graph.setSel(ATLAS.sel);renderInspector();});
const iq=$('#iqN',rail);if(iq)iq.onclick=()=>newProjectModal();
wireStrix(rail);compactInspector(rail);}
function strixAnalysis(n){const p=n.meta;if(!p)return '';
const L=linksOf(p.id),un=L.filter(l=>l.status==='unscreened').length,T=tasksOf(p.id),od=T.filter(x=>!x.done&&x.due&&x.due<now()).length;
const parts=[];
if(!L.length)parts.push('No sources yet — start in Discover and import selected records.');
else if(un)parts.push(un+' of '+L.length+' records are still unscreened.');
else parts.push('All '+L.length+' records have a screening decision.');
if(od)parts.push(od+' task(s) are overdue.');
if(p.deadline)parts.push('Deadline '+fmtD(p.deadline)+' ('+daysLeft(p.deadline)+' days).');
if(!p.blueprint)parts.push('No blueprint — Launchpad can build one from your rules.');
return parts.join(' ');}
function strixBar(){return `<div class="strix"><div class="row" style="margin-bottom:8px">
<div class="owl" id="strixOwl"></div><div style="flex:1;min-width:0"><div class="t12 strong" style="font-weight:600">Strix</div>
<div class="t11 dim">Context-aware guide</div></div></div>
<div class="bar"><input id="sxI" placeholder="${esc(t('askStrix'))}" aria-label="Ask Strix" title="Try evidence followed by a topic"><button id="sxG" aria-label="Ask">${ic('send',13)}</button></div>
<div class="meta"><span>${esc(t('deterministic'))}</span><span class="sp"></span><span>${esc(currentKey||'home')}</span></div>
<div class="ans hidden" id="sxA"></div></div>`;}
function wireStrix(root){
const holder=$('#strixOwl',root);if(holder)owlMount(holder,44);
const inp=$('#sxI',root),go=$('#sxG',root),ans=$('#sxA',root);
if(!inp)return;
const answer=()=>{const q=inp.value.trim()||'?';
owl.st.mood='think';setTimeout(()=>owl.st.mood='idle',1400);
const res=strixAnswer(q);ans.classList.remove('hidden');ans.innerHTML=res.html;hydrate(ans);
$$('[data-go]',ans).forEach(b=>b.onclick=()=>{
 if(location.hash!==b.dataset.go){location.hash=b.dataset.go;return}
 if(innerWidth<=1279)document.body.dataset.r='0';
 const target=$('#center #dQ')||$('#center h1')||$('#center');
 target.scrollIntoView({block:'nearest'});if(target.matches('input'))target.focus();glowAt(target)
});
$$('[data-ask]',ans).forEach((b,i)=>b.onclick=()=>{
 const next=['#/screening','#/discover?q=PRISMA','#/launchpad'][i];
 if(i===2&&LP.step===1){LP.type='poster';LP.step=2}
 if(location.hash!==next){location.hash=next;return}
 if(innerWidth<=1279)document.body.dataset.r='0';
 if(i===1){$('#dQ').value='PRISMA';$('#dGo').click()}
 else if(i===2&&$('[data-ty=poster]'))router();
 const el=$('#center h2')||$('#center h1')||$('#center');el.scrollIntoView({block:'nearest'});glowAt(el);
});
ans.scrollIntoView({block:'nearest'});};
go.onclick=answer;inp.onkeydown=e=>{if(e.key==='Enter')answer();};}
function strixAnswer(q){
const n=norm(q);
if(/^evidence\b/i.test(q)){
 const terms=[...new Set(toks(q.slice(8)))];
 if(!terms.length)return {html:'Type evidence followed by search terms to find exact passages in saved abstracts.'};
 const hits=[];
 for(const r of V.refs){
  let best;
  for(const line of String(r.abstract||'').split(/(?<=[.!?])\s+/)){
   const words=new Set(toks(line)),matches=terms.filter(w=>words.has(w));
   if(matches.length&&(!best||matches.length>best.n))best={n:matches.length,line,r};
  }
  if(best)hits.push(best)
 }
 return {html:'Local abstract excerpts · verify in the source before using.'+(hits.sort((a,b)=>b.n-a.n).slice(0,4).map(({line,r})=>`<p>${esc(line)}</p><a href="#/library?ref=${encodeURIComponent(r.id)}">${esc(r.title)}</a>`).join('')||'<p>No matching abstract. Try fewer words.</p>')};
}
const route=(k,label)=>`<button class="btn sm" data-go="#/${k}" style="margin-top:7px">${ic('ar',12)} ${esc(label)}</button>`;
if(/screen|include|exclude|kappa|conflict/.test(n)&&!/^find /.test(n)){const p=V.links.filter(l=>l.status==='unscreened').length,c=V.links.filter(l=>l.conflict).length;
return{html:`<b class="strong">${p}</b> records unscreened, <b class="strong">${c}</b> conflicts. Use <kbd>I</kbd>/<kbd>M</kbd>/<kbd>E</kbd>, <kbd>U</kbd> to undo. Two local reviewers with blind mode and Cohen’s κ are in Screening.`+route('screening',t('screening'))};}
const explicit=q.match(/^(?:find|search(?: for)?|cari)\s+(.+)/i);
if(explicit)return {html:'<span>'+esc(explicit[1])+'</span><br>'+route('discover?q='+encodeURIComponent(explicit[1]),dual('Search literature','Cari literatur'))};
if(/search|find|literature|paper|database|pubmed|openalex/.test(n))
return{html:'Discover queries OpenAlex, Crossref, Europe PMC and PubMed through their official free APIs. Select across pages, then import — duplicates are checked by DOI/PMID.'+route('discover',t('discover'))};
if(/poster|video|essay|competition|idea|start|blueprint/.test(n))
return{html:'Launchpad turns a competition type, theme, deadline and team into topic options, a weighted comparison, an outline with word budgets, a checklist and a backward timeline. Final design happens in your own tools.'+route('launchpad',t('launchpad'))};
if(/stat|meta|forest|analysis|effect/.test(n))
return{html:'Open a project → Analysis. Enter study counts or means; StrigideX computes fixed/random-effects pooling, Q, I², τ² and draws forest and funnel plots. Settings → Verify statistics runs hand-checked tests.'+route('projects',t('projects'))};
if(/flash|card/.test(n))return {html:route('cards',t('cards'))};
if(/note|remember/.test(n))
return{html:'Notebook supports Markdown-lite with [[wikilinks]] and backlinks. Any note becomes a flashcard; Flashcards uses SM-2 spacing.'+route('notebook',t('notebook'))};
if(/backup|export|save|data|privacy|vault/.test(n))
return{html:'Everything is stored on this device (IndexedDB, localStorage fallback). Settings exports plain or AES-GCM encrypted backups. PDFs stay local and are never included in backups.'+route('settings',t('settings'))};
if(/opportunit|deadline|contest|event/.test(n))
return{html:'Opportunities are competitions you add with an official link and deadline. Nothing is scraped or invented; unknown values stay unknown and stale entries are flagged.'+route('opportunities',t('opportunities'))};
const hits=n?searchRefs(q,4):[];
if(hits.length)return{html:`Found <b class="strong">${hits.length}</b> matching reference(s) in your indexed library:<div style="margin-top:6px">${hits.map(r=>
`<button class="rel" data-go="#/library?ref=${encodeURIComponent(r.id)}"><span class="trunc" style="flex:1">${esc(r.title)}</span>${ic('cr',11)}</button>`).join('')}</div>`};
const pr=n&&V.projects.find(p=>p.name.toLowerCase().includes(n));
if(pr)return{html:`Project “${esc(pr.name)}” has ${linksOf(pr.id).length} sources and ${tasksOf(pr.id).length} tasks.`+
`<button class="btn sm" data-go="#/project/${pr.id}" style="margin-top:7px">${ic('ar',12)} Open project</button>`};
const tips={home:'Home is the observatory: each planet is a project, its moons are source groups. Drag to pan, scroll to zoom, or switch to List view.',
atlas:'Atlas shows one dataset four ways — Rings, Tree, Chord and Galaxy. Selection and filters persist across views; the inspector follows your selection.',
library:'Library is virtualised and indexed. Filter by project, status, PDF or tag; save views; bulk tag, export or delete with undo.',
screening:'Screening records reasons and reviewer votes. Blind mode hides the other vote until you decide.',
profile:'Only you can edit your profile. “Visitor” previews exactly what others would see, respecting per-section visibility.'};
return{html:(tips[currentKey]||'I answer from your real workspace: counts, references, projects and how each screen works. No model, no invented facts.')+
`<div class="t11 dim" style="margin-top:7px"><div class="sxTries"><button class="chip" data-ask="How many need screening?">Screening</button><button class="chip" data-ask="Find PRISMA">Find PRISMA</button><button class="chip" data-ask="How do I start a poster?">Start a poster</button></div></div>`};}
/* ══════════════ 23 · GUIDED TOUR ══════════════ */
function tour(){
const steps=[
{sel:'#gs',t:'Command palette',b:'Press ⌘/Ctrl K anywhere. Search pages, projects, references and actions.'},
{sel:'#railL',t:'Left rail',b:'Live local clock, 14-day deadlines, weekly progress, overdue items and your pipeline backlog.'},
{sel:'#center',t:'The observatory',b:'Each planet is a real project; moons are its source groups. Drag to pan, scroll to zoom, or use List view.'},
{sel:'#railR',t:'Inspector & Strix',b:'Select any node to inspect it here. Ask Strix at the bottom — deterministic answers from your own data.'},
{sel:'#tgR',t:'Collapse rails',b:'Both rails collapse and the choice is remembered. On mobile they become drawers.'}];
let i=0,spot=null,card=null;
const clean=()=>{if(spot){spot.remove();spot=null;}if(card){card.remove();card=null;}
document.removeEventListener('keydown',key,true);removeEventListener('resize',place);};
const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();clean();}};
function place(){if(!card)return;const s=steps[i],el=$(s.sel);
if(!el){if(spot)spot.style.display='none';card.style.left='50%';card.style.top='50%';card.style.transform='translate(-50%,-50%)';return;}
const r=el.getBoundingClientRect();
if(spot){spot.style.display='block';spot.style.position='fixed';spot.style.left=(r.left-5)+'px';spot.style.top=(r.top-5)+'px';
spot.style.width=(r.width+10)+'px';spot.style.height=(r.height+10)+'px';spot.style.border='2px solid var(--warm)';
spot.style.borderRadius='10px';spot.style.boxShadow='0 0 0 4px var(--warmS),0 0 26px var(--warmGlow)';
spot.style.pointerEvents='none';spot.style.zIndex='var(--zModal)';spot.style.transition='all .3s var(--ease)';}
const cw=Math.min(330,innerWidth-24);
let left=clamp(r.left,12,innerWidth-cw-12),top=r.bottom+14;
if(top+210>innerHeight)top=Math.max(12,r.top-220);
card.style.left=left+'px';card.style.top=top+'px';card.style.transform='none';card.style.width=cw+'px';}
function render(){const s=steps[i];
card.innerHTML=`<div class="row" style="margin-bottom:7px"><span class="badge">${i+1} / ${steps.length}</span><span class="sp"></span>
<button class="btn ghost ico sm" id="tX" aria-label="Close tour">${ic('x',13)}</button></div>
<h3 style="margin-bottom:5px">${esc(s.t)}</h3><p class="t12 dim" style="line-height:1.55">${esc(s.b)}</p>
<div class="row" style="margin-top:11px;justify-content:flex-end"><button class="btn ghost sm" id="tS">${esc(t('skip'))}</button>
${i>0?`<button class="btn sm" id="tB">${esc(t('back'))}</button>`:''}
<button class="btn pri sm" id="tN">${i===steps.length-1?'Finish':esc(t('next2'))}</button></div>`;
$('#tX',card).onclick=clean;$('#tS',card).onclick=clean;
const b=$('#tB',card);if(b)b.onclick=()=>{i--;render();place();};
$('#tN',card).onclick=()=>{if(i===steps.length-1){clean();toast('Tour complete','success');return;}i++;render();place();};
place();}
spot=document.createElement('div');document.body.appendChild(spot);
card=document.createElement('div');
card.style.cssText='position:fixed;z-index:var(--zModal);background:var(--overlay);border:1px solid var(--warm);border-radius:var(--r3);padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.6)';
document.body.appendChild(card);
document.addEventListener('keydown',key,true);addEventListener('resize',place);
render();}
/* ══════════════ 24 · NOTIFICATIONS ══════════════ */
function notif(){const n=now(),o=[];
V.tasks.forEach(x=>{if(x.done||!x.due)return;const p=proj(x.projectId);
if(x.due<n)o.push({id:'o'+x.id,i:'alert',c:'danger',t:'“'+x.title+'” is overdue',b:p?p.name:'',r:'#/project/'+x.projectId,ts:x.due});
else if(x.due<n+3*DAY)o.push({id:'s'+x.id,i:'clock',c:'warm',t:x.title,b:'Due '+fmtD(x.due),r:'#/project/'+x.projectId,ts:x.due});});
V.projects.forEach(p=>{if(p.deadline&&p.deadline>n&&p.deadline<n+3*DAY)
o.push({id:'p'+p.id,i:'cal',c:'warm',t:p.name+' deadline',b:fmtD(p.deadline),r:'#/project/'+p.id,ts:p.deadline});});
const pend=V.links.filter(l=>l.status==='unscreened').length;
if(pend)o.push({id:'sc',i:'checksq',c:'teal',t:pend+' records waiting to be screened',b:'',r:'#/screening',ts:n});
const cf=V.links.filter(l=>l.conflict).length;
if(cf)o.push({id:'cf',i:'users',c:'magenta',t:cf+' screening conflicts',b:'',r:'#/screening',ts:n});
const cd=V.cards.filter(c=>c.due<=n).length;
if(cd)o.push({id:'cd',i:'cards',c:'violet',t:cd+' flashcards due',b:'',r:'#/cards',ts:n});
V.opportunities.forEach(x=>{if(x.deadline&&x.deadline>n&&x.deadline<n+7*DAY)
o.push({id:'op'+x.id,i:'target',c:'live',t:x.name+' closes soon',b:fmtD(x.deadline),r:'#/opportunities',ts:x.deadline});});
return o.sort((a,b)=>a.ts-b.ts);}
function paintBell(){const b=$('#bell'),n=$('#bellN');if(!b)return;
b.classList.toggle('hidden',!V.settings.notify);if(!V.settings.notify)return;
const u=notif().filter(x=>!V.read.includes(x.id)).length;
n.classList.toggle('hidden',!u);n.textContent=u>9?'9+':String(u);}
function openNotif(){const items=notif(),body=document.createElement('div');
const paint=()=>{body.innerHTML=`<div class="row" style="margin-bottom:11px"><span class="sp"></span>
${items.length?`<button class="btn sm" id="nM">${ic('check',12)} Mark all read</button>`:''}</div>`+
(items.length?items.map(x=>`<button class="lrow ${V.read.includes(x.id)?'':'on'}" data-n="${esc(x.id)}">
<span style="color:var(--${x.c});display:flex">${ic(x.i,15)}</span>
<span style="flex:1;min-width:0"><span class="strong t12" style="display:block;font-weight:600">${esc(x.t)}</span>
${x.b?`<span class="t11 dim">${esc(x.b)}</span>`:''}</span>${ic('cr',13)}</button>`).join('')
:`<div class="empty">${ic('circle',40)}<p>All clear. Reminders appear when real deadlines or pending work need you.</p></div>`);
const m=$('#nM',body);if(m)m.onclick=()=>{items.forEach(x=>{if(!V.read.includes(x.id))V.read.push(x.id);});
V.read=V.read.slice(-400);save();paintBell();paint();};
$$('[data-n]',body).forEach(b=>b.onclick=()=>{const x=items.find(y=>y.id===b.dataset.n);
if(!V.read.includes(x.id))V.read.push(x.id);save();paintBell();d.close();if(x)location.hash=x.r;});};
const d=drawer({title:t('notifications'),body});paint();}
/* ══════════════ 25 · SHELL / ROUTER ══════════════ */
function markNav(){const k=currentKey==='project'?'projects':currentKey;
$$('#navList [data-r],#mobar [data-r]').forEach(a=>{const active=a.dataset.r===k;a.classList.toggle('on',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});}
function buildMobile(){$('#mobar').innerHTML=[['home','home'],['discover','search'],['screening','checksq'],['library','book']]
.map(x=>`<button data-r="${x[0]}" data-go="#/${x[0]}">${ic(x[1],19)}<span>${esc(t(x[0]))}</span></button>`).join('')+
`<button id="moMore">${ic('more',19)}<span>${esc(t('more'))}</span></button>`;
$$('#mobar [data-go]').forEach(b=>b.onclick=()=>location.hash=b.dataset.go);
$('#moMore').onclick=()=>sheet(t('more'),[{label:'Team reviews',icon:'users',run:()=>location.hash='#/teams'},{label:dual('Vault & sync','Brankas & sinkron'),icon:'box',run:()=>location.hash='#/vault'},
{label:t('atlas'),icon:'network',run:()=>location.hash='#/atlas'},
{label:t('projects'),icon:'grid',run:()=>location.hash='#/projects'},
{label:t('launchpad'),icon:'rocket',run:()=>location.hash='#/launchpad'},
{label:t('notebook'),icon:'note',run:()=>location.hash='#/notebook'},
{label:t('cards'),icon:'cards',run:()=>location.hash='#/cards'},
{label:t('calendar'),icon:'cal',run:()=>location.hash='#/calendar'},
{label:t('opportunities'),icon:'target',run:()=>location.hash='#/opportunities'},
{label:t('profile'),icon:'user',run:()=>location.hash='#/profile'},

{label:t('settings'),icon:'cog',run:()=>location.hash='#/settings'},
{label:t('help'),icon:'help',run:()=>location.hash='#/help'}]);}
function parseHash(){const raw=(location.hash||'#/home').slice(2),p=raw.split('?');
const seg=p[0].split('/').filter(Boolean),k=seg[0]||'home';
return{key:PAGES[k]?k:'home',id:seg[1]||null,params:new URLSearchParams(p[1]||'')};}
function rerender(){if(currentKey)router();}
function router(){const r=parseHash();
if(current&&current.destroy){try{current.destroy();}catch(e){console.error(e);}}
if(graph){graph.destroy();graph=null;}
if(strandCtl){strandCtl.destroy();strandCtl=null;}
current=PAGES[r.key];currentKey=r.key;
const c=$('#center');c.innerHTML='';c.classList.toggle('fixed',r.key==='home'||r.key==='atlas');
c.scrollTop=0;untip();
const wrap=document.createElement('div');wrap.className='enter';wrap.style.height=(r.key==='home'||r.key==='atlas')?'100%':'auto';
c.appendChild(wrap);
try{current.render(wrap,(r.key==='project'||r.key==='screening')?{id:r.id,params:r.params}:r.params);}
catch(e){console.error(e);wrap.innerHTML=`<div class="empty"><h3>Something went wrong</h3><p>${esc(e.message)}</p>
<button class="btn" id="erR">Reload</button></div>`;const b=$('#erR',wrap);if(b)b.onclick=()=>location.reload();}
compactPage(wrap,r.key);hydrate(wrap);markNav();renderInspector();reveal(wrap);
const activeNav=$('#navList .on');
for(const [i,d] of [...document.querySelectorAll('#navList details')].entries())d.open=!!d.querySelector('a.on')||(openedGroups.get('nav'+i)??(i===0||i===2));
const dest=wrap.querySelector('h1,#dtN,h2,.gbar,.phead,.card')||wrap;
glowAt(dest);
if(innerWidth<=900)document.body.dataset.l='0';
if(innerWidth<=1279)document.body.dataset.r='0';}
function palItems(){const items=[];
Object.keys(PAGES).filter(k=>k!=='project').forEach(k=>{
const i={home:'home',atlas:'network',projects:'grid',library:'book',screening:'checksq',notebook:'note',cards:'cards',
calendar:'cal',opportunities:'target',discover:'search',launchpad:'rocket',profile:'user',network:'users',vault:'box',settings:'cog',trash:'archive',help:'help'};
items.push({label:t(k),hint:'Page',group:'Pages',icon:i[k]||'ar',run:()=>location.hash='#/'+k});});
items.push({label:t('newProject')+'…',hint:'Create',group:'Actions',icon:'plus',run:()=>newProjectModal()});
items.push({label:'Toggle theme',hint:'Appearance',group:'Actions',icon:'sun',run:toggleTheme});
items.push({label:'Toggle language EN/ID',hint:'Language',group:'Actions',icon:'globe',run:toggleLang});
items.push({label:'Guided tour',hint:'Help',group:'Actions',icon:'spark',run:()=>tour()});
items.push({label:'Verify statistics',hint:'Analysis',group:'Actions',icon:'chart',run:()=>{const r=selfTest();
modal({title:'Statistics self-test',size:'lg',body:r.map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">
<span style="color:var(--${x.p?'teal':'danger'})">${ic(x.p?'circle':'alert',13)}</span><span class="t12" style="flex:1">${esc(x.n)}</span>
<span class="t11 mono dim">${esc(x.d)}</span></div>`).join('')});}});
items.push({label:'Export backup',hint:'Data',group:'Actions',icon:'down',run:()=>{
dl('strigidex-backup.json',JSON.stringify({app:'strigidex',version:4,exportedAt:new Date().toISOString(),data:V},null,2),'application/json');
toast('Backup downloaded','success');}});
V.projects.slice(0,10).forEach(p=>items.push({label:p.name,hint:'Project',group:'Projects',icon:'grid',run:()=>location.hash='#/project/'+p.id}));
V.pages.slice(0,8).forEach(p=>items.push({label:p.title,hint:'Note',group:'Notebook',icon:'note',run:()=>location.hash='#/notebook?page='+encodeURIComponent(p.title)}));
V.refs.slice(0,6).forEach(r=>items.push({label:r.title,hint:'Reference',group:'Library',icon:'book',run:()=>location.hash='#/library?ref='+encodeURIComponent(r.id)}));
return items;}
function toggleTheme(){const cur=document.documentElement.dataset.theme;
V.settings.theme=cur==='dark'?'light':'dark';save();applySettings();}
function toggleLang(){V.settings.lang=lang()==='en'?'id':'en';save();applySettings();renderRailL();buildMobile();rerender();}
function paintAvatar(){const e=$('#avTxt');
if(V.profile.avatar)e.innerHTML=`<img src="${V.profile.avatar}" alt="">`;
else e.textContent=((V.profile.name||'').trim()[0]||'R').toUpperCase();}
function applySettings(){const s=V.settings,sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
const th=s.theme==='system'?(sysDark?'dark':'light'):s.theme;
document.documentElement.dataset.theme=th;
const sysRed=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.motion=sysRed?'off':s.motion;
$('meta[name="theme-color"]').content=th==='dark'?'#12121F':'#F8F4EF';
$('#theme').innerHTML=ic(th==='dark'?'sun':'moon',16);
$('#lang').textContent=lang().toUpperCase();
$('#gs .ph').textContent=t('searchPh');
document.body.dataset.l=innerWidth<=900?'0':String(s.left);document.body.dataset.r=innerWidth<=1279?'0':String(s.right);
paintAvatar();paintSync();paintBell();
if(graph)graph.refresh();}
function spStat(x){const e=$('#spStat');if(e)e.textContent=x;}
function spErr(m){const s=$('#splash');s.classList.add('err');spStat(m);
const r=$('#spRetry');r.classList.remove('hidden');r.onclick=()=>location.reload();}
function dropInit(){const dz=$('#drop');let depth=0;
addEventListener('dragenter',e=>{if(!e.dataTransfer||!Array.from(e.dataTransfer.types||[]).includes('Files'))return;depth++;dz.classList.add('on');});
addEventListener('dragleave',()=>{depth=Math.max(0,depth-1);if(!depth)dz.classList.remove('on');});
addEventListener('dragover',e=>{if(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes('Files'))e.preventDefault();});
addEventListener('drop',e=>{if(!e.dataTransfer||!e.dataTransfer.files.length)return;
e.preventDefault();depth=0;dz.classList.remove('on');
const fs=Array.from(e.dataTransfer.files).slice(0,8);
if(current&&current._drop){fs.forEach(f=>current._drop(f));return;}
fs.forEach(f=>importFile(f).then(()=>rerender()));});}
function displayModes(){
 const mode=$('#displayMode'),panel=$('#displayPanel'),focus=$('#focusView'),full=$('#fullView');
 let nativeFull=false;
 const native=window.__TAURI__?.core;
 function paint(){
  const id=lang()==='id',on=document.body.classList.contains('focus');
  focus.textContent=on?(id?'Keluar fokus':'Exit focus'):(id?'Mode fokus':'Focus mode');
  full.textContent=(nativeFull||document.fullscreenElement)?(id?'Keluar layar penuh':'Exit fullscreen'):(id?'Layar penuh':'Fullscreen');
  full.hidden=!(native||document.fullscreenEnabled);
  full.style.display=full.hidden?'none':'';
  mode.setAttribute('aria-label',id?'Pilihan tampilan':'View options');
 }
 function show(v){panel.hidden=!v;mode.setAttribute('aria-expanded',String(v));paint();if(v)focus.focus()}
 mode.onclick=()=>show(panel.hidden);
 focus.onclick=()=>{document.body.classList.toggle('focus');show(false);mode.focus()};
 async function toggle(){
  try{
   if(native){await native.invoke('window_mode',{mode:'full'});nativeFull=!nativeFull}
   else if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
   show(false);mode.focus()
  }catch{toast('Fullscreen unavailable on this device','warning')}
 }
 full.onclick=toggle;
 document.addEventListener('fullscreenchange',paint);
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!mode.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='F11'&&!e.repeat&&(native||document.fullscreenEnabled)){e.preventDefault();toggle()}
  if(e.key!=='Escape'||document.querySelector('.mwrap,.dwrap,.pwrap'))return;
  if(!panel.hidden){show(false);mode.focus()}
  else if(nativeFull)toggle();
  else if(!document.fullscreenElement&&document.body.classList.contains('focus'))focus.click();
  else return;
  e.stopImmediatePropagation()
 },true);
 paint();
}
function boot(){const t0=performance.now();
const wd=setTimeout(()=>{if(!V)spErr('Startup is taking longer than expected. Your data is safe — retry.');},12000);
spStat('Opening vault…');
openIDB().then(db=>{IDB=db;MODE='idb';}).catch(()=>{IDB=null;MODE='local';}).then(()=>{
spStat('Loading workspace…');return sGet('vault');}).then(saved=>{
V=saved&&saved.projects?saved:blank();
V.settings={...DEF_SET,...(V.settings||{}),g:{...DEF_SET.g,...((V.settings||{}).g||{})}};
V.profile={...DEF_PROF,...(V.profile||{}),vis:{...DEF_PROF.vis,...((V.profile||{}).vis||{})}};
['projects','refs','links','notes','tasks','searches','trash','views','cards','pages','history','runs','read','reviewers','opportunities','deliverables'].forEach(k=>{if(!Array.isArray(V[k]))V[k]=blank()[k];});
if(!V.model||!V.model.pos)V.model={pos:{},neg:{},np:0,nn:0};
if(!V.usage)V.usage={req:0};
V.links.forEach(l=>{if(!l.votes)l.votes={};if(!l.history)l.history=[];
if(l.status!=='unscreened'&&!Object.keys(l.votes).length)l.votes.r1={status:l.status,reason:l.reason||'',ts:l.decidedAt||now()};});
V.tasks.forEach(x=>{if(x.done&&!x.doneAt)x.doneAt=x.createdAt;});
const mig=migrate();
const freshStart=!V.first&&!V.projects.length&&!V.refs.length;
clearTimeout(wd);
hydrate(document);motionInit();dropInit();applySettings();displayModes();wireCompact();renderRailL();buildMobile();buildIdx(true);
$('#theme').onclick=toggleTheme;$('#lang').onclick=toggleLang;$('#bell').onclick=openNotif;
$('#gs').onclick=palette;
$('#acct').onclick=()=>location.hash='#/profile';$('#sync').onclick=()=>location.hash='#/vault';
$('#tgL').onclick=()=>{if(innerWidth<=900)document.body.dataset.r='0';const v=document.body.dataset.l==='1'?0:1;document.body.dataset.l=String(v);V.settings.left=v;save();};
$('#tgR').onclick=()=>{if(innerWidth<=900)document.body.dataset.l='0';const v=document.body.dataset.r==='1'?0:1;document.body.dataset.r=String(v);V.settings.right=v;save();};
$('#owlFab').onclick=()=>{document.body.dataset.l='0';document.body.dataset.r='1';V.settings.right=1;save();
setTimeout(()=>{const i=$('#sxI');if(i)i.focus();},320);};
$('.top').append($('#owlFab'));owlMount($('#owlFab'),44);
document.addEventListener('keydown',e=>{
if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette();}
else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save(true);toast('Vault saved','success');}
else if(e.key==='?'&&!e.target.matches('input,textarea,select')){e.preventDefault();location.hash='#/help';}
else if(e.key==='Escape'&&ATLAS.sel&&!$('.mwrap')&&!$('.dwrap')&&!$('.pwrap')){ATLAS.sel=null;if(graph)graph.setSel(null);renderInspector();}});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(V.settings.theme==='system')applySettings();});
addEventListener('online',()=>{paintSync();toast('Back online. Local work was never interrupted.','success');});
addEventListener('offline',()=>{paintSync();toast('Offline — local work continues.','warning');});
addEventListener('hashchange',router);
let lastRailMode=innerWidth<=900?0:innerWidth<=1279?1:2;
addEventListener('resize',deb(()=>{const mode=innerWidth<=900?0:innerWidth<=1279?1:2;
if(mode!==lastRailMode){lastRailMode=mode;
document.body.dataset.l=mode===0?'0':String(V.settings.left);
document.body.dataset.r=mode===2?String(V.settings.right):'0';}},200));
if(!location.hash)history.replaceState(null,'','#/home');
router();
const finish=()=>{$('#app').hidden=false;const s=$('#splash');s.classList.add('done');setTimeout(()=>s.remove(),450);
if(mig.pc||mig.rc)toast('Legacy vault migrated: '+mig.pc+' projects, '+mig.rc+' references. Originals untouched.','success',7000);
if(!V.first){V.first=true;save(true);
if(freshStart&&currentKey==='home'){if(IS_WEB)location.hash='#/vault';else welcomeChoice();}}
setInterval(()=>{if(!document.hidden){paintBell();
const b=$('#navList [data-r="screening"] .n');if(b){const n=V.links.filter(l=>l.status==='unscreened').length;b.textContent=n||'';}}},60000);};
finish();maintenance();deviceSync.schedule(500);
}).catch(e=>{console.error(e);clearTimeout(wd);spErr('Could not start: '+(e.message||'unknown error'));});}
const _save=save;
save=function(im){_save(im);paintBell();renderRailL();
if(current&&current._change){try{current._change();}catch(e){console.error(e);}}};

let cloudClient,cloudUser,cloudBusy=false;
// Private snapshots use the Teams user, never a personal-service credential.
const deviceSync=(()=>{
 const key='pairedTeamsV1',backup='pairedBackupV1';
 let busy=false,timeout,notice='Off on this device',blocked=false,paused=false,epoch=0;
 const stable=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const equal=(a,b)=>stable(a)===stable(b);
 function merge(base,a,b,k){
  if(equal(a,b)||equal(b,base))return a;
  if(equal(a,base))return b;
  if([base,a,b].every(Array.isArray)){
   if(k==='read'&&[...base,...a,...b].every(i=>typeof i==='string'))return [...new Set([...a,...b])].filter(id=>!base.includes(id)||a.includes(id)&&b.includes(id));
   if(k==='history'){const left=new Set(a.map(stable)),right=new Set(b.map(stable));if(base.every(x=>left.has(stable(x))&&right.has(stable(x))))return [...a,...b.filter(x=>!left.has(stable(x)))]}
   const maps=[base,a,b].map(x=>new Map(x.map(i=>[i?.id,i])));
   if(maps.every((m,i)=>m.size===[base,a,b][i].length&&[...m.keys()].every(id=>typeof id==='string'&&id))){
    return [...new Set([...maps[1].keys(),...maps[2].keys()])].map(id=>merge(...maps.map(m=>m.get(id)),k)).filter(x=>x!==undefined);
   }
  }
  blocked=true;throw Error('Conflict in '+k+'. Both versions kept. Export before choosing a version.');
 }
 function status(msg){
  notice=msg;
  document.querySelectorAll('[data-pair-status]').forEach(e=>e.textContent=msg);
  const s=$('#sync');if(s)s.title='Vault · '+msg;
  document.querySelectorAll('[data-resolve]').forEach(e=>e.hidden=!blocked)
 }
 const enabled=()=>(teamIdentity)&&lg(key)===(teamIdentity).id;
 function schedule(delay=1300){
  if(!enabled()||blocked||paused)return;
  clearTimeout(timeout);timeout=setTimeout(()=>run(),delay)
 }
 function stop(){epoch++;paused=true;clearTimeout(timeout);ls(key,null);blocked=false;status('Off on this device');buttons()}
 function buttons(){
  document.querySelectorAll('[data-pair-toggle]').forEach(b=>b.textContent=enabled()?'Turn off automatic sync':'Enable automatic sync')
 }
 function panel(host){
  const user=(teamIdentity);if(!user)return;
  const section=document.createElement('section');section.className='card pad';section.style.marginBottom='12px';
  section.innerHTML='<h2>Sync my devices</h2><p class="t12 dim" style="margin:8px 0"></p><p data-pair-status role="status" style="margin-bottom:10px"></p><div class="row wrap"><button class="btn pri" data-pair-toggle></button><button class="btn" data-check>Sync now</button><button class="btn" data-backup>Export safety copy</button></div><div data-resolve hidden><button class="btn" data-choice="local">Use this device</button> <button class="btn" data-choice="remote">Use cloud version</button></div>';
  section.querySelector('p').textContent='Private to '+user.email+' · Sync projects, decisions, history, profile and notes. PDFs and settings stay on this device. Enable on each device. Shared reviews work independently.';
  host.prepend(section);
  const q=s=>section.querySelector(s);
  function enable(){
   if(!enabled()){
    if(lg(key)&&lg(key)!==user.id){alert('Disconnect the previous sync account on this device first.');return}
    if(!confirm('Sync the private workspace on this device with '+user.email+'? Includes your profile, history and notes. Use only on your own device.'))return;
    if(!ls(key,user.id))return;
   }
   paused=false;buttons();run()
  }
  q('[data-pair-toggle]').onclick=()=>enabled()?stop():enable();
  q('[data-check]').onclick=enable;
  section.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>run(b.dataset.choice));
  q('[data-backup]').onclick=async()=>{const copy=await sGet(backup);if(copy?.owner===user.id)dl('StrigideX-before-sync.json',JSON.stringify({app:'strigidex',version:4,data:copy.data}),'application/json');else alert('No safety copy yet. A copy is saved before applying remote changes.')};
  buttons();status(enabled()?notice:'Off on this device');schedule(100)
 }
 const unsafe=()=>dirtySave||writes||writeError||cloudBusy||document.querySelector('.mwrap,.dwrap,.pwrap,#nbB')||document.activeElement?.matches('input,textarea,[contenteditable]');
 async function run(choice){
  if(!enabled()||busy||!V||paused)return;
  if(!IDB)return status('Device storage unavailable. Use manual export.');
  if(!navigator.onLine)return status('Offline · retrying on reconnect');
  if(unsafe()){status('Waiting for a safe save point');schedule(2500);return}
  busy=true;const user=(teamIdentity),id=user.id,gen=epoch,api=()=>teamConnection.from(cloudTable);
  const valid=()=>enabled()&&(teamIdentity)===user&&gen===epoch;
  try{
   status('Checking changes…');
   const baseline=await sGet(key+'.'+id),local=structuredClone(portable(V));
   const read=async cols=>{const {data,error}=await api().select(cols).eq('owner_id',id).maybeSingle();if(error)throw Error('Sync unavailable · keeping local changes');return data};
   let rev=(await read('revision'))?.revision||0;
   if(!valid())return;
   if(baseline&&baseline.rev===rev&&equal(local,baseline.payload)){blocked=false;status('Synced · v'+rev);return}
   if(!rev&&baseline)throw Error('Cloud version unavailable. Local copy retained.');
   const base=baseline?.payload;
   let remote=base;
   if(rev&&baseline?.rev!==rev){
    const r=await read('revision,payload');if(!r||r.payload?.v!==4)throw Error('Unsupported cloud data.');
    remote=portable(r.payload);rev=r.revision
   }
   if(!valid())return;
   let next={...local};
   if(choice){
    if(!remote||!confirm('Replace the '+(choice==='local'?'cloud':'local')+' workspace using '+(choice==='local'?'this device':'cloud v'+rev)+'? Cloud has '+remote.projects.length+' projects, this device has '+local.projects.length+'.'))return;
    if(choice==='remote')next=remote
   }else if(remote){
    const empty=blank();empty.profile.joined=local.profile.joined;
    if(!base&&!equal(local,remote)&&!equal(portable(empty),local)){blocked=true;throw Error('Different workspaces. Export a backup before choosing which to keep.')}
    if(!base)next=remote;
    else for(const k of Object.keys(local))next[k]=merge(base[k],local[k],remote[k],k)
   }
   const pull=!equal(next,local),push=!equal(next,remote);
   if(!valid()||unsafe()||!equal(local,portable(V))){schedule();return}
   let updated;
   if(pull){
    if(editing&&!['teams','vault'].includes(currentKey)&&!choice){status('Finish editing before receiving changes');return}
    updated={...V,...structuredClone(next),first:true};
    for(const k of cloudKeys)for(const item of updated[k])if(item?.id!=null&&/[<>"'\x00-\x1f]/.test(String(item.id)))throw Error('Unsupported identifier');
    const files=new Map(V.refs.filter(x=>x.pdf).map(x=>[x.id,x.pdf]));
    for(const r of updated.refs)if(files.has(r.id)){r.pdf=files.get(r.id);files.delete(r.id)}
    if(files.size)throw Error('A local PDF needs its reference. Reconcile before syncing.');
   }
   if(push){
    if(new Blob([JSON.stringify(next)]).size>10500000)throw Error('Workspace too large. Export a backup.');
    status('Syncing…');
    const q=rev?api().update({payload:next,revision:rev+1}).eq('owner_id',id).eq('revision',rev):api().insert({payload:next});
    const result=await q.select('revision').single();
    if(result.error||!result.data){schedule(6000);throw Error('Write unconfirmed · retrying with local copy')}
    rev=result.data.revision
   }
   if(!valid())return;
   if(unsafe()||!equal(local,portable(V))){schedule();return}
   if(pull||push||baseline?.rev!==rev){
    await new Promise((ok,fail)=>{
     const tx=IDB.transaction('kv','readwrite'),kv=tx.objectStore('kv');
     tx.oncomplete=ok;tx.onabort=fail;
     if(pull){kv.put({owner:id,data:V},backup);kv.put(updated,'vault')}
     kv.put({payload:next,rev},key+'.'+id)
    });
    if(pull&&valid()){
     if(!equal(local,portable(V))||unsafe()){save(true);blocked=true;throw Error('Local edits arrived. Check both versions.')}
     V=updated;idxDirty=true;buildIdx(true);renderRailL();paintBell();
     if(!['teams','vault'].includes(currentKey))rerender()
    }
   }
   blocked=false;ls('cloudBase.'+id,rev);status('Synced · v'+rev)
  }catch(e){if(valid()){status(e?.message||'Storage unavailable · export a backup');if(blocked)toast(notice,'error',7000)}}
  finally{busy=false}
 }
 window.addEventListener('online',()=>schedule(50));
 window.addEventListener('offline',()=>{if(enabled())status('Offline · keep this device until synced')});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(100)});
 setInterval(()=>{if(!document.hidden&&enabled()&&!blocked&&!busy)run()},20000);
 return {schedule,panel,stop,enabled}
})();

const cloudTable='strigidex_device_v1';
const cloudKeys=['projects','refs','links','notes','tasks','searches','trash','views','cards','pages','history','runs','opportunities','deliverables','reviewers','read'];
function portable(v){
 const x={v:4};
 for(const k of cloudKeys){
  if(!Array.isArray(v[k]))throw Error('Incompatible workspace. Keep your local version.');
  x[k]=v[k];
 }
 x.refs=x.refs.map(({pdf,...r})=>r);
 x.profile=v.profile;x.model=v.model;
 return x
}
function cloudPanel(el){
 const panel=document.createElement('section');panel.className='card pad';panel.style.marginBottom='14px';
 $('.phead',el).after(panel);deviceSync.panel(panel);
 const intro='Personal account · device transfer';
 panel.innerHTML=`<h2>${intro}</h2><p class="t12 dim" style="margin:7px 0">${dual('Save here, then open the cloud copy on another device using the same account. Replaces the workspace after confirmation. PDFs and device settings stay local.','Simpan di sini, lalu buka salinan awan di perangkat lain dengan akun yang sama. Ruang kerja diganti setelah konfirmasi. PDF dan pengaturan tetap lokal.')}</p><div class="account"></div><p class="t12" role="status" style="margin:10px 0;overflow-wrap:anywhere"></p><div class="row wrap" id="transfer"></div>`;
 const status=panel.querySelector('[role=status]'),actions=panel.querySelector('#transfer'),account=panel.querySelector('.account');
 function action(label,fn,pri=false){
  const b=document.createElement('button');b.className='btn '+(pri?'pri':'sm');b.textContent=label;b.onclick=()=>run(fn);actions.append(b)
 }
 async function run(fn){
  if(cloudBusy)return;
  cloudBusy=true;panel.setAttribute('aria-busy','true');
  status.textContent=dual('Checking account…','Memeriksa akun…');
  try{await fn()}catch(e){status.textContent=navigator.onLine?(e.message||'Sync unavailable. Retry.'):'Offline. Your local workspace is still available.'}
  finally{cloudBusy=false;panel.removeAttribute('aria-busy')}
 }
 const backKey='beforeDeviceSync';
 async function draw(){
  actions.replaceChildren();account.replaceChildren();status.textContent='';
  if(!cloudUser){
   account.innerHTML=`<form style="display:grid;gap:9px;max-width:380px"><label>Email<input type="email" class="inp" required autocomplete="username"></label><label>Password<input type="password" class="inp" required autocomplete="current-password"></label><button class="btn pri">Connect account</button><a class="btn" href="https://signin.example.invalid/" target="_blank" rel="noopener">Register or open online</a></form>`;
   account.firstChild.onsubmit=e=>{e.preventDefault();run(async()=>{
    const [email,pw]=account.querySelectorAll('input');
    if(!cloudClient)cloudClient=(await getSDK()).createClient(authConfig.url,authConfig.key,{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:true}});
    const password=pw.value;pw.value='';
    const {data,error}=await cloudClient.auth.signInWithPassword({email:email.value.trim(),password});
    if(error||!data.user?.email_confirmed_at)throw Error('Check your email, password and verification status.');
    cloudUser=data.user;await draw();
   })};return
  }
  const id=cloudUser.id;
  account.textContent=cloudUser.email;
  account.style.overflowWrap='anywhere';
  const count=x=>x.projects.length+' projects · '+x.refs.length+' references · '+x.notes.length+' notes';
  const api=()=>cloudClient.from(cloudTable);
  async function read(cols){
   const {data,error}=await api().select(cols).eq('owner_id',id).maybeSingle();
   if(error)throw Error('Cannot read cloud copy. Check the connection or sign in again.');
   return data
  }
  async function refresh(){
   actions.replaceChildren();
   action(dual('Refresh','Muat ulang'),refresh);
   if(window.__TAURI__)action('Disconnect',async()=>{await cloudClient.auth.signOut({scope:'local'});cloudUser=null;await draw()});
   const backup=await sGet(backKey);
   if(backup&&backup.owner===id)action('Export local safety copy',async()=>dl('StrigideX-before-sync.json',JSON.stringify({app:'strigidex',version:4,data:backup.data}),'application/json'));
   const row=await read('revision,saved_at');
   const rev=row?.revision||0,base=lg('cloudBase.'+id);
   status.textContent=(row?'Cloud v'+rev+' · '+new Date(row.saved_at).toLocaleString()+(base!==rev?' · Review before replacing.':''):'No cloud copy yet.')+' This device · '+count(V);
   async function latest(){
    const live=await read('revision,payload,previous');
    if((live?.revision||0)!==rev)throw Error('Another device saved changes. Refresh before continuing.');
    return live
   }
   action(dual('Save to cloud','Simpan ke awan'),async()=>{
    const live=await latest(),payload=portable(V);
    if(new Blob([JSON.stringify(payload)]).size>10500000)throw Error('Workspace is too large for this transfer. Export a local backup.');
    if(!await confirmD('Save '+count(payload)+' to '+cloudUser.email+'? Includes notes, profile, searches and review history.'+(live?' This replaces cloud v'+rev+' ('+count(live.payload)+'). The prior version is kept until the next save.':''))){await refresh();return}
    const q=live?api().update({payload,revision:rev+1}).eq('owner_id',id).eq('revision',rev):api().insert({payload});
    const {data,error}=await q.select('revision').single();
    if(error||!data)throw Error('Save could not be confirmed. Refresh to check for changes before retrying.');
    ls('cloudBase.'+id,data.revision);await refresh();status.textContent='Saved to cloud v'+data.revision+' · '+count(payload)
   },!row||base===rev);
   async function openCloud(previous){
    const live=await latest(),remote=previous?live.previous:live.payload;
    if(!remote||remote.v!==4||!IDB)throw Error('Cannot load safely. Check browser storage.');
    const next=portable(remote);
    for(const k of cloudKeys)for(const item of next[k]){
     if(item?.id!=null&&/[<>"'\x00-\x1f]/.test(String(item.id)))throw Error('Unsupported record identifier.')
    }
    const attachments=new Map(V.refs.filter(r=>r.pdf).map(r=>[r.id,r.pdf]));
    for(const r of next.refs)if(attachments.has(r.id)){r.pdf=attachments.get(r.id);attachments.delete(r.id)}
    if(attachments.size)throw Error('Some attached papers are missing from this cloud copy. Keep the local version and reconcile your library first.');
    if(!await confirmD('Replace this device ('+count(V)+') with cloud v'+(previous?rev-1:rev)+' ('+count(next)+')? A safety copy of the current workspace will replace the prior safety copy.')){await refresh();return}
    clearTimeout(saveT);const original=V,updated={...V,...next,first:true};
    try{
     await new Promise((ok,fail)=>{const tx=IDB.transaction('kv','readwrite');tx.oncomplete=ok;tx.onabort=fail;const kv=tx.objectStore('kv');kv.put({owner:id,data:original},backKey);kv.put(updated,'vault')})
    }catch{save(true);throw Error('Local storage unavailable. Cloud copy was not applied.')}
    V=updated;dirtySave=false;idxDirty=true;ls('cloudBase.'+id,rev);location.hash='#/home';location.reload()
   }
   if(row)action(dual('Open cloud copy','Buka salinan awan'),()=>openCloud(false),base!==rev);
   if(rev>1)action('Previous version',()=>openCloud(true))
  }
  await refresh()
 }
 run(draw)
}

let accountScope='';
const authConfig={"url": "https://personal.example.invalid", "key": "REPLACE_PERSONAL_PUBLIC_KEY"};
let sdk;
function getSDK(){
 if(window.supabase)return Promise.resolve(window.supabase);
 return sdk ||= new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src='supabase.js';
 script.onload=()=>resolve(window.supabase);
 script.onerror=()=>{sdk=null;script.remove();reject(Error('Account service unavailable. Reconnect and retry.'))};
 document.head.append(script)
 });
}
async function startAccounts(){
 const {url,key}=authConfig;
 const redirectTo=location.origin+location.pathname;
 const splash=$('#splash'),box=$('.sp-in');
 const query=new URLSearchParams(location.search);
 let recovery=false,opened=false,hasAccount=false;
 let client;async function connect(){if(client)return;
 client=(await getSDK()).createClient(url,key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 client.auth.onAuthStateChange((event,session)=>{
 if(event==='PASSWORD_RECOVERY')recovery=true;
 if(opened&&(!session||session.user.id!==opened)){document.getElementById('app').hidden=true;location.reload()}
 });
 }
 async function enter(){
  hasAccount=true;const {data,error}=await client.auth.getUser();
  if(error||!data.user?.email_confirmed_at)throw Error('Verify your email, then sign in.');
  const id=data.user.id, claim='strigidex.v3.owner';
  if(!localStorage.getItem(claim)){
   if(!navigator.locks)throw Error('First setup requires a browser with Web Locks.');
   await navigator.locks.request(claim,async()=>{
    if(!localStorage.getItem(claim)){
     if(!confirm('Use this browser profile for '+data.user.email+'? Only continue if this is your own workspace.'))throw Error('Workspace linking canceled. Sign out to change users.');
     localStorage.setItem(claim,id);
    }
   });
  }
  accountScope=localStorage.getItem(claim)===id?'':id+'.';
  opened=id;cloudClient=client;cloudUser=data.user;
  const signout=document.createElement('button');signout.className='btn sm';signout.textContent='Sign out';
  signout.onclick=async()=>{
   signout.disabled=true;
   try{
    clearTimeout(saveT);
    if(IDB)await new Promise((res,rej)=>{const tx=IDB.transaction('kv','readwrite');tx.oncomplete=res;tx.onabort=rej;tx.objectStore('kv').put(V,'vault')});
    else if(!ls('vault',V))throw Error();
    const result=await client.auth.signOut({scope:'local'});if(result.error)throw result.error;location.reload();
   }catch{signout.disabled=false;toast('Could not finish saving or signing out. Export a backup and retry.','error')}
  };
  $('#displayPanel').append(signout);
  boot();
 }
 box.querySelector('.bar')?.remove();
 const form=document.createElement('form');
 form.style.cssText='display:grid;gap:10px;width:min(316px,85vw)';
 form.innerHTML='<label>Email<input type="email" class="inp" autocomplete="email" required></label><label>Password<input type="password" class="inp" minlength="12" autocomplete="current-password" required></label><button class="btn pri" value="login">Sign in</button><button class="btn" value="create">Register</button><button class="btn" value="google" formnovalidate>Continue with Google</button><button class="btn ghost" value="reset" formnovalidate>Reset password</button><button class="btn" value="update" formnovalidate>Save new password</button><button class="btn" value="cancel" formnovalidate>Sign out</button>';
 const [email,password]=form.querySelectorAll('input'),btns=[...form.querySelectorAll('button')];
 const google=form.querySelector('[value=google]'),cancel=form.querySelector('[value=cancel]');
 google.className='btn pri';form.prepend(google);form.className='accessCard';
 const emailFold=foldItems('Continue with email',[email.parentElement,password.parentElement,...btns.filter(b=>!['google','cancel'].includes(b.value))],null);
 box.append(form);const teamSite=document.createElement('a');teamSite.className='btn';teamSite.href='https://review.example.invalid/';teamSite.target='_blank';teamSite.rel='noopener';teamSite.textContent='Open Teams ↗';box.append(teamSite);installAction(box);splash.style.overflow='auto';form.style.display='none';
 const show=message=>{
 form.style.display='grid';spStat(message);
 email.parentElement.style.display=recovery?'none':'';
 email.required=!recovery;
 for(const b of btns){
 const visible=b===cancel?hasAccount:(b.value==='update')===recovery;
 b.style.display=visible?'':'none';b.disabled=!visible;
 }
 if(recovery){emailFold.open=true;emailFold.querySelector('summary').style.display='none';password.autocomplete='new-password'}
 else password.removeAttribute('minlength');
 };
 form.onsubmit=async e=>{
 e.preventDefault();const mode=recovery&&e.submitter?.value!=='cancel'?'update':e.submitter?.value||'login',creds={email:email.value.trim(),password:password.value};
 btns.forEach(b=>b.disabled=true);
 try{
 await connect();
 if(mode==='cancel'){await client.auth.signOut({scope:'local'});location.reload();return}
 if(mode==='google'){const r=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});if(r.error)throw r.error;return}
 if(mode==='reset'&&!email.reportValidity())return;if(mode==='create'&&password.value.length<12)return show('Use at least 12 characters to register.');
 if(mode==='update'&&!password.reportValidity())return;
 let r=mode==='update'?await client.auth.updateUser({password:password.value}):mode==='reset'?await client.auth.resetPasswordForEmail(creds.email,{redirectTo:redirectTo+'?recover=1'}):mode==='create'?await client.auth.signUp({...creds,options:{emailRedirectTo:redirectTo}}):await client.auth.signInWithPassword(creds);
 password.value='';if(r.error)throw r.error;
 if(mode==='reset'||mode==='create'&&!r.data.session)return show('Check your email on this browser.');
 await enter()
 }catch(err){show(err.message||'Check your connection and try again.')}finally{btns.forEach(b=>b.disabled=b.style.display==='none')}
 };
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();form.requestSubmit(form.querySelector(recovery?'[value=update]':'[value=login]'))}});
 if(!query.has('code')&&!localStorage.getItem('sb-'+new URL(url).hostname.split('.')[0]+'-auth-token'))return show('Sign in to your workspace');
 await connect();
 if(query.has('code')){
  history.replaceState(null,'',location.pathname);
  const r=await client.auth.exchangeCodeForSession(query.get('code'));
  if(r.error)return show('Link expired or opened in a different browser.');
  if(query.has('recover')||recovery){recovery=true;return show('Choose a new password.')}
 }
 const {data}=await client.auth.getSession();
 if(!data.session)return show('Sign in to your workspace');
 try{await enter()}catch(e){show(e.message)}
}

if(window.__TAURI__?.core)document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||!a.href.startsWith('https://'))return;
 e.preventDefault();window.__TAURI__.core.invoke('external',{url:a.href}).catch(()=>toast('Cannot open this link','warning'));
});
updates();
if(IS_WEB&&authConfig)startAccounts().catch(()=>spErr('Account service unavailable. Reconnect and retry.'));
else if(window.__TAURI__?.core&&!localStorage.getItem('sx.device.enrolled')){
 const box=$('.sp-in');box.querySelector('.bar')?.remove();
 spStat('Connect once to set up this device');
 const f=document.createElement('form');f.className='accessCard';
 f.style.cssText='display:grid;gap:12px;width:min(320px,86vw)';
 f.innerHTML='<label>Account<select class="inp"><option value="teams">Teams</option><option value="personal">Personal · existing account</option></select></label><label>Email<input class="inp" autocomplete="username" type="email" required></label><label>Password<input class="inp" type="password" autocomplete="current-password" required></label><button class="btn pri">Connect account</button><a class="btn" href="https://signin.example.invalid/">Register or reset online</a><small>Use a verified email and password. After setup, anyone with access to this OS profile can open the local vault offline.</small>';
 const mode=f.querySelector('select'),link=f.querySelector('a'),personal=link.href;
 mode.onchange=()=>{link.href=mode.value==='teams'?teamWeb:personal};mode.onchange();
 box.append(f);$('#splash').style.overflow='auto';
 f.onsubmit=async e=>{
 e.preventDefault();const [email,pw]=f.querySelectorAll('input'),btn=f.querySelector('button');
 btn.disabled=true;spStat('Checking account…');
 try{
 if(mode.value==='teams'){
 const secret=pw.value;pw.value='';await connectReview(email.value.trim(),secret);
 localStorage.setItem('sx.device.enrolled','1');f.remove();location.hash='#/teams';boot();return
 }
 if(!cloudClient)cloudClient=(await getSDK()).createClient(authConfig.url,authConfig.key,{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:true}});
 const password=pw.value;pw.value='';
 const {data,error}=await cloudClient.auth.signInWithPassword({email:email.value.trim(),password});
 if(error||!data.user?.email_confirmed_at)throw Error();
 localStorage.setItem('sx.device.enrolled','1');cloudUser=data.user;f.remove();boot();
 }catch{btn.disabled=false;spStat('Check your internet connection and verified email and password. Retry to continue.')}
 };
}else boot();
})();
