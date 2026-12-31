from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu'])
 t=b.new_page(viewport={'width':1200,'height':630})
 t.goto((root/'shared/card.html').as_uri())
 t.screenshot(path=root/'online/share.png')
 t.set_viewport_size(dict(width=360,height=740))
 t.goto((root/'online/index.html').as_uri())
 t.set_default_timeout(5000)
 t.click('.install34 summary')
 assert t.locator('.install34 p').is_visible()
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.click('.install34 summary')
 t.evaluate("""()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>window.invoked=true;e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e)}""")
 t.click('.install34 summary')
 assert t.evaluate('window.invoked')
 assert t.is_hidden('.install34')
 print('PASS install help, simulated install prompt, 360px width')

