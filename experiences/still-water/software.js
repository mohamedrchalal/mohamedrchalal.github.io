// Software compositing. Cache the original pose drawings in wall coordinates.
// Only the active pair, ripples and reflection are sampled on each frame.
function software(stage,cv,figure){
 const g=cv.getContext('2d',{alpha:false}),eye=[0,0],eyeT=[0,0],look={fade:0,slow:.5,rays:0,trail:.02}
 const W={},V={scale:.5},sea={ph:0,t:0,r:1000,slow:1,drops:[]}
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,cl=x=>Math.max(0,Math.min(1,x)),noop=()=>{}
 function layer(w,h){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
 let grain,reflection,pool,mirror,down
 const scratch=[];let cache=new WeakMap()
 function workCanvas(){
  return scratch.pop()||layer(W.nx,W.ny)
 }
 let bg,wallImage,portrait,view,unit,top,left,horizon,glint,across,tall
 function build(asp){
  const pw=Math.min(14.4,Math.max(3.4,12.099*asp*.86))
  Object.assign(W,{asp,pw,key:pw.toFixed(3)+":"+stage.clientHeight+":"+stage.clientWidth,flat:{n:0},nx:Math.round(pw*64),ny:346})
 }
 function screen(){
  const b=stage.getBoundingClientRect(),k=Math.min(devicePixelRatio||1.5,660/b.height,1376/b.width)
  // Keep the same wall projection. The unlit margins of very wide stages need no repaint.
  const span=Math.min(b.width,b.height*1.85)
  cv.style.width=span+"px";cv.style.marginInline="auto"
  V.w=cv.width=Math.round(span*k);V.h=cv.height=Math.round(b.height*k)
  const {w,h}=V;unit=h/12.099;top=h*.074;left=w/2-W.pw*unit/2;horizon=Math.round(h*.587)
  scratch.length=0;cache=new WeakMap()
  grain=new Float32Array(W.nx*W.ny)
  reflection=layer(w*.64,(h-horizon)*.68);mirror=layer(reflection.width,horizon*.65);down=mirror.getContext("2d",{alpha:false});pool=reflection.getContext('2d',{alpha:false})
  across=Math.round(W.pw*unit);tall=Math.round(5.4*unit)
  wallImage=layer(w,horizon);view=wallImage.getContext('2d',{alpha:false})
  bg=layer(w,horizon);const a=bg.getContext('2d'),grad=a.createRadialGradient(w/2,h*.32,0,w/2,h*.34,h*.78)
  for(const [x,c] of [[0,'#605e5b'],[.36,'#343331'],[.72,'#101011'],[1,'#050506']])grad.addColorStop(x,c)
  a.fillStyle=grad;a.fillRect(0,0,w,horizon)
  const d=a.getImageData(0,0,w,horizon)
  for(let i=0;i<d.data.length;i+=4){let v=(Math.random()-.5)*9;for(let j=0;j<3;j++)d.data[i+j]+=v}
  a.putImageData(d,0,0)
  a.strokeStyle='#0002';a.lineWidth=.65
  for(let j=-4;j<=4;j++){let x=w/2+j*h*.31;a.beginPath();a.moveTo(x,0);a.lineTo(x,horizon);a.stroke()}
  for(let j=1;j<=3;j++){a.fillStyle='#0002';a.fillRect(0,h*j*.158,w,.75)}
  portrait=layer(h*.16,h*.34);portrait.getContext('2d').drawImage(figure,0,0,portrait.width,portrait.height)
  glint=layer(w,Math.max(1,h-horizon));const r=glint.getContext('2d'),fade=r.createLinearGradient(0,0,0,h-horizon)
  fade.addColorStop(0,'#0606073c');fade.addColorStop(.4,w<h?'#060607ca':'#06060787');fade.addColorStop(1,'#050506fa');r.fillStyle=fade;r.fillRect(0,0,w,h)
 }
 function* make(poses,o,p){
  p.images=[]
  // Give the straight edges of framed projections finer samples.
  p.framed=!!p.box&&poses.length===1&&!!p.gamma
  if(p.box){let [x,,width]=p.box(W.pw,5.4);p.bounds=[(x-.42)/W.pw,(x+width+.42)/W.pw]}
  for(const paint of poses){
   // Reuse previous poses; a weak key never holds an obsolete text closure.
   if(cache.has(paint)){p.images.push(cache.get(paint));p.n=p.images.length;p.ready=true;yield;continue}
   const c=workCanvas(),a=c.getContext('2d',{willReadFrequently:true});a.globalCompositeOperation="source-over";a.globalAlpha=1
   a.fillStyle='#000';a.fillRect(0,0,c.width,c.height)
   a.save();a.scale(c.width/W.pw,c.height/5.4);a.lineJoin=a.lineCap='round';a.fillStyle=a.strokeStyle='#fff'
   paint(a,W.pw,5.4);a.restore();yield
   const light=workCanvas(),l=light.getContext('2d',{willReadFrequently:true})
   l.globalCompositeOperation='copy';l.globalAlpha=1
   l.filter='blur(1px)';l.drawImage(c,0,0);l.filter='none';l.globalCompositeOperation='lighter'
   l.globalAlpha=p.dart?.16:.31;l.drawImage(c,0,0);yield
   for(let radius of [6,22]){
    let sm=layer(c.width/4,c.height/4),b=sm.getContext('2d')
    b.filter='blur('+radius/4+'px)';b.drawImage(c,0,0,sm.width,sm.height)
    l.globalAlpha=p.dart?.43:.72;l.drawImage(sm,0,0,c.width,c.height);yield
   }
   
   // Prismatic dispersion and caustic ridges are baked once per pose.
   const pixels=l.getImageData(0,0,c.width,c.height),rgb=pixels.data,row=new Uint8ClampedArray(c.width*4),lut=grain
   for(let y=0;y<c.height;y++){
    const bias=(3+Math.round(2*sin(y*.081)))*4
    const offset=y*c.width*4
    row.set(rgb.subarray(offset,offset+c.width*4))
    for(let x=5;x<c.width-5;x++){
     const j=x*4,at=offset+j,v=row[j],index=at>>2
     let glow=lut[index]
     if(!glow){
      const f=sin(x*.057+y*.032+1.3*sin(y*.066))
      glow=lut[index]=.62+.145*f+.118*sin(y*.094+x*.033+2*f)+.047*cos(x*.177-y*.125)
     }
     const k=p.dart?.89:1
     rgb[at]=(v*.66+row[j-bias]*.34)*glow*k*1.04
     rgb[at+1]=v*glow*k
     rgb[at+2]=(v*.62+row[j+bias]*.38)*glow*k
    }
    if(y%36===35)yield
   }
   l.putImageData(pixels,0,0)
   // Scale once so scanline animation is a sequence of integer blits.
   const baked=layer(across,tall),ctx=baked.getContext('2d')
   ctx.drawImage(light,0,0,across,tall)
   if(grain!==lut)return
   if(scratch.length<4)scratch.push(light,c)
   if(poses.length>1)cache.set(paint,baked)
   p.images.push(baked);p.n=p.images.length;p.ready=true;yield
  }
  p.done=true
 }
 function morph(to,x,z,speed=8){sea.A=sea.B;sea.B=to;sea.r=0;sea.speed=speed;sea.on=true;sea.x=x}
 function drop(x,z,a=1){sea.drops.push({x,z,a,t:sea.t});if(sea.drops.length>10)sea.drops.shift()}
 function water(dt){
  sea.t+=dt;sea.ph+=dt*sea.slow
  if(sea.seg){const [, ,x,z]=sea.seg.p;drop(x,z,.38);sea.seg=null}
  if(sea.on&&(sea.r+=dt*sea.speed)>11){sea.A=sea.B;sea.on=false}
  while(sea.drops.length&&sea.t-sea.drops[0].t>1.7)sea.drops.shift()
 }
 function draw(t){
  const {w,h}=V,a=view,ph=sea.ph,k=cl(sea.r/8),mix=k*k*(3-2*k),surge=4*mix*(1-mix)
  a.drawImage(bg,0,0)
  a.globalCompositeOperation='lighter'
  function beam(p,alpha){
   if(!p?.n||alpha<.002)return
   let age=t-p.t0,[i,j,f]=p.play&&p.n>1?p.play(age,p.n):[0,0,0],[x,y]=p.dart?p.dart(age):[0,0]
   const X=left+unit*x-eye[0]*h*.009,Y=top-unit*y
   function pose(image,amount){
    if(!image||amount<.002)return
    a.globalAlpha=amount*alpha*.96
    const strips=p.framed?Math.min(360,across):p.dart?160:98,dw=across/strips
    for(let u=0;u<strips;u++){
     const q=u/strips,r=sin(q*26+ph*2.7)+.6*cos(q*59-ph*3.3)+.24*sin(q*118+ph*4.7)
     let delta=r*((p.dart?.0018:w<h?.003:.006)+.034*surge+.006*look.rays)
     for(let idx=0;idx<sea.drops.length;idx++){const d=sea.drops[idx],z=(q-.5)*W.pw+x-d.x,l=sea.t-d.t;if(Math.abs(z)<3.3)delta+=.024*d.a*sin(z*4-l*13)*Math.exp(-z*z*.54-l*2)}
     const edge=Math.round(u*dw),end=Math.round((u+1)*dw)
     if(p.box){const start=p.bounds[0],stop=p.bounds[1];if(q<start||q>stop)continue}
     a.drawImage(image,edge,0,end-edge,tall,Math.round(X)+edge,Math.round(Y+delta*h),end-edge,tall)
    }
   }
   pose(p.images[i],1-f);pose(p.images[j],f)
  }
  beam(sea.A,1-mix);beam(sea.B,mix);a.globalAlpha=1
  a.fillStyle="#fff5de";for(let i=0;i<65;i++){a.globalAlpha=.08+.075*sin(i*18+t);a.fillRect(w*.5+h*.63*sin(i*42+t*.008),horizon*(.5+.5*cos(i*12+t*.024)),1.4,1.4)}
  a.globalAlpha=1
  if(look.rays>.01){a.strokeStyle='rgba(255,239,199,'+look.rays*.085+')';a.beginPath();for(let i=0;i<140;i++){let x=w*.5+h*.6*sin(i*12);a.moveTo(x,h*.17+h*.2*cos(i*31));a.lineTo(x+(x-w*.5)*.36,horizon)}a.stroke()}
  a.globalCompositeOperation='source-over'
  g.drawImage(wallImage,0,0);// Sample a continuous wave field at the lower spatial frequency of reflected light.
  const pw=reflection.width,phh=reflection.height
  down.drawImage(wallImage,0,0,pw,mirror.height)
  pool.fillStyle="#050506";pool.fillRect(0,0,pw,phh)
  for(let y=0;y<phh;y++){
   const v=y/phh,r=sin(y*.17+ph*3.3)+.56*sin(y*.315-ph*4.8)+.29*cos(y*.67+ph*3)
   const sy=Math.min(horizon-4,Math.max(0,horizon-4-h*.61*Math.pow(v,.75)+r*h*(.012+.026*v)))
   const dx=Math.round(pw*.013*r)
   pool.drawImage(mirror,0,Math.round(sy*mirror.height/horizon),pw,1,dx,y,pw,1)
  }
  g.drawImage(reflection,pw*.028,0,pw*.944,phh,0,horizon,w,h-horizon)
  g.drawImage(glint,0,horizon)
  for(const d of sea.drops){let age=sea.t-d.t;g.strokeStyle='rgba(246,238,216,'+.24*d.a*Math.exp(-2*age)+')';g.beginPath();g.ellipse(w/2+d.x*unit,horizon+h*.015*d.z,age*h*.29,age*h*.034,0,0,pi*2);g.stroke()}
  let fx=Math.round(w/2-portrait.width/2-eye[0]*h*.026),fy=Math.round(h*.744-portrait.height)
  g.drawImage(portrait,fx,fy);g.save();g.translate(fx,fy+portrait.height);g.scale(1,-.68);g.globalAlpha=.55;g.drawImage(portrait,0,-portrait.height);g.restore()
  if(look.fade<1){g.fillStyle='rgba(4,4,5,'+(1-look.fade)+')';g.fillRect(0,0,w,h)}
 }
 return {software:true,ready:figure.decode(),W,V,eye,eyeT,look,sea,screen,build,draw,water,drop,morph,make,figure:()=>figure,picture:o=>({...o,t0:0,n:0,cpu:0}),free:noop,built:()=>true,once:noop,light:noop,adapt:noop,stir:noop,wall:(x,y)=>[x*W.asp*6.0495,5.4*((1-y)/2-.074)/.446,y>-.174],touch:(x,y)=>[x*W.asp*6.0495,Math.max(1,(1-y)*4),1]}
}
