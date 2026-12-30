function crop(g,source,x,y,w,h,r=0){
 const sw=Math.min(source.width,source.height*w/h),sh=Math.min(source.height,source.width*h/w);
 g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();
 g.drawImage(source,(source.width-sw)/2,(source.height-sh)/2,sw,sh,x,y,w,h);
 g.restore()
}

const serial=n=>String(n+1).padStart(2,'0');
const other=n=>((n%count)+count)%count;
let selected=0,position=0,revealed=0,wake=false,mode='rest',startAt=0,shot=0,stateAt=0;
let hovered=-1,snap=null,wasWing=false,dragY,dragAngle,moved=false,retarget=null,flown=false;
let liftFrom=0,launchPhase=0;
const stepAngle=.294,focusAngle=-.933,plane=id=>focusAngle+stepAngle*(id-position);
const mobile=()=>cw<=580;
function geometry(){
 const small=mobile(),width=small?Math.min(cw*.62,ch*.444):Math.min(cw*.29,ch*.506);
 const r=width;
 const x=r*.205;
 const y=ch+r*(.043+.016*(1-revealed));
 return {x,y,r,w:r*.167,h:r*.1336}
}
// Use the nominal pitch circle for tracking, independent of the moving frames.
const dock={at:0,to:0,power:0,goal:0}
function resetDock(){dock.goal=0}
function aim(id,full){
 const d=id-position
 dock.to=d-count*Math.round(d/count)
 dock.goal=full?1:0
}
function trackDock(e){
 const {x,y,r}=geometry(),box=card.getBoundingClientRect()
 const dx=e.clientX-box.left-x,dy=e.clientY-box.top-y
 const u=(Math.atan2(dy,dx)-focusAngle)/stepAngle,rad=Math.hypot(dx,dy)/r
 const t=(1-smooth(.17,.39,Math.abs(rad-.862)))*smooth(-2.78,-2.18,u)*(1-smooth(2.16,2.8,u))
 if(t>.001){dock.to=clamp(u,-2,2);if(dock.power<.005)dock.at=dock.to;dock.goal=t}
 else resetDock()
 const id=e.target.closest('.gate')?._id??(t>.28?other(Math.round(position+dock.to)):-1)
 if(hovered!==id){hovered=id;label()}
 queue()
}
function updateDock(now,dt=0){
 let more=false
 for(const [k,d] of [['at','to'],['power','goal']]){
  const err=dock[d]-dock[k]
  if(now||Math.abs(err)<.001)dock[k]=dock[d]
  else{dock[k]+=err*(1-Math.exp(-dt*(dock.goal?29:19)));more=true}
 }
 return more
}
function evolveDock(dt){return updateDock(reduce.matches,dt)}
function slot(n,geo=geometry()){
 const {x,y,r,w,h}=geo,z=n-position
 const strength=drag?1:dock.power
 const center=drag||snap?0:dock.at
 const wave=u=>Math.exp(-1.4*u*u)
 const lift=.34*(1-strength)*wave(z)+strength*wave(z-center)
 const sweep=.34*(1-strength)*Math.tanh(1.6*z)+strength*Math.tanh(1.6*(z-center))
 const edge=Math.min(smooth(-2.5,-2.09,z),1-smooth(2.04,2.5,z))
 const turn=plane(n)+.045*sweep,rho=.794+.147*lift,k=(1+.68*lift)*edge
 return {x:x+r*rho*cos(turn),y:y+r*rho*sin(turn),a:turn+PI/2,w:w*k,h:h*k,r,k,lift,rho}
}
function mountWindow(el,b){
 const w=Math.max(44,b.w*1.065),h=Math.max(44,b.h*1.105),bridge=Math.max(0,(b.rho-.708)*b.r-h/2)
 el.style.setProperty('--window-height',h+6+'px')
 Object.assign(el.style,{transformOrigin:'50% '+h/2+'px',clipPath:'polygon(0 0,100% 0,100% '+h+'px,80% 100%,20% 100%,0 '+h+'px)',left:(b.x-w/2)+'px',top:(b.y-h/2)+'px',width:w+'px',height:(h+bridge)+'px',transform:'rotate('+b.a+'rad)'})
}
function wheel(g,opacity,up){
 const geo=geometry(),{x,y,r}=geo
 g.save();g.translate(x,y);g.scale(r/500,r/500)

 const ink='#080b0f',book='#b7b6ae';
 function arc(R,color,width){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(0,0,R,0,tau);g.stroke()
 }
 function circle(R,color){g.fillStyle=color;g.beginPath();g.arc(0,0,R,0,tau);g.fill()}
 function rr(X,Y,W,H,d,col){g.fillStyle=col;g.beginPath();g.roundRect(X,Y,W,H,d);g.fill()}
 const metal=g.createLinearGradient(-120,-455,449,-122);
 ;['#111419','#303237','#111319','#292c32','#0e1015'].forEach((v,i)=>metal.addColorStop(i/4,v));
 circle(499,metal);arc(498,'#9b9b94',2);arc(495,'#42454a',2.6);arc(487,'#090a0d',1.8);
 arc(474,'#ffffff47',1.5);arc(316,'#ffffff39',1.2);arc(294,'#000207',2.3);
 arc(278,'#77766e',26);arc(279,'#141317',20);
 circle(262,'#06090d');arc(260,'#393c40',2);
 for(let n=-3;n<count+2;n++){
  const a=plane(n),b=slot(n,geo),id=other(n),j=buttons[id];
  if(a< -2.1||a>.46)continue;
   g.save();g.rotate(a+PI/2);
  for(let k=-12;k<12;k++){
   g.save();g.rotate(k*stepAngle/24);
   g.fillStyle=k%6===0?'#c2bfaf':'#918e84';
   g.fillRect(-.82,-288,k%6===0?2.8:1.4,k%6===0?18:9);
   g.restore()
  }
  g.restore()
 }
 // The index points from the hub, clear of the sliding frames.
 g.save();g.rotate(focusAngle+PI/2);g.fillStyle=red
 g.beginPath();g.moveTo(-13,-239);g.lineTo(13,-239);g.lineTo(0,-263);g.closePath();g.fill();g.restore()
 for(let n=-3;n<count+2;n++){
  const z=n-position
  if(z< -2.5||z>=2.5)continue
  const b=slot(n,geo),id=other(n),j=buttons[id]
  if(b.k<.015){if(mode==='rest'&&(snap||drag))j._visible=true;continue}
  const active=hovered>=0?hovered===id:selected===id
  g.save();g.rotate(b.a)
  g.font='500 '+(Math.max(18,4500/r)+3*b.lift)+'px "Courier New",monospace'
  g.fillStyle=active?'#fff2d8':'#ccc6b9';g.textAlign='center';g.globalAlpha=smooth(.1,.86,b.k);g.fillText(serial(id),0,-310);g.globalAlpha=1
  g.translate(0,-500*b.rho)
  const scale=b.w*500/(156*r)
  g.scale(scale,scale)
  if(b.lift>.01){
   g.save();g.shadowBlur=r*.032*b.lift;g.shadowOffsetY=r*.018*b.lift;g.shadowColor='rgba(0,0,0,.74)'
   rr(-82,-66,164,134,7,'#060607');g.restore()
  }
  rr(-83,-68,166,138,8,'#736e67');rr(-83,-69,166,137,8,'#06070b')
  if(!(up&&n===selected)){
   g.globalAlpha=.76+.24*b.lift
   crop(g,art[id],-78,-62.4,156,124.8,4);g.globalAlpha=1
  }
  g.strokeStyle='rgba(255,238,204,'+(active?.90:.11+.79*b.lift)+')';g.lineWidth=2.4
  g.beginPath();g.roundRect(-82,-68,164,136,7);g.stroke()
  g.restore()
  if(mode==='rest'&&(b.k>.82||snap||drag)&&b.x>0&&b.y<ch){mountWindow(j,b);j._visible=true}
 }
 g.restore()
}

