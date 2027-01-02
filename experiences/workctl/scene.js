// One clock draws every moment of the story, so it can pause, replay, or stand still at a step.
const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>[...el.querySelectorAll(q)]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const icon=(d,w=16)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const art={
 voice:'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9q2.8 3 0 6M18.3 6.5q5 5.5 0 11',
 text:'M9.5 4 7 20M17 4l-2.5 16M4.5 9h16M3.5 15h16',
 lock:'M6 11h12v8.5H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
 ring:'M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14',
 tick:'m5 12.5 4.5 4.5L19 7.5',
 file:'M6.5 4h7L18 8.5V20H6.5zM9.5 12.5h5M9.5 16h5',
 chat:'M5 5h14v10.5h-8L6.5 19v-3.5H5z',
 goal:'M12 3.5 20.5 12 12 20.5 3.5 12z',
 menu:'M4 7h16M4 12h16M4 17h16'
}
// Three bots and you. Each keeps one colour: its face, its task's edge and its strand.
const crew={
 pip:{name:'Pip',tool:'Claude Code',ink:[120,190,255],ears:'M13 24 11 9l12 8zM35 24 37 9l-12 8z'},
 moss:{name:'Moss',tool:'Codex',ink:[190,157,255],ears:'M15 21C8 1 19 0 21 19zM33 21C40 1 29 0 27 19z'},
 wren:{name:'Wren',tool:'Claude Code',ink:[255,154,118],ears:'M8 19a6.5 6.5 0 1 1 11-5zM40 19a6.5 6.5 0 1 0-11-5z'}
}
const face=(who,cl='')=>{
 const b=crew[who],c=b?rgb(b.ink,1):'#6f83a8',dark=b?rgb(b.ink,.38):'#1d2738'
 return `<span class="face ${cl}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${c}"/>${b?
  `<path d="${b.ears}" fill="${dark}"/><rect x="9" y="16" width="30" height="24" rx="12" fill="${dark}"/><g fill="#fdf6e6"><ellipse cx="18" cy="27" rx="3" ry="3.8"/><ellipse cx="30" cy="27" rx="3" ry="3.8"/></g><path d="M21 34q3 2.4 6 0" stroke="#fdf6e6" stroke-width="2" fill="none" stroke-linecap="round"/>`:
  `<circle cx="24" cy="19" r="8" fill="${dark}"/><path d="M8 42q2-13 16-13t16 13a24 24 0 0 1-32 0" fill="${dark}"/>`}</svg></span>`
}
const tag='<span class="tag">Live</span>'
const room=(id,name)=>`<div class="item room" data-i="${id}">${icon(art.voice)}<span>${name}</span><span class="tick">${icon(art.tick,15)}</span></div>`
const bot=(id,who)=>`<div class="item bot" data-i="${id}">${face(who)}<span><b>${crew[who].name}</b><small>${crew[who].tool}</small></span>${who==='pip'?'':tag}</div>`

// What the visitor can answer. The choice ends up in the file that the bot is writing.
const QUESTION='The old price list says nothing about dogs. Do they travel free, or pay the child fare?'
const answers=[
 {say:'Dogs travel free',code:'0',reply:'Thanks. Free it is.'},
 {say:'Child fare',code:'12',reply:'Thanks. Child fare it is.'}
]
const source=['// One way, in euros','export const fares = {','  adult: 24,','  child: 12,','  bicycle: 6,','','}']
const tint=s=>s.replace(/^(export const|\/\/.*)/,'<em>$1</em>').replace(/\d+/g,'<u>$&</u>')

