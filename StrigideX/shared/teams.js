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
 teamIdentity=data.user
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
 const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;
 teamIdentity=null;if(alive)rerender()
 });
 const go=r=>location.hash='#/teams?room='+r;
 if(!room){
 main.innerHTML=`<div class="card pad"><h2>Start a shared review</h2><p>Screen together with private votes. Your personal library stays separate.</p>
 <form id="newRoom" class="row wrap"><input class="inp" style="flex:1;min-width:140px" required maxlength="150" placeholder="Review title" aria-label="Review title"><button class="btn pri">Create review</button></form>
 <form id="enterRoom" class="row wrap" style="margin-top:12px"><input class="inp" style="flex:1;min-width:140px" required placeholder="One-time invite code" aria-label="Invite code"><button class="btn">Join review</button></form></div>
 <div id="myRooms" style="margin-top:16px"></div>`;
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
channel.subscribe(s=>{live=s==='SUBSCRIBED';if(live)sync()});
addEventListener('online',resume);document.addEventListener('visibilitychange',resume);
timer=setInterval(()=>{if(live&&Date.now()-lastRefresh<85000)return;resume()},30000);refresh()
}};



