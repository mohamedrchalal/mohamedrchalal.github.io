let frame,mountedAt
const pages=[]
// Called by the scripts at the end of the file, as each project arrives.
function deliver(n,html){
 pages[n]=html
 if(frame&&n===selected)frame.srcdoc=html
}
function prepare(){
 essay.className='essay '+projects[selected].nav
 const nextName=projects[other(selected+1)].name
 $('.next b').textContent=nextName
 $('.next').setAttribute('aria-label','Next · '+nextName)
}
function unmount(){
 frame?.remove()
 frame=null
 card.classList.remove('inside')
}
function detail(){
 const direct=mode!=='rise'
 mountedAt=performance.now()
 mode='page';flying=false;shot=duration;hush();updateSound()
 canvas.style.opacity='0';controls.hidden=true;essay.hidden=false
 essay.inert=false;essay.style.opacity='1';essay.style.transform='none'
 prepare()
 if(!direct)paintFilm()
 else canvas.style.opacity='1'
 card.classList.add('inside')
 frame=document.createElement('iframe')
 frame.title=projects[selected].name
 frame.allowFullscreen=true
 const page=frame
 // The previous picture stays in place until the destination has a usable frame.
 // On a slow connection the page itself may still be on its way.
 const late=!pages[selected]
 const still=reduce.matches&&projects[selected].nav==='gallery'
 if(still||late)page.className='pending'
 if(late)paintFilm()
 page.onload=()=>{
  if(page!==frame||!page.srcdoc)return
  const doc=page.contentDocument
  // The embedded still is available at load, even on a cold shader compile.
  if(still)page.classList.remove('pending')
  if(!still||doc.querySelector('[data-settled]'))ready(page)
  if(document.activeElement!==document.body&&document.activeElement!==page)return
  const entry=doc.querySelector('#ptitle,.night')||doc.querySelector('#stage')
  if(entry){entry.tabIndex=-1;entry.focus({preventScroll:true})}
 }
 if(!late)frame.srcdoc=pages[selected]
 essay.prepend(frame)
 if(document.activeElement!==$('.next'))frame.focus({preventScroll:true})
}
function ready(page){
 page.dataset.ready='true'
 page.classList.remove('pending')
}
function show(n){
 unmount();clickSound();selected=position=n;record(projects[n]);detail()
}
function nextPage(){
 if(mode==='page')show(other(selected+1))
}
// Every project has an address, so Back, Forward and shared links work.
const title=document.title
function record(project){
 document.title=project?project.name+' · Mohamed Chalal':title
 if(location.hash.slice(1)!==(project?.id||''))history.pushState(null,'',project?'#'+project.id:location.pathname+location.search)
}
function back(e){
 home(e);record()
}
// The address has changed already, so nothing is recorded here.
function follow(){
 const n=projects.findIndex(p=>p.id===location.hash.slice(1))
 if(n<0||mode==='rise')home()
 if(n<0)document.title=title
 else if(mode!=='page')launch(n,handle,true)
 else if(n!==selected)show(n)
}
addEventListener('popstate',follow)
addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow)return
 if(e.data==='stillpoint:back')back()
 if(e.data==='stillpoint:settled')ready(frame)
})
