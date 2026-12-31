"""Generate Tauri and web assets."""
from pair import pair,team_build
from pathlib import Path
import hashlib,shutil,sys,json
root=Path(__file__).resolve().parent
src=root/'shared'
def build(target):
 web=target=='web'
 assert target in ('desktop','web')
 out=root/('online' if web else 'desktop/ui')
 out.mkdir(parents=True,exist_ok=True)
 html=(src/'index.html').read_text().replace('</style>',(src/'mobile.css').read_text()+'\n</style>',1)
 if not web:
  html='\n'.join(l for l in html.split('\n') if 'http-equiv="Content-Security-Policy"' not in l)
  html=html[:html.index('<link rel="manifest"')]+html[html.index('</head>'):]
 js=(src/'client.js').read_text().replace('/*WEB_FLAG*/true',str(web).lower()).replace('/*HOME_MODULE*/',(src/'home.js').read_text())
 js=js.replace('/*TEAMS_MODULE*/',(src/'teams.js').read_text())
 js=js.replace("/*INSTALL*/",(src/'install.js').read_text())
 js=pair(js)
 if web:
  # Keep the login entry independent of workspace initialization and storage.
  html=html.replace('"client.js"','"login.js"')
  def part(a,b):return js[js.index(a):js.index(b,js.index(a))]
  boot=part('  accountScope=localStorage','  boot();')
  auth=part('const authConfig=', 'if(window.__TAURI__?.core)document')
  auth=auth.replace(boot+'  boot();',"""  opened=id;
  spStat('Opening workspace…');
  const script=document.createElement('script');
  script.src='client.js';
  script.onerror=()=>spErr('Reconnect and retry loading the workspace.');
  script.onload=()=>{const launch=window.launchWorkspace;delete window.launchWorkspace;
   if(launch&&client&&opened===id)launch(client,data,id,claim);else spErr('Retry opening this workspace.')};
  document.head.append(script);""")
  entry="(()=>{const IS_WEB=true,$=s=>document.querySelector(s);"+(src/'install.js').read_text()+part('function foldItems','function compactNav')+part('function spStat','function dropInit')+auth+"startAccounts().catch(()=>spErr('Reconnect and retry sign-in.'));})();"
  js=js[:js.index('async function startAccounts')]+'updates();window.launchWorkspace=(client,data,id,claim)=>{'+boot.replace('opened=id;','')+'boot()};})();'
  js=js.replace((src/'install.js').read_text(), 'const installAction=window.installWorkspace;')
  (out/'login.js').write_text(entry.replace('startAccounts().catch','window.installWorkspace=installAction;startAccounts().catch'))
 assert js.count('const IS_WEB=')==1
 for name,data in [('client.js',js),('index.html',html)]:
  (out/name).write_bytes(data.encode())
 shutil.copyfile(src/'supabase.js',out/'supabase.js')
 if web:
  files=['login.js','index.html','client.js','supabase.js','icon.svg','manifest.webmanifest','mask.png','pwa192.png','pwa512.png']
  worker=(src/'worker.js').read_text()
  h=hashlib.sha256(worker.encode())
  for f in files:h.update(f.encode()+hashlib.sha256((out/f).read_bytes()).digest())
  key='sx3-cloud-'+h.hexdigest()[:20]
  (out/'sw.js').write_text("const key='"+key+"',local="+json.dumps(['./']+['./'+f for f in files])+";\n"+worker)
  print(key)
for target in sys.argv[1:] or ['desktop','web']:build(target)
team_build()
