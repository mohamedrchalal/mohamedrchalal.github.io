let frame,mountedAt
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
 const still=reduce.matches&&projects[selected].nav==='gallery'
 if(still)page.className='pending'
 page.onload=()=>{
  if(page!==frame)return
  const doc=page.contentDocument
  // The embedded still is available at load, even on a cold shader compile.
  if(still)page.classList.remove('pending')
  if(!still||doc.querySelector('[data-settled]'))ready(page)
  if(document.activeElement!==document.body&&document.activeElement!==page)return
  const entry=doc.querySelector('#ptitle,.night')||doc.querySelector('#stage')
  if(entry){entry.tabIndex=-1;entry.focus({preventScroll:true})}
 }
 frame.srcdoc=pages[selected]
 essay.prepend(frame)
 if(document.activeElement!==$('.next'))frame.focus({preventScroll:true})
}
function ready(page){
 page.dataset.ready='true'
 page.classList.remove('pending')
}
function nextPage(){
 if(mode!=='page')return
 unmount();clickSound();selected=other(selected+1);position=selected;detail()
}
addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow)return
 if(e.data==='stillpoint:back')home()
 if(e.data==='stillpoint:settled')ready(frame)
})