const root=$('.tb'),news=$('[aria-live]'),controls=$('.controls')
root.innerHTML=`
<div class="head" aria-hidden="true"><span class="menu">${icon(art.menu,18)}</span><div class="project">Ferry tickets</div>
 <div class="gauge"><span class="rate">0%</span><span class="bar"><i></i></span><span class="ratio"><b>0/6</b><span> done</span></span></div></div>
<div class="pane" aria-hidden="true"><canvas></canvas><div class="goal">${icon(art.goal,17)}Sell ferry tickets online</div>
 ${tasks.map(t=>`<div class="node" data-n="${t.id}"><b>${t.name}</b><span class="state"><span class="jewel"></span><span></span></span><span class="tag air">Live</span></div>`).join('')}
</div>
<div class="shade" aria-hidden="true"></div>
<div class="railbox" aria-hidden="true">
 <div class="item label" data-i="label">Channels</div><div class="item room on" data-i="plan">${icon(art.text)}<span>planning</span></div>
 ${room('times','Timetable')+bot('pip','pip')+room('fares','Fares')+bot('moss','moss')+room('map','Map')+bot('wren','wren')+room('book','Booking')+bot('pip2','pip')}
 <div class="item label" data-i="direct">Direct messages</div>
 <div class="item dm" data-i="dm">${face('moss')}<span><b>Moss</b><small>${QUESTION}</small></span><span class="badge">1</span></div>
 <div class="me">${face('you')}You</div>
</div>
<div class="panel">
 <div class="cap" aria-hidden="true">${face('moss','small')}<span>Moss <i></i></span><span class="tag">Live</span></div>
 <div class="views">
  <div class="view watch" aria-hidden="true"><pre class="code">${source.map((l,i)=>`<div data-n="${i+1}"><span>${tint(l)}</span></div>`).join('')}</pre>
   <div class="shell">$ workctl claim FARES --agent moss\n$ cd ../wt-fares</div></div>
  <div class="view talk"><div class="past" aria-hidden="true">${face('moss')}<p>I’ll take the fares. Starting with the old price list.</p></div><div class="line">${face('moss')}<p id="ask">${QUESTION}</p></div><div class="then"><div class="line mine" aria-hidden="true"><p></p></div><div class="line" aria-hidden="true">${face('moss')}<p></p></div>
   <div class="replies" role="group" aria-labelledby="ask">${answers.map(a=>`<button type="button" tabindex="-1">${a.say}</button>`).join('')}</div></div></div>
 </div>
</div>
<div class="ping" aria-hidden="true">${face('moss')}<span><b>Moss</b><small>Do dogs travel free, or pay the child fare?</small></span></div>
${['pip','moss','wren','pip'].map(who=>`<span class="fly" aria-hidden="true">${face(who)}</span>`).join('')}
<div class="cursor" aria-hidden="true"></div>`
controls.innerHTML='<button type="button" class="run"></button><button type="button" class="answer">Answer a bot</button>'

const pane=$('.pane'),canvas=$('canvas'),pen=canvas.getContext('2d'),goal=$('.goal'),panel=$('.panel'),rail=$('.railbox'),ping=$('.ping'),cursor=$('.cursor'),shade=$('.shade')
const nodes=Object.fromEntries($$('.node').map(el=>[el.dataset.n,el])),items=$$('.item').map(el=>({el,id:el.dataset.i})),item=Object.fromEntries(items.map(i=>[i.id,i]))
const flyers=$$('.fly'),lines=$$('.line'),code=$$('.code div'),replies=$('.replies'),replyButtons=$$('button',replies),watch=$('.watch'),talk=$('.talk')
const run=$('.run'),answer=$('.answer')

// ---- When things happen, in seconds ----
const END=34.4
const T={split:1,sort:2.9,link:4.7,rooms:6.3,
 join:{pip:7.1,moss:7.8,wren:8.4,pip2:30.8},live:9.3,shut:10.4,
 timesReview:10.9,timesDone:11.9,leave:12.4,
 open:13.4,type:13.8,stop:15.4,write:16,read:17.5,choose:22.4,resume:23.1,
 reply:23.3,back:24.3,close:28.1,faresReview:28.5,faresDone:29.6,unlock:29.9,again:31.5}
