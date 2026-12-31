from pathlib import Path
import hashlib,re
def pair(js,teams=False):
 device=(Path(__file__).parent/'shared/device.js').read_text()
 device=device.replace('identity()', '(cloudUser)' if teams else '(teamIdentity)').replace('connection()', 'cloudClient' if teams else 'teamConnection')
 js=js.replace('let cloudClient,cloudUser,cloudBusy=false;', 'let cloudClient,cloudUser,cloudBusy=false;\n'+device)
 js=js.replace('  pulseSave()', '  pulseSave();deviceSync.schedule()').replace('finish();maintenance();','finish();maintenance();deviceSync.schedule(500);')
 js=js.replace(" const go=r=>location.hash=", " const go=r=>location.hash=")
 js=js.replace(" for(const [selector,rpc,key]", " deviceSync.panel(main);\n for(const [selector,rpc,key]")
 js=js.replace("$('.phead',el).after(panel);","$('.phead',el).after(panel);deviceSync.panel(panel);")
 js=js.replace('STRIGIDEX 3.4.1','STRIGIDEX 3.5.1')
 js=js.replace("if(V&&e.target.closest('#app')","if(V&&!e.target.closest('#teamPage,.account')&&e.target.closest('#app')")
 js=js.replace('teamIdentity=data.user','teamIdentity=data.user;deviceSync.schedule(500)')
 js=js.replace("const {error}=await db.auth.signOut", "deviceSync.stop();const {error}=await db.auth.signOut")
 js=js.replace("channel.subscribe(s=>{live=s==='SUBSCRIBED';if(live)sync()});","channel.subscribe(s=>{if(!alive)return;live=s==='SUBSCRIBED';if(live)sync();else status('Live connection interrupted · checking for changes every 12 seconds')});")
 js=js.replace('lastRefresh<85000','lastRefresh<55000').replace('return;resume()},30000)','return;resume()},12000)')
 if teams:
  js=js.replace("async function latest(){","async function latest(){if(deviceSync.enabled())throw Error('Turn off automatic sync before manual transfer.');")
 return js
def team_build():
 root=Path(__file__).parent/'teams-service'
 js=pair((root/'base.js').read_text(),True)
 (root/'online/client.js').write_text(js)
 p=root/'online/sw.js'
 p.write_text(re.sub('sx3-cloud-[a-f0-9]+','sx3-cloud-'+hashlib.sha256(js.encode()).hexdigest()[:20],p.read_text()))
