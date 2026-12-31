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
 const enabled=()=>identity()&&lg(key)===identity().id;
 function schedule(delay=1300){
  if(!enabled()||blocked||paused)return;
  clearTimeout(timeout);timeout=setTimeout(()=>run(),delay)
 }
 function stop(){epoch++;paused=true;clearTimeout(timeout);ls(key,null);blocked=false;status('Off on this device');buttons()}
 function buttons(){
  document.querySelectorAll('[data-pair-toggle]').forEach(b=>b.textContent=enabled()?'Turn off automatic sync':'Enable automatic sync')
 }
 function panel(host){
  const user=identity();if(!user)return;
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
  busy=true;const user=identity(),id=user.id,gen=epoch,api=()=>connection().from(cloudTable);
  const valid=()=>enabled()&&identity()===user&&gen===epoch;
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
