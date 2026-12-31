function mobileBrief(){
 const limit=new Date();limit.setHours(24,0,0,0);
 const tasks=V.tasks.filter(x=>!x.done&&x.due&&x.due<+limit&&proj(x.projectId)).sort((a,b)=>a.due-b.due);
 const open=new Map();
 for(const l of V.links)if(l.status==='unscreened')open.set(l.projectId,(open.get(l.projectId)||0)+1);
 const queue=V.projects.filter(p=>open.has(p.id));
 const recents=[...V.projects].sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));
 const link=(href,icon,label,sub)=>`<a href="#/${esc(href)}">${ic(icon,17)}<span>${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</span>${ic('cr',15)}</a>`;
 const section=(title,n,body)=>`<section><h2>${esc(title)}<span>${n}</span></h2>${body}</section>`;
 return section(dual('To screen','Perlu disaring'),queue.reduce((n,p)=>n+open.get(p.id),0),queue.slice(0,2).map(p=>link('screening/'+p.id,'checksq',p.name,open.get(p.id)+' '+t('pending'))).join('')||link('discover','search',t('findLit'),dual('Queue clear','Antrean kosong')))+
 section(dual('Due today & overdue','Hari ini & terlewat'),tasks.length,tasks.slice(0,3).map(x=>link('project/'+x.projectId+'?tab=tasks','cal',x.title,fmtD(x.due))).join('')||link('calendar','cal',dual('No tasks due','Tidak ada tenggat'),t('calendar')))+
 section(dual('Recent projects','Proyek terbaru'),recents.length,recents.slice(0,3).map(p=>link('project/'+p.id,'grid',p.name,fmtD(p.updatedAt||p.createdAt))).join('')||link('projects','grid',t('projects'),''))
}
