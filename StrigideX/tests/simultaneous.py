from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import expect
import re
import threading,functools,os
root=Path(__file__).resolve().parents[1]
user=dict(id='11111111-1111-4111-8111-111111111111',email='test@example.invalid',email_confirmed_at='2026-01-01T00:00:00Z',user_metadata={},app_metadata={},aud='authenticated')
rows=[]
def route(r):
 q=r.request;url=urlsplit(q.url);name=url.path.split('/')[-1]
 assert url.hostname=='teams.example.invalid',url.hostname
 if name=='token':data=dict(access_token='test',refresh_token='fixture',token_type='bearer',expires_in=3600,user=user)
 elif name=='user':data=user
 elif name=='strigidex_device_v1':
  if q.method=='GET':data=rows
  else:
   if q.method=='POST':assert not rows
   else:assert parse_qs(url.query)['revision']==['eq.'+str(rows[0]['revision'])]
   data=dict(payload=q.post_data_json['payload'],revision=q.post_data_json.get('revision',1),saved_at='2026-01-01T00:00:00Z')
   rows[:]=[data]
 elif name=='sx_rooms':data=[]
 else:data={}
 r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 pages=[];errors=[]
 for i,path in enumerate(['desktop/ui','teams-service/online']):
  server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=root/path))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  t=b.new_page(viewport=dict(width=1280 if not i else 390,height=800),service_workers='block')
  pages.append(t);t.set_default_timeout(6000);t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('dialog',lambda d:d.accept());t.route('https://**/*',route)
  # Only the test harness exposes local saved records for deterministic editing.
  t.route('**/client.js',lambda r:r.fulfill(content_type='text/javascript',body=(root/path/'client.js').read_text().replace('finish();maintenance();','window.records=()=>V.notes;window.commit=()=>save(true);finish();maintenance();')))
  if not i:t.add_init_script('window.__TAURI__={core:{}}')
  t.goto('http://127.0.0.1:'+str(server.server_port)+'/')
  if i:t.click('#splash summary')
  t.fill('#splash input[type=email]',user['email']);t.fill('#splash input[type=password]','fixture123456');t.click('[value=login]' if i else '#splash form button')
  t.wait_for_selector('[data-pair-toggle]')
  if not i:t.evaluate("records().push({id:'a',body:'one'});commit()")
  t.click('[data-pair-toggle]')
  t.wait_for_timeout(700);print(i,t.inner_text('[data-pair-status]'),errors,flush=True)
  assert t.evaluate("records()[0]?.body")=='one'
 a,c=pages
 def check(t):
  t.click('[data-check]');expect(t.locator('[data-pair-status]')).to_contain_text(re.compile('Synced|Conflict'),timeout=10000);print(t.inner_text('[data-pair-status]'),flush=True)
 c.context.set_offline(True)
 c.evaluate("records().push({id:'b',body:'offline'});commit()")
 a.evaluate("records()[0].body='edited';commit()")
 check(a);c.context.set_offline(False);c.wait_for_timeout(900);check(a)
 for t in pages:assert t.evaluate('records().map(n=>n.body).sort()')==['edited','offline']
 print('PASS simultaneous independent changes, reconnect, two-way sync')
 for t,val in zip(pages,['left','right']):t.evaluate("v=>{records()[0].body=v;commit()}",val)
 check(a);check(c)
 expect(c.locator('[data-pair-status]')).to_contain_text('Conflict');assert 'Conflict' in c.inner_text('[data-pair-status]')
 assert c.evaluate('records()[0].body')=='right' and rows[0]['payload']['notes'][0]['body']=='left'
 c.click('[data-choice=remote]');c.wait_for_timeout(600)
 assert c.evaluate('records()[0].body')=='left'
 assert not errors,errors
 print('PASS conflict, preserved both copies and explicit resolution')