// The steps of the version without motion, where the question stands, and how far the story goes while somebody is at the replies.
const steps=[5.95,10.86,15.9,21.5,24.2,27,END],ASKING=21.5,HOLD=T.choose-1.25
const work={ // from, to: when each bot works, which is when its strand moves
 times:{who:'pip',from:7.9,spans:[[7.9,T.timesReview]]},
 fares:{who:'moss',from:8.6,spans:[[8.6,T.stop],[T.resume+.1,T.faresReview]]},
 map:{who:'wren',from:9.2,spans:[[9.2,END]]},
 book:{who:'pip',from:T.again+.1,spans:[[T.again+.1,END]]}
}
const done={times:T.timesDone,fares:T.faresDone}
const out=x=>1-(1-clamp(x))**3,travel=x=>{x=clamp(x);return x<.5?4*x*x*x:1-(2-2*x)**3/2}
const go=(t,at,len=.5,ease=out)=>ease((t-at)/len)
const during=(t,a,b,edge=.24)=>Math.min(go(t,a,edge),1-go(t,b,edge))
const pick=(t,list)=>{let v=list[0][1];for(const [at,x] of list)if(t>=at)v=x;return v}
const stateOf=(id,t)=>({
 times:()=>pick(t,[[0,'planned'],[5.2,'ready'],[7.8,'claimed'],[T.timesReview,'review'],[T.timesDone,'done']]),
 fares:()=>pick(t,[[0,'planned'],[5.2,'ready'],[8.5,'claimed'],[T.stop+.2,'ask'],[T.resume,'claimed'],[T.faresReview,'review'],[T.faresDone,'done']]),
 map:()=>pick(t,[[0,'planned'],[5.2,'ready'],[9.1,'claimed']]),
 book:()=>pick(t,[[0,'planned'],[5.4,'waiting'],[T.unlock,'ready'],[T.again,'claimed']]),
 guide:()=>pick(t,[[0,'planned'],[5.4,'waiting']]),
 launch:()=>pick(t,[[0,'planned'],[5.7,'waiting']])
})[id]()
const words={planned:'Planned',ready:'Ready',waiting:'Waiting',claimed:'Claimed',review:'In review',ask:'Needs your answer',done:'Done'}
const marks={planned:'ring',ready:'ring',waiting:'lock',review:'file',ask:'chat',done:'tick'}