function aperture(){
 if(mobile())return {x:cw*.5,y:ch*.325,w:cw*.886,h:ch*.416,a:0};
 return {x:cw*.698,y:ch*.471,w:cw*.49,h:Math.min(ch*.65,cw*.397),a:0}
}
let priorRest=false,returnAt=0;
function paintFilm(){
 const g=fctx;
 g.setTransform(film.width/cw,0,0,film.height/ch,0,0);if(mode==='rest'&&!returnAt&&priorRest){const side=geometry().r*1.42;g.clearRect(0,ch-side,side,side)}else g.clearRect(0,0,cw,ch);priorRest=mode==='rest'&&!returnAt;g.imageSmoothingQuality="medium";
 const detail=mode==='page',out=mode==='rise',back=returnAt>0;
 const lift=out?smooth(1.45,2.23,shot):detail?1:back?(1-clamp((performance.now()-returnAt)/180))**3:0;
 const amount=out?smooth(1.46,1.96,shot):detail?1:0;
 const paper=out?smooth(1.76,2.24,shot):detail?1:0;
 for(const j of buttons)j._visible=false;
 if(amount<1){
  g.save();g.translate(0,amount*.29*ch);
  wheel(g,1-amount,lift>0);g.restore()
 }
 for(const j of buttons){j.hidden=!j._visible;if(j.hidden&&hovered===j._id)hovered=-1}
 if(amount>0){g.fillStyle='rgba(2,5,10,'+amount*.96+')';g.fillRect(0,0,cw,ch)}
 if(lift>0){
  const from=slot(selected),to=aperture(),q=1-(1-lift)**1.6;
  const w=mix(from.w,to.w,q),h=mix(from.h,to.h,q);
  const x=mix(from.x,to.x,q),y=mix(from.y,to.y,q)-sin(q*PI)*.09*ch;
  g.save();g.translate(x,y);g.rotate(from.a*(1-q));
  crop(g,art[selected],-w/2,-h/2,w,h,Math.max(1,from.r*.009)*(1-q));
  g.restore()
 }
 if(out){
  essay.style.opacity=String(paper);essay.style.transform='translateY('+(1-paper)*10+'px)'
 }
}
function label(){
 const n=hovered<0?(snap?.end??selected):hovered;
 const open=projects[n].name;
 const title=open;
 if(legend.querySelector('b').textContent!==title){
  legend.querySelector('b').textContent=title;
  legend.querySelector('small').textContent=serial(n)+' / '+serial(count-1);
  
  legend.setAttribute('aria-label','Open '+open)
 }
 const text=(snap?.end??selected)+1;
 if(handle.getAttribute('aria-valuetext')!==projects[text-1].name){
   handle.setAttribute('aria-valuenow',text);handle.setAttribute('aria-valuetext',projects[text-1].name)
 }
}
function change(z){
 position=clamp(z,0,count-1);
 angle=mix(lo,hi,position/(count-1));
 phase=strokeAt(angle);const id=Math.round(position);
 if(selected!==id){selected=id;clickSound()}
 label()
}
function settle(n){
 resetDock();
 wake=true;hovered=-1;label();
 const end=clamp(n,0,count-1);
 if(reduce.matches){snap=null;revealed=1;change(end)}
 else snap={at:performance.now(),from:position,end,len:Math.min(280,175+Math.abs(end-position)*106)};
 label();
 queue()
}

