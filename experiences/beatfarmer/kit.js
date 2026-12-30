// The Knock kit from BeatFarmer Studio (public/kits.js), with a lighter mix that renders on the page.
// Equations and seeded noise only. There are no recordings.
const RATE=48000
function renderKit(){
 const fall=(t,d,shape=1)=>Math.exp(-((t/d)**shape))
 const random=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1
 const make=(seconds,fn)=>{
  const n=Math.round(seconds*RATE),out=[new Float32Array(n),new Float32Array(n)]
  for(let i=0;i<n;i++)[out[0][i],out[1][i]]=fn(i/RATE)
  return out
 }
 const hiss=(seed,width)=>{
  const next=random(seed)
  return ()=>{const mid=next(),side=next()*width;return [(mid+side)/(1+width),(mid-side)/(1+width)]}
 }
 // Second-order filters: high-pass, low-pass and a bell.
 function filter(x,type,freq,q=Math.SQRT1_2,gain=0){
  const w=tau*freq/RATE,c=cos(w),a=sin(w)/(2*q),A=10**(gain/40)
  const [b0,b1,b2,a0,a1,a2]={
   low:[(1-c)/2,1-c,(1-c)/2,1+a,-2*c,1-a],
   high:[(1+c)/2,-1-c,(1+c)/2,1+a,-2*c,1-a],
   bell:[1+a*A,-2*c,1-a*A,1+a/A,-2*c,1-a/A]
  }[type]
  return x.map(ch=>{
   let x1=0,x2=0,y1=0,y2=0
   return ch.map(v=>{const y=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;return y})
  })
 }
 const eq=(x,...steps)=>steps.reduce((y,s)=>filter(y,...s),x)
 const add=(x,y,level)=>x.map((ch,k)=>ch.map((v,i)=>v+(y[k][i]||0)*level))
 // Round off the peaks, set the level and fade the last part so nothing ends on a click.
 function finish(x,drive,level){
  const top=x.reduce((m,ch)=>ch.reduce((a,v)=>Math.max(a,Math.abs(v)),m),1e-9),n=x[0].length,g=10**(drive/20)
  return x.map(ch=>ch.map((v,i)=>Math.tanh(v/top*g)/Math.tanh(g)*level*Math.min(1,(n-1-i)/(n*.3),(i+1)/12)))
 }
 const drop=(f,...falls)=>t=>tau*falls.reduce((p,[a,d])=>p+a*d*(1-Math.exp(-t/d)),f*t)
 function kick(){
  const p=drop(49,[118,.034],[950,.0034]),n=hiss(11,.3)
  const body=make(.6,t=>{const v=(sin(p(t))+.1*sin(2*p(t)))*fall(t,.2,1.7);return [v,v]})
  const click=filter(make(.03,t=>n().map(v=>v*fall(t,.0028))),'high',2600)
  return finish(eq(add(body,click,.5),['bell',54,1.1,3],['bell',310,1,-5],['bell',3600,.9,7]),4,.7)
 }
 function snare(){
  const [a,b,c]=[194,322,467].map(f=>drop(f,[f*.42,.011])),n=hiss(23,.7)
  const skin=make(.42,t=>{const v=sin(a(t))*fall(t,.085,1.3)+.55*sin(b(t))*fall(t,.05)+.25*sin(c(t))*fall(t,.03);return [v,v]})
  const wires=eq(make(.42,t=>n().map(v=>v*(.9*fall(t,.016)+.62*fall(t,.105,1.25)))),['high',1300],['low',13500],['bell',4200,.8,4])
  return finish(eq(add(skin,wires,3.75),['high',120],['bell',205,1.2,3],['bell',640,1,-4],['bell',9000,.7,4]),9,.6)
 }
 function hat(){
  // Six square-like stacks on unrelated roots, under a layer of air.
  const next=random(5),n=hiss(31,1),modes=[]
  for(const f of [341,453,571,618,797,911])for(let h=1;h*f<19500;h+=2)if(h*f>5000)modes.push([tau*h*f,1/h**.55,next()*3,next()*.6])
  const metal=filter(make(.17,t=>{
   const e=fall(t,.034,.85);let l=0,r=0
   for(const [w,level,phase,side] of modes){l+=level*sin(w*t+phase-side);r+=level*sin(w*t+phase+side)}
   return [l*e,r*e]
  }),'high',7200)
  const air=filter(make(.17,t=>n().map(v=>v*(fall(t,.004)+.45*fall(t,.04)))),'high',8600)
  return finish(filter(add(metal,air,3.4),'bell',9500,.9,3),9,.25)
 }
 return [kick,snare,hat]
}
