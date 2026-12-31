from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,json
base=Path(__file__).resolve().parents[1]
root=Path(sys.argv[1]) if len(sys.argv)>1 else base
out=base/'evidence'/('before' if root!=base else 'after')
out.mkdir(parents=True,exist_ok=True)
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--disable-gpu'])
 t=b.new_page(has_touch=True,viewport=dict(width=360,height=740),reduced_motion='reduce')
 t.set_default_timeout(5000)
 t.add_init_script('window.__TAURI__={}')
 t.on('pageerror',lambda e:print('ERROR',e))
 t.goto((root/'desktop/ui/index.html').resolve().as_uri())
 t.get_by_text('Load examples',exact=True).click()
 for w,h in [(320,640),(360,740),(390,844),(768,1024),(820,1080),(1024,768),(1440,900),(740,360)]:
  t.set_viewport_size(dict(width=w,height=h));t.wait_for_timeout(320)
  for route in ['home','projects','screening','library','discover','settings','notebook','calendar','vault','atlas','launchpad','help','profile','trash','network','opportunities','cards']:
   t.evaluate("location.hash='#/"+route+"'");t.wait_for_timeout(170)
   report=t.evaluate("""()=>{
    const show=e=>{let r=e.getBoundingClientRect();return r.width&&r.height&&r.x<innerWidth&&r.y<innerHeight&&r.bottom>0&&r.right>0&&getComputedStyle(e).visibility!='hidden'&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
    const items=[...document.querySelectorAll('button,a[href],summary,input:not([type=hidden]),select,textarea,[role=button]')].filter(show)
    const hint=e=>e.id||e.className||e.outerHTML.slice(0,75)
    return {count:items.length,small:items.filter(e=>{let r=e.getBoundingClientRect();return r.width<43.95||r.height<43.95}).map(hint),
    missing:items.filter(e=>!(e.innerText.trim()||e.title||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.placeholder||e.labels?.length||e.querySelector('img[alt]'))).map(hint),
    overflow:Math.max(0,center.scrollWidth-center.clientWidth,document.documentElement.scrollWidth-innerWidth,document.querySelector('.top').scrollWidth-innerWidth),
    error:!!document.querySelector('#erR')}
   }""")
   results.append(dict(width=w,page=route,**report))
   if route in ['home','projects']:
    t.screenshot(path=out/(str(w)+'-'+route+'.png'))
    print(w,route,report,flush=True)
  (out/'audit.json').write_text(json.dumps(results,indent=1))
 t.set_viewport_size(dict(width=1440,height=900))
 t.evaluate("location.hash='#/home'");t.wait_for_timeout(600)
 assert t.evaluate("document.documentElement.dataset.motion==='off'")
 t.focus('#hmNew')
 t.keyboard.press('Tab')
 assert t.evaluate("document.activeElement!==document.body")
 t.focus('#hmNew');t.keyboard.press('Enter');t.wait_for_selector('.mwrap')
 t.keyboard.press('Escape');t.wait_for_selector('.mwrap',state='hidden')
 print('PASS keyboard project dialog & reduced motion')
 print('issues',[(r['width'],r['page'],r['overflow'],r['missing']) for r in results if r['overflow'] or r['missing'] or r['error']][:20])
