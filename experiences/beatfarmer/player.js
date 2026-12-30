const pads=[],bars=[],raw=[],bank=[],heard=[],recipes=renderKit();
let running=false,pending=false,timer=0,out=null,desk=null,lastKick=null;
let tick=0,due=0,jump=null,spot=null,marked=-1,shown=0,range=null;
let song=newBeat(opening(/*seed*/11));
function opening(seed){return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const target=()=>range||[0,song.bars.length];
const inRange=n=>n>=target()[0]&&n<target()[1];
const empty=()=>!song.bars.some(b=>b.chord||b.tune.length||b.drums.some(row=>row.includes(true)));
const rangeText=()=>!range?'the whole loop':range[1]-range[0]===1?'bar '+range[1]:'bars '+(range[0]+1)+' to '+range[1];
const say=text=>{status.textContent=text};

// Render one drum at a time, before anyone asks for sound.
(function warm(){if(raw.length<3)setTimeout(()=>{if(raw.length<3)raw.push(recipes[raw.length]());warm()},raw.length?40:450)})();
function openDesk(){
 if(!out){
  // The app's master: a fast compressor, then a soft limit.
  const master=ac.createGain(),limit=ac.createWaveShaper();
  out=ac.createDynamicsCompressor();
  out.threshold.value=-11;out.knee.value=8;out.ratio.value=15;out.attack.value=.001;out.release.value=.14;
  master.gain.value=.69;limit.curve=Float32Array.from({length:4097},(_,i)=>.91*Math.tanh((i-2048)/1800));
  out.connect(master);master.connect(limit);limit.connect(ac.destination);
  while(raw.length<3)raw.push(recipes[raw.length]());
  for(const sides of raw){
   const b=ac.createBuffer(2,sides[0].length,RATE);
   sides.forEach((side,k)=>b.getChannelData(k).set(side));bank.push(b)
  }
 }
 const bus=ac.createGain();bus.connect(out);
 const [drums,chords,lead]=[1,.55,.65].map(v=>{const g=ac.createGain();g.gain.value=v;g.connect(bus);return g});
 return {bus,drums,chords,lead,sources:new Set()}
}
function closeDesk(){
 if(!desk)return;
 const {bus,sources}=desk,now=ac.currentTime;desk=null;
 bus.gain.setTargetAtTime(0,now,.012);
 for(const q of sources)try{q.stop(now+.12)}catch{}
 setTimeout(()=>bus.disconnect(),260)
}
function begin(source,when,last){
 const {sources}=desk;
 sources.add(source);source.start(when);
 source.onended=()=>{sources.delete(source);last.disconnect()}
}
function hit(r,when){
 if(muted||!ac||ac.state!=='running')return;
 desk??=openDesk();
 const src=ac.createBufferSource(),g=ac.createGain();
 src.buffer=bank[r];src.connect(g);g.connect(desk.drums);
 // A new kick cuts off the last one, so the low end stays clear.
 if(!r){lastKick?.gain.setTargetAtTime(0,when,.004);lastKick=g}
 begin(src,when,g)
}
// The silk pad and electric piano from the app: pitch ratio, level, decay, cents, shape.
const silk=[[1,.043,0,-6,'triangle'],[1,.043,0,0,'triangle'],[1,.043,0,6,'triangle'],[2,.028,0,-4],[3,.009,0,5]];
const piano=[[1,.124,2.6],[1,.035,1.9,4],[2,.029,.6],[3.99,.049,.32],[7.03,.027,.12]];
function voice(notes,when,end,held){
 const group=ac.createGain(),tail=held?.14:.055,level=held?.795:.852;
 group.connect(held?desk.chords:desk.lead);
 group.gain.setValueAtTime(0,when);group.gain.linearRampToValueAtTime(level,when+(held?.11:.003));
 group.gain.setTargetAtTime(0,end,tail);
 for(const midi of notes)for(const [ratio,amount,decay,cents=0,shape='sine'] of held?silk:piano){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=shape;o.detune.value=cents;o.frequency.value=440*2**((midi-69)/12)*ratio;
  g.gain.setValueAtTime(amount,when);if(decay)g.gain.setTargetAtTime(0,when,decay);
  o.connect(g);g.connect(group);begin(o,when,g);o.stop(end+tail*7)
 }
 setTimeout(()=>group.disconnect(),(end+tail*7-ac.currentTime)*1000+400)
}
function schedule(){
 if(!running)return;
 if(muted||!ac||document.hidden){silence();return}
 const now=ac.currentTime;
 if(due<now-.12)due=now;
 desk??=openDesk();
 while(due<now+.09){
  if(tick%BAR===0&&jump!==null){tick=jump*BAR;jump=null}
  if(tick>=song.bars.length*BAR)tick=0;
  const bar=song.bars[Math.floor(tick/BAR)],at=tick%BAR,unit=7.5/song.bpm;
  // Swing lengthens the first eighth of each beat and shortens the second.
  const length=unit*(1+song.swing/200*(at%8<4?1:-1));
  if(at%4===0)bar.drums.forEach((steps,r)=>{if(steps[at/4])hit(r,due)});
  if(!at&&bar.chord)voice(chordNotes(song,bar.chord),due,due+BAR*unit-.02,true);
  for(const [t,len,p] of bar.tune)if(t===at)voice([p],due,due+len*unit*.94,false);
  heard.push({tick,at:due,length});due+=length;tick++
 }
 timer=setTimeout(schedule,24)
}
function mark(step){
 if(step===marked)return;
 marked=step;for(let p=0;p<8;p++)pads[p].classList.toggle('tick',p===step)
}
function draw(){
 if(!running)return;
 const now=ac.currentTime-(ac.outputLatency||0);
 while(heard.length&&heard[0].at<=now)spot=heard.shift();
 if(spot){
  // With reduced motion the line steps along with the drums and does not glide.
  const t=reduce.matches?spot.tick-spot.tick%4:spot.tick+clamp((now-spot.at)/spot.length);
  const n=Math.floor(spot.tick/BAR);
  needle.hidden=false;needle.style.left=t/(song.bars.length*BAR)*100+'%';
  if(n!==shown&&inRange(n)){shown=n;paintGrid()}
  mark(n===shown?Math.floor(spot.tick%BAR/4):-1)
 }
 requestAnimationFrame(draw)
}
function startPattern(){
 if(muted||!ac)return;
 pending=false;running=true;tick=target()[0]*BAR;due=ac.currentTime+.05;syncTransport();schedule();requestAnimationFrame(draw)
}
function silence(){
 pending=false;running=false;clearTimeout(timer);closeDesk();
 heard.length=0;spot=jump=null;needle.hidden=true;mark(-1);syncTransport()
}
function askForSound(){
 if(muted){pending=true;syncTransport();if(!warming)enableSound()}else startPattern()
}
function syncTransport(){
 const none=empty();
 playLoop.classList.toggle('playing',running);
 playLoop.textContent=pending?'Starting…':running?'Stop':'Play';
 playLoop.disabled=none&&!running;
 copyBars.setAttribute('aria-disabled',String(none||song.bars.length>=LIMIT));
 varyBars.setAttribute('aria-disabled',String(none));erase.setAttribute('aria-disabled',String(none))
}
function paintGrid(){
 for(const b of pads)b.setAttribute('aria-pressed',String(song.bars[shown].drums[b.dataset.r][b.dataset.p]));
 bars.forEach((b,i)=>b.classList.toggle('shown',i===shown))
}
// One small drawing for each part of each bar: hits by drum, chords by degree, notes by pitch.
function paint(){
 const pitches=song.bars.flatMap(b=>b.tune.map(n=>n[2])),low=Math.min(...pitches),span=Math.max(6,Math.max(...pitches)-low);
 bars.forEach((b,i)=>{
  const bar=song.bars[i],on=!!bar,lines=['','',''];
  b.classList.toggle('off',!on);b.disabled=!on;b.setAttribute('aria-pressed',String(!!range&&on&&inRange(i)));
  if(!on)return;
  bar.drums.forEach((steps,r)=>steps.forEach((hit,p)=>{if(hit)lines[0]+='M'+(p*4+.3)+' '+(8.5-3.4*r).toFixed(1)+'h2v2.4h-2z'}));
  if(bar.chord)lines[1]='M0 '+(8.5-bar.chord)+'h32v2.6h-32z';
  for(const [t,len,p] of bar.tune)lines[2]+='M'+t+' '+(9.6-8.6*(p-low)/span).toFixed(1)+'h'+(len-.7)+'v1.8h-'+(len-.7)+'z';
  b.querySelectorAll('path').forEach((path,k)=>path.setAttribute('d',lines[k]))
 });
 paintGrid();syncTransport()
}
// New material is drawn from left to right, one bar after the other.
function sweep(from,to){
 if(reduce.matches)return;
 bars.slice(from,to).forEach((b,i)=>b.querySelectorAll('path').forEach(path=>path.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:300,delay:i*75,fill:'backwards',easing:'cubic-bezier(.3,.7,.3,1)'})))
}
$('.newBeat').onclick=()=>{
 silence();
 song=newBeat(Math.random,song.name);range=null;shown=0;
 paint();sweep(0,4);say(song.name+', '+song.bpm+' BPM');askForSound()
};
playLoop.onclick=()=>{if(running||pending)silence();else askForSound()};
copyBars.onclick=()=>{
 const n=song.bars.length;
 if(empty())return say('Nothing here to copy yet');
 if(n>=LIMIT)return say(LIMIT+' bars is the limit here');
 song.bars.push(...structuredClone(song.bars));range=[n,n*2];shown=n;
 paint();say('Copied into '+rangeText())
};
varyBars.onclick=()=>{
 if(empty())return say('Nothing here to vary yet');
 const [from,to]=target();
 vary(song,from,to,Math.random);
 // Move on to the changed bars at the next bar line, so they are heard soon.
 if(running&&spot&&!inRange(Math.floor(spot.tick/BAR)))jump=from;
 paint();sweep(from,to);say('Varied '+rangeText())
};
erase.onclick=()=>{
 if(empty())return say('Already empty');
 for(const bar of song.bars.slice(...target())){bar.drums.forEach(steps=>steps.fill(false));bar.chord=0;bar.tune=[]}
 if(empty())silence();
 paint();say('Cleared '+rangeText())
};
for(let i=0;i<LIMIT;i++){
 const b=document.createElement('button');b.type='button';b.className='bar';b.setAttribute('aria-label','Bar '+(i+1));
 b.innerHTML='<b>'+(i+1)+'</b>'+'<svg viewBox="0 0 32 12" preserveAspectRatio="none" aria-hidden="true"><path/></svg>'.repeat(3);
 b.onclick=()=>{
  range=range&&range[0]===i&&range[1]===i+1?null:[i,i+1];
  shown=i;paint();say(range?'Bar '+(i+1)+' picked':'Whole loop picked')
 };
 bars.push(b);needle.before(b)
}
for(let r=0;r<3;r++){
 const id=['Kick','Snare','Hat'][r],name=document.createElement('span');
 name.textContent=id;grid.append(name);
 for(let p=0;p<8;p++){
  const b=document.createElement('button');b.type='button';b.className='pad';b.dataset.r=r;b.dataset.p=p;
  b.setAttribute('aria-label',id+', step '+(p+1));b.tabIndex=pads.length?-1:0;
  b.onfocus=()=>{for(const other of pads)other.tabIndex=other===b?0:-1};
  // A step changes in every picked bar, or in the whole loop when none are picked.
  b.onclick=()=>{
   const on=b.getAttribute('aria-pressed')!=='true';
   for(const bar of song.bars.slice(...target()))bar.drums[r][p]=on;
   if(on&&!running&&!muted)hit(r,ac.currentTime);
   if(running&&empty())silence();
   paint()
  };
  pads.push(b);grid.append(b)
 }
}
// The grid is one Tab stop. Arrow keys move inside it.
grid.onkeydown=e=>{
 const at=pads.indexOf(e.target),dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;
 if(at<0||!dx&&!dy)return;
 e.preventDefault();
 pads[clamp(Math.floor(at/8)+dy,0,2)*8+clamp(at%8+dx,0,7)].focus()
};
function stopAudio(){silence()}
function onReady(){if(pending)startPattern();else syncTransport()}
paint();say(song.name+', '+song.bpm+' BPM');
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
