from pathlib import Path
exec(Path(__file__).with_name('transfer.py').read_text().split('with sync_playwright()')[0])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu'])
 t=b.new_page(viewport=dict(width=1440,height=960),reduced_motion='reduce')
 t.set_default_timeout(8000)
 t.on('pageerror',lambda e:print('ERROR',e))
 t.add_init_script("window.__TAURI__={}")
 src=(ROOT/'desktop/ui/client.js').read_text()
 t.route('**/client.js',lambda r:r.fulfill(content_type='text/javascript',body=src.replace('function boot(){','window.test={parseNBIB,addRefs,strixAnswer,get vault(){return V}};function boot(){')))
 t.goto((ROOT/'desktop/ui/index.html').as_uri())
 t.get_by_text('Load examples',exact=True).click()
 t.wait_for_timeout(650)
 result=t.evaluate(r"""()=>{
 const {vault:v,parseNBIB,addRefs,strixAnswer}=window.test;
 const parsed=parseNBIB('PMID- 00000000\nTI  - Test fixture\n      wrapped\nAB  - uniquetest evidence.\nFAU - Fictional');
 if(parsed[0].title!=='Test fixture wrapped'||addRefs(parsed).added!==1||addRefs(parsed).skipped!==1||!strixAnswer('evidence uniquetest').html.includes('uniquetest evidence.'))return false;
 const pid=v.projects[0].id;
 v.links=[];v.refs=[];
 for(let i=0;i<10000;i++){
 const id='fixture'+i;
 v.refs.push({id,title:'Test fixture '+i,authors:[],tags:[],abstract:'',providers:[]});
 v.links.push({id:pid+':'+id,refId:id,projectId:pid,status:'unscreened',addedAt:i,votes:{},history:[]})
 }
 v.settings.blind=false;v.settings.rank=true;
 location.hash='#/screening/'+pid;return true
 }""")
 assert result
 t.wait_for_selector('#dI')
 assert t.locator('.queue [data-fc]').count()==60
 t.click('[aria-label="Next queue page"]')
 assert t.locator('.queue [data-fc]').first.inner_text().startswith('Test fixture 60')
 init=t.evaluate('JSON.stringify(test.vault.model)')
 t.focus('#dI')
 t.keyboard.press('i')
 t.wait_for_selector('#dU')
 assert init!=t.evaluate('JSON.stringify(test.vault.model)')
 t.keyboard.press('u')
 t.wait_for_timeout(350)
 assert init==t.evaluate('JSON.stringify(test.vault.model)')
 print('PASS NBIB, duplicate skip, local excerpt, 10000 references, page navigation, include and undo model')
