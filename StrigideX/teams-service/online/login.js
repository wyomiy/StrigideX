(()=>{const IS_WEB=true,$=s=>document.querySelector(s);let offerInstall;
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
function spStat(x){const e=$('#spStat');if(e)e.textContent=x;}
function spErr(m){const s=$('#splash');s.classList.add('err');spStat(m);
const r=$('#spRetry');r.classList.remove('hidden');r.onclick=()=>location.reload();}
const authConfig={"url": "https://teams.example.invalid", "key": "REPLACE_TEAMS_PUBLIC_KEY"};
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
 const redirectTo='https://review.example.invalid/';
 const splash=$('#splash'),box=$('.sp-in');
 const query=new URLSearchParams(location.search);
 if(query.has('code')||query.has('error'))history.replaceState(null,'',location.pathname);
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
  opened=id;
  spStat('Opening workspace…');
  const script=document.createElement('script');
  script.src='client.js';
  script.onerror=()=>spErr('Reconnect and retry loading the workspace.');
  script.onload=()=>{const launch=window.launchWorkspace;delete window.launchWorkspace;
   if(launch&&client&&opened===id)launch(client,data,id,claim);else spErr('Retry opening this workspace.')};
  document.head.append(script);
 }
 box.querySelector('.bar')?.remove();
 const form=document.createElement('form');
 form.style.cssText='display:grid;gap:10px;width:min(316px,85vw)';
 form.innerHTML='<label>Email<input type="email" class="inp" autocomplete="email" required></label><label>Password<input type="password" class="inp" minlength="12" autocomplete="current-password" required></label><button class="btn pri" value="login">Sign in</button><button class="btn" value="create">Register</button><button class="btn" value="google" formnovalidate>Continue with Google</button><button class="btn ghost" value="reset" formnovalidate>Reset password</button><button class="btn ghost" value="resend" formnovalidate>Resend verification</button><button class="btn" value="update" formnovalidate>Save new password</button><button class="btn" value="cancel" formnovalidate>Sign out</button>';
 const [email,password]=form.querySelectorAll('input'),btns=[...form.querySelectorAll('button')];
 const google=form.querySelector('[value=google]'),cancel=form.querySelector('[value=cancel]');
 let googleEnabled=false;
 google.hidden=true;
 fetch(url+'/auth/v1/settings',{headers:{apikey:key}}).then(r=>r.json()).then(x=>{googleEnabled=x.external?.google===true;google.hidden=!googleEnabled;google.disabled=!googleEnabled;google.style.display=googleEnabled&&!recovery?'':'none'}).catch(()=>{});
 google.className='btn pri';form.prepend(google);form.className='accessCard';
 const emailFold=foldItems('Continue with email',[email.parentElement,password.parentElement,...btns.filter(b=>!['google','cancel'].includes(b.value))],null);
 box.append(form);installAction(box);splash.style.overflow='auto';form.style.display='none';
 const show=message=>{
 form.style.display='grid';spStat(message);
 email.parentElement.style.display=recovery?'none':'';
 email.required=!recovery;
 for(const b of btns){
 const visible=b===google?googleEnabled&&!recovery:b===cancel?hasAccount:(b.value==='update')===recovery;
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
 if(['reset','resend'].includes(mode)&&!email.reportValidity())return;
 if(mode==='resend'){const {error}=await client.auth.resend({type:'signup',email:creds.email,options:{emailRedirectTo:redirectTo}});if(error)throw error;return show('Check your inbox. Open the latest link in this browser.')}if(mode==='create'&&password.value.length<12)return show('Use at least 12 characters to register.');
 if(mode==='update'&&!password.reportValidity())return;
 let r=mode==='update'?await client.auth.updateUser({password:password.value}):mode==='reset'?await client.auth.resetPasswordForEmail(creds.email,{redirectTo:redirectTo+'?recover=1'}):mode==='create'?await client.auth.signUp({...creds,options:{emailRedirectTo:redirectTo}}):await client.auth.signInWithPassword(creds);
 password.value='';if(r.error)throw r.error;
 if(mode==='reset'||mode==='create'&&!r.data.session)return show('Check your email on this browser.');
 await enter()
 }catch(err){show(err.message||'Check your connection and try again.')}finally{btns.forEach(b=>b.disabled=b.style.display==='none')}
 };
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();form.requestSubmit(form.querySelector(recovery?'[value=update]':'[value=login]'))}});
 if(query.has('error'))return show('This link expired or was already used. Request another email and open it in this browser.');
 if(!query.has('code')&&!localStorage.getItem('sb-'+new URL(url).hostname.split('.')[0]+'-auth-token'))return show('Sign in to your workspace');
 await connect();
 if(query.has('code')){
  history.replaceState(null,'',location.pathname);
  const r=await client.auth.exchangeCodeForSession(query.get('code'));
  if(r.error)return show('Link expired, already used or opened on another device. Request a new link in this browser.');
  if(query.has('recover')||recovery){recovery=true;return show('Choose a new password.')}
 }
 const {data}=await client.auth.getSession();
 if(!data.session)return show('Sign in to your workspace');
 try{await enter()}catch(e){show(e.message)}
}

window.installWorkspace=installAction;startAccounts().catch(()=>spErr('Reconnect and retry sign-in.'));})();