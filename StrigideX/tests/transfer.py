from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools,os,time,json
from urllib.parse import urlsplit
row=[]
user=dict(id='11111111-1111-4111-8111-111111111111',email='fixture@example.invalid',email_confirmed_at='2026-01-01T00:00:00Z',user_metadata={},app_metadata={},aud='authenticated')
def serve(r):
 q=r.request;path=urlsplit(q.url).path
 if path.endswith('token'):data=dict(access_token='testtoken',refresh_token='testrefresh',token_type='bearer',expires_in=3600,user=user)
 elif path.endswith('user'):data=user
 elif path.endswith('/strigidex_device_v1'):
  if q.method=='POST':row.append(dict(payload=q.post_data_json['payload'],revision=1,saved_at='2026-01-01T00:00:00Z'))
  data=row if q.method=='GET' else row[0]
 else:return r.abort()
 r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--disable-gpu'])
 for i in range(2):
  path=[ROOT/'desktop/ui',ROOT/'online'][i]
  server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=path))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  t=b.new_page(viewport={'width':390 if i else 1350,'height':800},service_workers='block')
  t.set_default_timeout(4500)
  t.on('pageerror',lambda e: print('ERROR',str(e)[:120]))
  t.on('dialog',lambda d:d.accept())
  t.route('https://**/*',serve)
  if not i:t.add_init_script("window.__TAURI__={}")
  t.goto('http://127.0.0.1:'+str(server.server_port)+'/')
  if not i:
   t.get_by_text('Load examples',exact=True).click()
   t.wait_for_timeout(500)
   t.evaluate("location.hash='#/vault'")
   target='.account'
  else:
   t.click('#splash summary')
   assert not t.evaluate('indexedDB.databases().then(x=>x.length)')
   target='#splash'
  t.fill(target+' input[type=email]',user['email']);t.fill(target+' input[type=password]','fictional-test-only')
  t.click(target+(' [value=login]' if i else ' button'))
  t.wait_for_timeout(850)
  print(t.locator('body').inner_text()[-220:])
  t.get_by_text('Open cloud copy' if i else 'Save to cloud',exact=True).click()
  t.locator('.mfoot button').last.click()
  t.wait_for_timeout(950)
  assert len(row[0]['payload']['projects'])==2
  if i:
   t.evaluate("location.hash='#/projects'")
   t.wait_for_timeout(550)
   assert t.locator('#center a[href^="#/project/"]').count()==2
 print('PASS desktop to phone browser profiles via intercepted test API')

