let offerInstall;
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
