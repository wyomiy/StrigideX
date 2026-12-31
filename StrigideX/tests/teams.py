from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit
import os,threading,functools
root=Path(__file__).resolve().parents[1]/'online'
a='11111111-1111-4111-8111-111111111111'
b='22222222-2222-4222-8222-222222222222'
room='33333333-3333-4333-8333-333333333333'
u=dict(id=a,email='owner@example.invalid',user_metadata={},app_metadata={},email_confirmed_at='2026-01-01T00:00:00Z',aud='authenticated')
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 for w in [360,1440,1280]:
  if w==1280:
   root=root.parent/'desktop/ui';server.RequestHandlerClass=functools.partial(SimpleHTTPRequestHandler,directory=root)
  calls=[];errors=[]
  data={'token':dict(user=u,access_token='fixture',refresh_token='fixture',expires_in=3600,token_type='bearer'),'user':u,'settings':dict(external=dict(google=False)),'sx_chat':[],'sx_records':[dict(id=b,title='Test record',abstract='Inert test only',doi='')],'sx_votes':[],'sx_reveals':[],'sx_members':[dict(person=a,role='owner',room=room),dict(person=b,role='reviewer',room=room)]}
  def reply(r):
   req=r.request;calls.append(req.url);name=urlsplit(req.url).path.split('/')[-1]
   h={'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'Content-Range','Content-Range':'0-0/1'}
   if name=='sx_rooms':
    v=dict(id=room,title='Fixture')
    return r.fulfill(json=v if 'id=eq' in req.url else [v],headers=h)
   if req.method=='POST' and name.startswith('sx_'):
    data[name].append(dict(**req.post_data_json,author=a,reviewer=a,created='2026-01-01T00:00:00Z'))
    return r.fulfill(status=201,headers=h)
   r.fulfill(json=data.get(name,{}),headers=h)
  t=browser.new_page(viewport=dict(width=w,height=800),service_workers='block')
  t.set_default_timeout(4800)
  t.route('https://**/*',reply)
  t.route_web_socket('wss://**/*',lambda ws:None)
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('dialog',lambda d:d.accept())
  if w==1440:
   t.route('**/client.js',lambda r:r.fulfill(content_type='text/javascript',body=(root/'client.js').read_text().replace('function incoming({new:m})','window.fixture=incoming;function incoming({new:m})')))
  if w==1280:
   t.add_init_script('window.__TAURI__={core:{}}')
   t.goto(url)
   t.fill('#splash input[type=email]',u['email']);t.fill('#splash input[type=password]','fixture123456');t.click('#splash form button')
  else:
   t.goto(url)
   t.click('#splash summary');t.fill('#splash input[type=email]',u['email'])
   t.fill('#splash input[type=password]','fixture123456');t.click('[value=login]')
   t.wait_for_selector('#transfer')
   if w==360:
    t.click('#moMore');t.get_by_text('Team reviews',exact=True).filter(visible=True).first.click()
   else:
    t.evaluate("location.hash='#/home'")
    t.click('#center a[href="#/teams"]')
   t.fill('#center .card form input[type=email]',u['email']);t.fill('#center .card form input[type=password]','fixture123456');t.click('#center .card form button')
  t.wait_for_selector('#myRooms a')
  assert any('jytjwrlhymmjklorxgst' in x and 'token' in x for x in calls)
  t.click('#myRooms a');t.wait_for_selector('#teamVote')
  t.context.set_offline(True);t.fill('#sendTeam textarea','offline draft');t.click('#sendTeam button');t.wait_for_timeout(450)
  assert not data['sx_chat']
  t.context.set_offline(False);t.wait_for_selector('#messages p')
  t.click('#teamVote [value=include]');t.wait_for_timeout(800)
  assert len(data['sx_chat'])==len(data['sx_votes'])==1
  assert 'You · include' in t.inner_text('#paper')
  if w==1440:
   n=len(calls)
   t.evaluate("""room=>{for(let i=0;i<100;i++){let m={id:String(i),room,author:'other',created:new Date(Date.now()+i).toISOString(),body:'<b>test</b>'};fixture({new:m});fixture({new:m})}}""",room)
   t.wait_for_timeout(350)
   assert len(calls)==n and t.locator('#messages p').count()==40 and not t.locator('#messages b').count()
   print('PASS 100 synthetic incoming messages with duplicate delivery, 40 visible, 0 new requests')
  assert all('jytjwrlhymmjklorxgst' in x for x in calls if '/rest/v1/sx_' in x)
  assert not errors,errors
  print('PASS intercepted sign-in, room, offline chat, reconnect, vote at',w)
  t.close()