// Writes only what changed.
const last=new WeakMap()
function put(el,key,value,write){
 let seen=last.get(el);if(!seen)last.set(el,seen={})
 if(seen[key]===value)return false
 const fresh=!(key in seen);seen[key]=value;write(value,fresh);return true
}
const css=(el,prop,value)=>put(el,prop,value,v=>{el.style[prop]=v})
const flag=(el,name,on)=>put(el,'.'+name,on,v=>el.classList.toggle(name,v))
const text=(el,value)=>put(el,'text',value,v=>{el.textContent=v})
const move=(el,x,y,s=1)=>css(el,'transform',`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)${s===1?'':` scale(${s.toFixed(4)})`}`)
const fade=(el,o)=>{css(el,'opacity',o.toFixed(3));css(el,'visibility',o<.01?'hidden':'visible')}
const enter=el=>{if(!reduce.matches&&playing)el.animate([{opacity:0,transform:'translateY(35%)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})}

// ---- Layout: two designs, one for a wide frame and one for a narrow one ----
let S=null,playing=false,now=0,choice=0,asked=false,yours=false,held=false,frame=0,before=0
function layout(){
 const w=root.clientWidth,h=root.clientHeight
 if(!w||!h)return
 const wide=w>=560&&h>=370
 const em=wide?clamp(Math.min(w*.0202,h*.034),12.5,20):clamp(Math.min(w*.0345,h*.05),12,15)
 const top=Math.round(em*(wide?3.7:h<300?2.5:3.1)),side=Math.round(wide?em*14.2:Math.min(w*.72,em*17))
 const pw=wide?w-side:w,ph=h-top,slim=!wide&&ph<em*16+76
 root.style.fontSize=em+'px';root.style.setProperty('--top',top+'px');root.style.setProperty('--rail',side+'px')
 root.dataset.layout=wide?'wide':'compact';root.classList.toggle('slim',slim)
 const gap=wide?em*1.3:slim?6:8,nh=Math.round(em*(slim?2.1:wide?4:3.7)),free=(pw-4*gap)/3
 const nw=id=>Math.round(wide?id==='fares'?em*11.4:Math.min((pw-em*11.4-4*gap)/2,em*9):id==='fares'?Math.min(free*1.14,em*9.4):Math.min(free*.93,em*8.2))
 const gh=em*2.5,pad=slim?6:wide?em*1.4:10,air=(ph-pad*2-gh-nh*3)/3
 S={w,h,wide,em,top,side,pw,ph,slim,gh,nh,at:{},tray:{}}
 const half=Math.max(nw('times'),nw('map'))/2+gap
 for(const t of tasks){
  const width=nw(t.id),x=mix(half,pw-half,(t.at-.17)/.66),y=ph-pad-nh/2-t.level*(nh+air)
  S.at[t.id]={x,y,w:width}
  const row=t.tray>2?1:0
  S.tray[t.id]={x:mix(gap+width/2,pw-gap-width/2,(t.tray%3)/2),y:ph*.52+row*(nh+Math.min(em,air))}
  Object.assign(nodes[t.id].style,{width:width+'px',height:nh+'px',marginLeft:-width/2+'px',marginTop:-nh/2+'px'})
 }
 S.goalTop={x:pw/2,y:pad+gh/2}
 S.goalMid={x:pw/2,y:ph*(slim?.27:.3)};S.goalStart=ph*.46
 goal.style.marginLeft=-goal.offsetWidth/2+'px';goal.style.marginTop=-gh/2+'px'
 for(const l of links){
  const a=S.at[l.from],b=l.to==='goal'?{x:S.goalTop.x,y:S.goalTop.y+gh/2-nh/2}:S.at[l.to]
  const from=links.filter(o=>o.to===l.to),shift=(from.indexOf(l)-(from.length-1)/2)*em*1.7
  trace(l,{x:a.x,y:a.y-nh/2-3},{x:b.x+shift,y:b.y+nh/2+4})
 }
 // The panel leaves the lowest tasks in view, so the strand that stops can be seen.
 const px=wide?em:slim?4:8,bottom=S.at.fares.y-nh/2-(slim?10:em*1.9)
 const room=bottom-S.goalTop.y-gh/2-8,want=em*(wide?21.5:17.6),tall=want>room?bottom-px:want
 Object.assign(panel.style,{left:(wide?side:0)+px+'px',width:pw-px*2+'px',top:top+bottom-tall+'px',height:tall+'px'})
 // A low panel drops what the story can do without.
 flag(root,'terse',tall<em*19);flag(root,'bare',tall<em*21);flag(root,'tight',!wide&&!slim&&tall<em*16.8)
 ping.style.top=top+6+'px'
 // The rail gives up what matters least until its fullest moment fits: the preview, your own name, the heading, the first channel.
 const high={label:2.1,plan:2.3,direct:2.9,dm:3.7},tallOf=i=>high[i.id]??(i.el.classList.contains('bot')?slim?2.1:3.2:slim?1.95:2.35)
 const most=(wide?'label plan times fares map wren book pip2 direct dm':'label plan times pip fares moss map wren').split(' ')
 let strip=slim?0:3.4
 const full=()=>(most.reduce((sum,id)=>sum+tallOf(item[id]),.8)+strip)*em>ph
 if(slim)high.label=high.plan=0
 const short=full();if(short)high.dm=2.6
 if(full())strip=0
 if(full())high.label=0
 if(full())high.plan=0
 flag(root,'brief',short);flag(root,'plain',!strip)
 for(const i of items){i.h=tallOf(i)*em;i.el.hidden=!i.h}
 const dpr=Math.min(2,devicePixelRatio||1)
 canvas.width=Math.round(pw*dpr);canvas.height=Math.round(ph*dpr);S.dpr=dpr
 cursor.innerHTML=wide?'<svg viewBox="0 0 22 26" width="22" height="26"><path d="M1.5 1.5v18.2l4.6-4 3.1 7.2 3.7-1.6-3.1-7h6.2z" fill="#0a0c12" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>':
  '<svg viewBox="0 0 34 34" width="34" height="34"><circle cx="17" cy="17" r="14" fill="#f5efe355" stroke="#f5efe3" stroke-width="2"/></svg>'
 draw(now)
}
// Where something is, without the movement that is drawn on it.
const spot=(el,fx,fy)=>{let x=el.offsetWidth*fx,y=el.offsetHeight*fy;for(let e=el;e&&e!==root;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop}return {x,y}}
const railSpot=(id,t,fx=.62)=>{const i=item[id];return {x:i.el.offsetLeft+i.el.offsetWidth*fx,y:S.top+stack(t)[id]+i.h*.56}}
const nodeSpot=(id,fx=0,fy=0)=>({x:(S.wide?S.side:0)+S.at[id].x+S.at[id].w*fx,y:S.top+S.at[id].y+S.nh*fy})

// ---- The rail: each row makes room for itself ----
function open(id,t){
 const j=T.join,r=T.rooms
 return ({label:()=>1,plan:()=>1,
  times:()=>go(t,r,.45),fares:()=>go(t,r+.14,.45),map:()=>go(t,r+.26,.45),book:()=>go(t,T.unlock+.4,.45),
  pip:()=>Math.min(go(t,j.pip,.45),1-go(t,T.leave,.4)),moss:()=>Math.min(go(t,j.moss,.45),1-go(t,T.faresDone+.3,.4)),
  wren:()=>go(t,j.wren,.45),pip2:()=>go(t,j.pip2,.45),direct:()=>go(t,T.write,.4),dm:()=>go(t,T.write,.4)})[id]()
}
function stack(t){
 const y={};let at=S.em*.7
 for(const i of items){y[i.id]=at;at+=i.h*open(i.id,t)}
 return y
}
// ---- The visitor's pointer: a path of places, and the moments it presses ----
function hand(t){
 const wide=S.wide,rest={x:S.w*.8,y:S.h*.93}
 const button=()=>spot(replyButtons[choice],.9,.72)
 const dmSpot=railSpot('dm',T.read,.9);dmSpot.y+=S.em*.9
 const stops=wide?[[12.1,rest],[13.15,railSpot('moss',13.4,.7)],[T.write+.4,railSpot('moss',T.write+.4,.7)],[T.read-.3,dmSpot],[T.choose-1.2,dmSpot],[T.choose-.2,button()]]:
  [[5.5,rest],[6.15,spot($('.menu'),.5,.5)],[12.1,spot($('.menu'),.5,.5)],[13.1,nodeSpot('fares',.1,.1)],[T.write+.4,nodeSpot('fares',.1,.1)],[T.read-.3,spot(ping,.7,.6)],[T.choose-1.2,spot(ping,.7,.6)],[T.choose-.2,button()]]
 const presses=wide?[13.3,T.read-.1,T.choose-.1]:[6.2,T.shut-.05,13.3,T.read-.1,T.choose-.1]
 const shown=(wide?[[12.1,14.6],[T.write+.3,T.choose+.6]]:[[5.5,6.9],[T.shut-.7,T.shut+.5],[12.1,13.9],[T.read-.9,T.read+.5],[T.choose-1.2,T.choose+.5]]).reduce((v,[a,b])=>Math.max(v,during(t,a,b,.3)),0)
 let p=stops[0][1]
 for(let i=1;i<stops.length;i++){const [a,from]=stops[i-1],[b,to]=stops[i];if(t>=a){const k=travel((t-a)/(b-a));p={x:mix(from.x,to.x,k),y:mix(from.y,to.y,k)}}}
 const down=presses.reduce((v,at)=>Math.max(v,t<at-.1||t>at+.26?0:t<at?(t-at+.1)/.1:1-(t-at)/.26),0)
 move(cursor,p.x,p.y,1-.16*down);fade(cursor,yours||held||reduce.matches?0:shown)
}

// ---- Everything at second t ----
function draw(t){
 if(!S)return
 const {em,wide}=S
 // 1. The goal breaks into tasks, and each goes to its place.
 const up=go(t,T.sort,1,travel),lift=mix(S.goalStart,S.goalMid.y,go(t,T.split-.1,.8,travel))
 move(goal,mix(S.goalMid.x,S.goalTop.x,up),mix(lift,S.goalTop.y,up),mix(wide?1.22:1.1,1,up))
 const order=['times','fares','map','book','guide','launch'],place={}
 for(const id of order){
  const el=nodes[id],n=order.indexOf(id),born=go(t,T.split+tasks.find(x=>x.id===id).tray*.11,.7)
  const set=go(t,T.sort+[0,.14,.28,.75,.89,1.45][n],.85,travel),from=S.tray[id],to=S.at[id]
  place[id]={x:mix(mix(S.goalMid.x,from.x,born),to.x,set),y:mix(mix(lift,from.y,born),to.y,set)}
  move(el,place[id].x,place[id].y,mix(.86,1,born))
  css(el,'opacity',clamp(born*1.6).toFixed(3))
  const state=stateOf(id,t),who=state==='claimed'&&work[id].who,mark=who||state
  const [jewel,word]=$('.state',el).children
  if(put(el,'state',state,v=>{el.dataset.s=v;if(work[id])el.style.setProperty('--ink',rgb(crew[work[id].who].ink,1))})){
   jewel.innerHTML=who?face(who):icon(art[marks[state]],15);enter(jewel)
  }
  if(text(word,state==='ask'&&!wide?'Needs you':words[state]))enter(word)
 }
 // While two cards cross, their titles wait.
 for(const id of order){
  const a=place[id],deep=Math.max(...order.map(o=>o===id||t>T.link+1?-9:Math.min((S.at[id].w+S.at[o].w)/2-Math.abs(a.x-place[o].x),S.nh-Math.abs(a.y-place[o].y))))
  for(const part of [$('b',nodes[id]),$('.state',nodes[id])])css(part,'opacity',(1-clamp((deep+5)/14)).toFixed(2))
 }
 const halted=t>=T.stop&&t<T.resume
 flag(nodes.fares,'streams',t>=T.live&&t<T.stop);flag(nodes.map,'streams',t>=T.live+.3)
 // The rail, or on a narrow frame a drawer that the visitor opens.
 const drawer=wide?1:during(t,6.3,T.shut,.42)
 move(rail,wide?0:mix(-S.side-8,0,drawer),0);fade(shade,wide?0:drawer)
 const y=stack(t)
 for(const i of items){
  const o=open(i.id,t)
  move(i.el,(1-o)*-em*.8,y[i.id]);fade(i.el,clamp(o*1.5-.5))
  const tagged=$('.tag',i.el)
  if(tagged){css(tagged,'opacity',go(t,i.id==='moss'?T.live:T.live+.3,.25).toFixed(2));if(i.id==='moss'){flag(tagged,'halt',halted);text(tagged,halted?'Needs you':'Live')}}
 }
 for(const [id,at] of Object.entries(T.join))flag(item[{pip:'times',moss:'fares',wren:'map',pip2:'book'}[id]].el,'on',t>=at)
 flag(item.times.el,'done',t>=done.times);flag(item.fares.el,'done',t>=done.fares)
 flag(item.moss.el,'over',wide&&!yours&&t>12.9&&t<13.4);flag(item.moss.el,'sel',t>=13.4&&t<T.read||t>=T.back&&t<T.close)
 flag(item.dm.el,'over',wide&&!yours&&t>T.read-.5&&t<T.read);flag(item.dm.el,'sel',t>=T.read&&t<T.back);flag(item.dm.el,'new',t<T.read)
 text($('small',item.dm.el),t>=T.reply?answers[choice].reply:QUESTION)
 css($('.badge',item.dm.el),'opacity',t<T.read?'1':'0')
 // A bot that joins a channel takes its task in the tree with it.
 ;['pip','moss','wren','pip2'].forEach((id,n)=>{
  const el=flyers[n],at=T.join[id]+.3,k=go(t,at,.72,travel),task=['times','fares','map','book'][n]
  const inside=wide&&t>=at&&t<at+.74
  if(inside){const a=railSpot(id,T.join[id]+.5,.78),b=nodeSpot(task,-.26,.14);a.x+=em*.45;a.y-=em*1.1;b.x-=em*.98;b.y-=em*.98
   move(el,mix(a.x,b.x,k),mix(a.y,b.y,k)-Math.sin(k*Math.PI)*em*1.6,mix(1,.84,k))}
  fade(el,inside?clamp(k*6):0)
 })
 // The stream and the conversation share one panel.
 const shown=during(t,T.open,T.close,.28),chat=t>=T.read&&t<T.back
 move(panel,0,(1-shown)*em*.9,mix(.975,1,shown));fade(panel,shown)
 const swap=chat?go(t,T.read,.22):t<T.back?1:go(t,T.back,.22)
 css(watch,'visibility',chat?'hidden':'visible');css(watch,'opacity',swap.toFixed(3))
 css(talk,'visibility',chat&&shown>.5?'visible':'hidden');css(talk,'opacity',swap.toFixed(3))
 const head=$('.cap .tag');text($('.cap i'),chat?'Direct message':'on Fares');css(head,'opacity',chat?'0':'1');flag(head,'halt',halted);text(head,halted?'Needs you':'Live')
 // The file it writes: three prices, and then the one it cannot know.
 const a=answers[choice],dog='  dog: '+(t>=T.back?a.code+',':'')
 const typed=[0,0,0,T.type,T.type+.6,T.type+1.2]
 const active=t<typed[3]-.1?2:t<typed[4]-.1?3:t<typed[5]-.1?4:5
 code.forEach((row,i)=>{
  const span=row.firstElementChild
  if(i>1&&i<6){
   const full=i===5?dog:source[i],count=i===5&&t>=T.back?7+(t-T.back-.4)/.12:(t-typed[i])/.045
   put(span,'text',full.slice(0,Math.floor(clamp(count,0,full.length))),v=>{span.innerHTML=tint(v)})
   flag(row,'now',i===active&&!halted);flag(row,'stuck',i===5&&halted)
   if(i===active&&!row.querySelector('.caret'))$$('.caret',row.parentNode).forEach(c=>c.remove()),row.insertAdjacentHTML('beforeend','<i class="caret"></i>')
  }
 })
 // The question, your answer, and the thanks.
 const say=[go(t,T.read+.1,.35),go(t,T.choose,.35),go(t,T.reply,.35)]
 text($('p',lines[1]),a.say);text($('p',lines[2]),a.reply)
 lines.forEach((el,i)=>{css(el,'opacity',say[i].toFixed(3));move(el,0,(1-say[i])*em*.7)})
 const open4=during(t,T.read+.5,T.choose-.02,.25);fade(replies,chat?open4:0)
 replyButtons.forEach((b,i)=>flag(b,'over',!yours&&!held&&!reduce.matches&&i===choice&&t>T.choose-.35&&t<T.choose))
 const note=wide?0:during(t,T.write,T.read,.3);move(ping,0,(note-1)*em*5);fade(ping,Math.min(1,note*20))
 // Done tasks fill the gauge.
 const part=(go(t,done.times,.6)+go(t,done.fares,.6))/6,count=t>=done.fares?2:t>=done.times?1:0
 css($('.bar i'),'transform',`scaleX(${part.toFixed(4)})`);text($('.rate'),Math.round(part*100)+'%');text($('.ratio b'),count+'/6')
 strands(t);hand(t)
}
function strands(t){
 const g=pen,{dpr,em,pw,ph}=S
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,pw,ph);g.lineCap=g.lineJoin='round'
 links.forEach((l,i)=>{
  const planned=go(t,T.link+[0,.1,.2,.5,.6,1][i],.6,travel),w=work[l.from],end=done[l.from]??1e9
  if(planned<=0)return
  thread(g,l.points,planned,'#6b7c99',1.6,[4,6])
  if(w&&t>=w.from&&t<end+.5){
   const turn=w.spans.reduce((sum,[a,b])=>sum+clamp(t-a,0,b-a),0)*3.1
   g.globalAlpha=1-go(t,end,.5)
   rope(g,l.points,go(t,w.from,1.3,travel),turn,crew[w.who].ink,clamp(em*.3,3.3,5))
   g.globalAlpha=1
  }
  if(t>end)thread(g,l.points,go(t,end,.6,travel),'#55c39e',2.8)
 })
}

// ---- Playing, pausing, stepping and answering ----
const signs={pause:'M7 5h4v14H7zM14 5h4v14h-4z',play:'M7 4.5v15L20 12z',again:'M12 5V1.5L6.5 6.5 12 11.5V8a5.5 5.5 0 1 1-5.5 5.5h-3A8.5 8.5 0 1 0 12 5z',next:'M5 5v14l8-7zM15 5h3v14h-3z'}
function buttons(){
 const still=reduce.matches,over=now>=END,waits=yours&&!asked
 const [sign,label]=still?over?['again','Start over']:['next','Next step']:over||waits?['again','Replay']:playing?['pause','Pause']:['play','Play']
 put(run,'label',label,()=>{run.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${signs[sign]}"/></svg><span>${label}</span>`})
 const live=waits||(still?now===ASKING:now>=T.read+.5&&now<T.choose)
 put(answer,'off',waits||still&&live,v=>{answer.disabled=v});flag(answer,'lead',over)
 put(replies,'live',live,v=>{replyButtons.forEach(b=>{b.tabIndex=v?0:-1});for(const el of [lines[0],replies])v?el.removeAttribute('aria-hidden'):el.setAttribute('aria-hidden','true')})
}
function tick(ms){
 frame=0
 if(!playing||document.hidden)return
 const was=now
 now=Math.min(END,now+Math.max(0,Math.min(.05,(ms-before)/1000)));before=ms
 if(held&&!yours&&was<T.choose)now=Math.min(now,Math.max(was,HOLD))
 if(yours&&!asked&&now>=ASKING){now=ASKING;playing=false}
 if(now>=T.choose)asked=true
 if(now>=END)playing=false
 draw(now);buttons()
 if(playing)frame=requestAnimationFrame(tick)
}
function play(){if(reduce.matches)return;playing=true;before=performance.now();frame||=requestAnimationFrame(tick);buttons()}
function pause(){playing=false;cancelAnimationFrame(frame);frame=0;buttons()}
run.onclick=()=>{
 if(reduce.matches){
  now=now>=END?steps[0]:steps.find(s=>s>now)||END;if(now===steps[0]){choice=0;yours=asked=false}
  if(now>ASKING)asked=true
  draw(now);buttons();news.textContent=`Step ${steps.indexOf(now)+1} of ${steps.length}. ${told[steps.indexOf(now)]}`;return
 }
 if(playing)return pause()
 if(now>=END||yours&&!asked){now=0;choice=0;yours=asked=false}
 play()
}
const told=['Six tasks stand in a tree below the goal, linked in the order they depend on each other.','Three agents have joined channels and claimed timetable, fares and map. Two of them stream.','You watch Moss write the fares. It stops at the price for dogs.','Moss asks: '+QUESTION,'You have answered, and Moss carries on.','Your answer is in the file.','Fares is done. Booking, which waited for it, has started. 2 of 6 tasks are done.']
answer.onclick=()=>{
 pause();yours=true;asked=false;now=ASKING;news.textContent=''
 draw(now);buttons();replyButtons[0].focus({preventScroll:true})
}
// Somebody who points at a reply, touches it or moves the focus there answers in their own time. A mouse that was only lying there does not count.
const at={pointer:false,focus:false}
function hold(by,on){
 at[by]=on
 if(held===(at.pointer||at.focus))return
 held=!held
 if(!held&&!yours&&now<T.choose)now=Math.min(now,HOLD)
 draw(now)
}
replyButtons.forEach(b=>{
 b.onpointermove=e=>{if(e.movementX||e.movementY)hold('pointer',true)}
 b.onpointerdown=()=>hold('pointer',true)
 b.onpointerleave=b.onpointercancel=()=>hold('pointer',false)
 b.onblur=()=>hold('focus',false)
})
// In a short window the page scrolls. The question comes into view together with its answers.
replyButtons.forEach(b=>b.onfocus=()=>{hold('focus',true);root.parentNode.scrollIntoView({block:'nearest'})})
replyButtons.forEach(b=>b.onmousedown=e=>{if(!yours&&!reduce.matches)e.preventDefault()})
replyButtons.forEach((b,i)=>b.onclick=()=>{
 if(now<T.read+.5||now>=T.choose)return
 const mine=document.activeElement===b
 choice=i;yours=true;asked=true
 news.textContent=`You: ${answers[i].say}. Moss carries on. Fares is done, and booking, which waited for it, can start. 2 of 6 tasks are done.`
 if(reduce.matches){now=steps[4];draw(now);buttons()}else{now=T.choose;play()}
 if(mine)run.focus({preventScroll:true})
})
document.addEventListener('visibilitychange',()=>{before=performance.now();if(playing&&!document.hidden)frame||=requestAnimationFrame(tick)})
reduce.addEventListener('change',begin)
function begin(){
 pause();choice=0;yours=asked=false
 now=reduce.matches?ASKING:0
 draw(now);buttons()
 if(!reduce.matches)play()
}
new ResizeObserver(layout).observe(root)
layout();begin()