const duration=2.24;
function frequency(t){
 const k=clamp((t-.25)/1.31);return 1.12+40.88*k*k*k*(4-3*k)
}
function cycles(t){
 const k=clamp((t-.25)/1.31);return 1.12*t+40.88*(1.31*(k**4-.6*k**5)+Math.max(0,t-1.56))
}
function setRotorRate(){
 if(!voice)return;
 const {main,wind,mod,output}=voice,now=ac.currentTime,beg=Math.max(0,(performance.now()-startAt)/1000);
 const run=Math.max(.04,2.11-beg);
 function program(param,fn){
  const curve=new Float32Array(212);
  for(let j=0;j<curve.length;j++){
    const time=beg+run*j/(curve.length-1);
    curve[j]=fn(frequency(time),time)
  }
  param.setValueCurveAtTime(curve,now,run)
 }
 program(main.src.playbackRate,r=>r/42);
 program(main.vol.gain,r=>smooth(6,21,r));
 program(mod.playbackRate,r=>r);
 program(wind.vol.gain,r=>1-.85*smooth(9,23,r));
 program(output.gain,(r,t)=>(1-smooth(1.64,2.105,t))*(.82+.24*smooth(3,32,r))*smooth(beg,beg+.038,t))
}

function launch(n,trigger=handle,direct=trigger===$('.about')){
 if(mode!=='rest'||drag)return;
 returnAt=0;resetDock();clickSound();wasWing=true;hovered=-1;wake=true;retarget=trigger;
 const from=position;selected=n;position=n;label();snap=null;record(projects[n]);
 prepare();controls.hidden=true;essay.hidden=false;essay.inert=true;essay.style.opacity='0';
 if(reduce.matches||flown||direct){detail();return}
 launchPhase=phase;
 if(softwareDisplay&&canvas.width>1460){
  canvas.width=1460;canvas.height=Math.round(1460*ch/cw)
  skyPrint=null
 }
 mode='rise';shot=0;flying=true;goal=rate=frequency(0);startAt=lastTime=performance.now();
 stateAt=from+count*Math.round((n-from)/count);liftFrom=revealed;anchor();listen();updateSound();queue()
}
function home(e){
 // The reel is live throughout the short return. Only the print is in flight.
 returnAt=mode==='page'&&!reduce.matches&&e?.detail&&frame?.dataset.ready&&performance.now()-mountedAt>180?performance.now():0;
  if(mode==='page')unmount();
 if(mode==='rest')return;
 clickSound();hush();flying=false;updateSound();
 revealed=1;wake=true;change(selected);life=0;shot=0;drag='';snap=null;hovered=-1;
 mouseX=mouseY=px=py=vx=vy=followX=followY=0;anchored=false;
 resumeReel()
}
function resumeReel(){
 resetDock();updateDock(true);mode='rest';shot=0;canvas.style.opacity='1';controls.hidden=false;essay.hidden=true;essay.inert=false;
 if(softwareDisplay&&canvas.width===1460){
   const scale=Math.min(1.4,1780/cw)
   canvas.width=Math.round(cw*scale);canvas.height=Math.round(ch*scale)
 }
 if(!skyLayers)buildSky();label();draw();paintFilm();(retarget||handle).focus({preventScroll:true});queue()
}
function cue(g,tx,ty){
 if(wake||drag||mode!=='rest')return;
 const small=mobile(),size=clamp(cw*(small?.037:.017),13,27);
 g.save();g.font='italic '+size+'px Georgia,serif';
 const text=cw<=580?'Drag to browse':'Drag wing to browse',w=g.measureText(text).width;
 const x=tx-size*(cw<450?1.99:2.27)-w,y=ty-size*.51;
 g.lineWidth=1;g.strokeStyle='#f2e7d2b0';g.fillStyle='#fcf1de';
 g.shadowColor='#000';g.shadowBlur=4;g.fillText(text,x,y);
 g.beginPath();g.moveTo(x+w+.28*size,y-.18*size);g.quadraticCurveTo(tx-1.34*size,ty-.67*size,tx-size*.93,ty-.23*size);g.stroke();g.restore()
}
function storyboard(t,dt){
 if(mode==='rise'){
   shot=Math.max(0,(t-startAt)/1000);
   if(shot>=duration){flown=true;detail();return false}
   revealed=mix(liftFrom,1,smooth(0,.33,shot));position=mix(stateAt,selected,1-(1-clamp(shot/.35))**3);
   life=shot;goal=rate=frequency(shot);phase=(launchPhase+tau*cycles(shot)+trimPhase(life)*smooth(8,32,rate))%tau;
   angle=mix(lo,hi,(1-cos(phase))*.5);return true
 }
 if(returnAt&&t-returnAt>=180)returnAt=0;
 if(mode!=='rest')return false;
 if(wake&&revealed<1){
   revealed=reduce.matches?1:1-(1-revealed)*Math.exp(-dt/.092);
   if(revealed>.998)revealed=1
 }
 if(snap&&!press){
   const q=clamp((t-snap.at)/snap.len);
   change(mix(snap.from,snap.end,1-(1-q)**3));
   if(q===1)snap=null
 }
 return true
}
const softwareDisplay=!document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true})
function size(){
 if(!canvas||!canvas.isConnected)return;light=softwareDisplay;skyPrint=bodyPrint=null;
 cw=card.clientWidth;ch=card.clientHeight;
 const ratio=softwareDisplay?Math.min(1.4,1780/cw):light?Math.min(1.32,Math.max(1,window.devicePixelRatio||1),1520/cw):Math.min(2,Math.max(cw<900?1.6:1,window.devicePixelRatio||1),1980/cw);
 canvas.width=Math.round(cw*ratio);canvas.height=Math.round(ch*ratio);
 const filmScale=softwareDisplay?Math.min(1.6,2050/cw):Math.min(3,Math.max(1.6,ratio,devicePixelRatio||1),3600/cw);film.width=Math.round(cw*filmScale);film.height=Math.round(ch*filmScale);if(mode!=='page'){buildSky();draw();paintFilm()}else skyLayers=null
}
let lastAngle,animId=0,lastTime=0,vx=0,vy=0;
function step(t){
  animId=0;
  if(!visible||document.hidden)return;
  const elapsed=clamp((t-lastTime)/1000,0,.125),dt=Math.min(.046,elapsed);lastTime=t;
  frameSpan+=.15*(clamp(elapsed,.006,.05)-frameSpan);
  if(flying&&!light){
   pressure=clamp(pressure+(elapsed>.034?1:-.65),0,16);
   if(pressure>=16){
    light=true;
    const ratio=Math.min(1.32,Math.max(1,window.devicePixelRatio||1),1520/cw);
    canvas.width=Math.round(cw*ratio);canvas.height=Math.round(ch*ratio)
   }
  }
  if(!storyboard(t,dt))return;
  if(reduce.matches)mouseX=mouseY=px=py=vx=vy=followX=followY=0;
  let unsettled=evolveDock(dt);
  if(!anchored&&drag!=='wing'){
    const f=18,d=Math.exp(-f*dt),x=px-mouseX,y=py-mouseY;
    const ux=vx+f*x,uy=vy+f*y;
    px=mouseX+(x+ux*dt)*d;py=mouseY+(y+uy*dt)*d;
    vx=(vx-f*ux*dt)*d;vy=(vy-f*uy*dt)*d;
    const trail=1-Math.exp(-dt/.086);
    followX+=(px-followX)*trail;followY+=(py-followY)*trail;
    const distance=Math.abs(vx)+Math.abs(vy)+Math.abs(px-mouseX)+Math.abs(py-mouseY)+Math.abs(px-followX)+Math.abs(py-followY);
    unsettled=unsettled||distance>.005;
    if(!unsettled){followX=px=mouseX;followY=py=mouseY;vx=vy=0}
  }
  if(!(softwareDisplay&&mode==='rest'&&!drag&&Math.abs(px-mouseX)+Math.abs(py-mouseY)<.001&&!snap&&lastAngle===angle))draw()
  lastAngle=angle;
  if(!softwareDisplay||mode!=='rise'||shot<.39||shot>1.44)paintFilm();
  if(flying||unsettled||returnAt||snap||(wake&&revealed<1))queue()
}
function queue(){if(!animId&&visible&&!document.hidden)animId=requestAnimationFrame(step)}
function anchor(){anchored=true;mouseX=px;mouseY=py;vx=vy=0}
function target(x=0,y=0){anchored=false;mouseX=clamp(x,-1,1);mouseY=clamp(y,-1,1);queue()}
let press=null;
function bindOpener(button,index){
 // Keep the pressed frame still while the detent is settling.
 button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||mode!=='rest'||drag||press)return;
  if(button!==legend){aim(index(),true);if(e.pointerType==='touch'){updateDock(true);paintFilm()}}
  press={id:e.pointerId,x:e.clientX,y:e.clientY,n:index(),cancelled:false};
  button.setPointerCapture(e.pointerId);
  hovered=press.n;label();queue()
 };
 button.onpointermove=e=>{
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press.cancelled=true
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(press?.id!==e.pointerId)return;
  const p=press;press=null;
  if(e.type==='pointerup'&&!p.cancelled&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=12){
   launch(p.n,button)
  }else{
   resetDock();hovered=-1;label();if(snap)settle(snap.end);else queue()
  }
 };
 // Pointer activation already happened on release. Retain keyboard and AT clicks.
 button.onclick=e=>{if(e.detail===0&&!press)launch(index(),button)}
}
function wire(){
 for(const event of ['pointerdown','keydown'])stage.addEventListener(event,()=>{
  if(returnAt){returnAt=0;paintFilm()}
 },true)
 card=$('.study');canvas=$('.scene');ctx=canvas.getContext('2d',{alpha:false});handle=$('.handle');sound=$('.sound');
 updateSound();sound.onclick=enableSound;
 handle.setAttribute('aria-valuemax',count);
 for(let i=0;i<projects.length;i++){
  art.push(makePlate(i));
  const b=document.createElement('button');b.type='button';b.className='gate';b._id=i;
  b.setAttribute('aria-label','Open '+projects[i].name);
  
  b.onfocus=()=>{if(!press&&mode==='rest'&&b.matches(':focus-visible')){aim(i,true);updateDock(true);hovered=i;label();queue()}};
  b.onblur=()=>{if(!press&&hovered===i){resetDock();hovered=-1;label();queue()}}
  bindOpener(b,()=>i);buttons.push(b);gates.append(b)
 }
 bindOpener(legend,()=>snap?.end??selected);
 $('.about').onclick=e=>launch(projects.findIndex(p=>p.id==='still-water'),e.currentTarget);
 $('.return').onclick=back;
 $('.next').onclick=nextPage
 function positionOnWing(e){
   const box=card.getBoundingClientRect();
   return [(e.clientX-box.left-ox)/s,(e.clientY-box.top-oy)/s]
 }
 function closestAngle(y){
   let l=lo,r=hi;
   for(let i=0;i<14;i++){const m=(l+r)/2;if(pointAt(m)[1]<y)l=m;else r=m}
   return (l+r)*.5
 }
 function indexFor(a){
   return (count-1)*clamp((a-lo)/(hi-lo))
 }
 function moveWing(y){change(indexFor(closestAngle(y-grabY)))}
 card.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||mode!=='rest'||press||e.target.closest('button'))return;
   const [x,y]=positionOnWing(e);
   if(e.target!==handle&&e.target!==area)return;
   e.preventDefault();const detent=snap?.end??position;snap=null;hovered=-1;resetDock();
   const p=pointAt(closestAngle(y));
   const onTrack=Math.hypot(x-p[0],y-p[1])*s<=22;
   drag='wing';dock.at=dock.to=0;dock.power=dock.goal=1;anchor();handle.focus({preventScroll:true});
   dragY=y;dragAngle=detent;moved=false;wasWing=wake;wake=true;
   grabY=e.target===handle||!onTrack?y-tip[1]:0;
   if(e.target!==handle&&onTrack){moveWing(y);moved=true}
   card.classList.add('grabbing');card.setPointerCapture(e.pointerId);label();queue()
 });
 card.addEventListener('pointermove',e=>{
   if(mode!=='rest'||!e.isPrimary)return;
   const [x,y]=positionOnWing(e);
   if(drag==='wing'){
     if(Math.abs(y-dragY)*s>2)moved=true;
     if(moved)moveWing(y);
     queue();return
   }
   if(!press&&!snap&&e.pointerType==='mouse')trackDock(e)
   if(e.target===handle||e.target===area||e.target.closest('button')){anchor();return}
   if(softwareDisplay&&dock.goal>.02){anchor();return}
   if(fine.matches&&e.pointerType!=='touch')target((x-835)/740,(y-470)/400)
 });
 function release(e){
   if(!drag)return;
   drag='';card.classList.remove('grabbing');
   if(!moved&&e.type==='pointerup'){
    settle(other(Math.round(dragAngle)+1))
   }else settle(Math.round(position))
 }
 for(const name of ['lostpointercapture','pointercancel','pointerup'])card.addEventListener(name,release);
 card.addEventListener('pointerleave',()=>{if(!drag&&!press&&mode==='rest'){resetDock();hovered=-1;label();target()}});
 handle.onblur=()=>{if(!drag){resetDock();queue()}};
 handle.addEventListener('keydown',e=>{
   if(mode!=='rest'||drag)return;
   let v=snap?snap.end:selected;
   if(['ArrowLeft','ArrowUp'].includes(e.key))v--;
   else if(['ArrowRight','ArrowDown'].includes(e.key))v++;
   else if(e.key==='Home')v=0;
   else if(e.key==='End')v=count-1;
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();launch(v);return}
   else return;
   e.preventDefault();anchor();snap=null;resetDock();wake=true;revealed=1;hovered=-1;change(v);dock.at=dock.to=0;dock.power=dock.goal=1;paintFilm();queue()
 });
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mode!=='rest'){e.preventDefault();back()}
 });
 label();size();lastTime=performance.now();queue()
}
function visibility(){
 if(animId)cancelAnimationFrame(animId);
 animId=0;lastTime=performance.now();
 if(!visible||document.hidden){hush();}
 else if(mode==='rise'){if((lastTime-startAt)/1000>=duration){flown=true;detail()}else listen()}
 if(visible&&!document.hidden)queue()
}
window.addEventListener('resize',size);
window.addEventListener('pagehide',()=>cancelAudio(false));
window.addEventListener('pageshow',visibility);
document.addEventListener('visibilitychange',visibility);
reduce.addEventListener('change',()=>{
 if(reduce.matches&&mode==='rise')detail();
 else if(reduce.matches&&returnAt){returnAt=0;paintFilm()}
 else target()
});
