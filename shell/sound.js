function updateSound(){
 const ok=!muted&&ac&&ac.state==='running'&&!warming;
 const label=retry?'Retry sound':warming?'Starting…':ok?'Sound on':'Sound off';
 sound.setAttribute('aria-pressed',String(!!ok));
 sound.querySelector('span').textContent=label;
 sound.querySelector('.soundIcon').setAttribute('d',ok?'M16 8q4 4 0 8m3-11q7 7 0 14':'m17 10 5 5m0-5-5 5');
 sound.title=retry?'Playback did not start. Try again.':ok?'Mute wing sound':'Enable wing sound'
}
function cancelAudio(failed){
 audioRequest++;warming=false;retry=failed;muted=true;
 hush();updateSound()
}
function enableSound(){
 if(!muted||warming){cancelAudio(false);return}
 const id=++audioRequest;warming=true;retry=false;updateSound();
 const fail=()=>{if(id===audioRequest)cancelAudio(true)};
 try{
   if(!ac||ac.state==='closed'){
     ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
     ac.onstatechange=()=>{
       if(!warming&&!muted&&ac.state!=='running')cancelAudio(true)
     }
   }
   const resumed=ac.resume();
   // Start the audio graph under the same pointer gesture. Keep its output
   // gated until the context confirms it has started.
   const unlock=ac.createBufferSource();unlock.buffer=ac.createBuffer(1,64,ac.sampleRate);
   unlock.connect(ac.destination);unlock.start();
   const attempt=setTimeout(()=>{if(warming)fail()},1850);
   Promise.resolve(resumed).then(()=>{
     clearTimeout(attempt);
     if(id!==audioRequest)return;
     if(ac.state!=='running'){fail();return}
     warming=false;muted=false;
     if(!pcm)pcm=makeWingSound(24000);listen();clickSound();updateSound();
     const start=ac.currentTime;
     setTimeout(()=>{if(id===audioRequest&&!document.hidden&&ac.currentTime<=start)fail()},650)
   },fail).catch(fail)
 }catch{fail()}
}
function makeWingSound(sr){
 const length=sr*5,blend=Math.round(.08*sr);
 const engine=new Float32Array(length),air=new Float32Array(length);
 let r=20821,low=0,mid=0,alto=0,treble=0,dc=0,energy=0;
 const lp=hz=>1-Math.exp(-tau*hz/sr);
 const l=lp(97),m=lp(305),a=lp(840),h=lp(2420),d=lp(43);
 // Alternating pressure lobes, an uneven blade pulse and filtered air.
 for(let i=-blend;i<length;i++){
  r=(Math.imul(1664525,r)+1013904223)>>>0;
  const n=r/2147483648-1;
  low+=l*(n-low);mid+=m*(n-mid);alto+=a*(n-alto);treble+=h*(n-treble);
  const t=i/sr,b=tau*t/5;
  const p=210*b+.49*sin(b*3)+.25*sin(b*5)+.055*sin(b*14+.1)+.024*sin(b*22);
  const load=.91+.065*sin(b*3)+.042*sin(b*7+.6);
  const chop=.4+.6*(.5+.5*cos(p/3+.33*sin(2*b)))**1.45;
  const crest=(.5+.5*sin(p-.4))**4,returning=(.5-.5*sin(p+.31))**5;
  const blade=crest+.61*returning;
  const thud=.22*sin(p)+.44*sin(2*p+.9)+.28*sin(3*p+.15)+.17*sin(4*p-.13)+.118*sin(5*p-.72)+.089*sin(7*p)+.077*sin(6*p+.12);
  const motor=.034*sin(p*11+.83*sin(b*3))+.028*sin(p*15+.51*cos(b*7));
  const rush=2.9*(mid-low)+1.03*(alto-mid)+.23*(treble-alto);
  const flap=thud*(.55+.45*blade)+rush*(.135+.75*blade)+motor;
  const tone=load*chop*flap;
  dc+=d*(tone-dc);
  const k=i<0?i+length:i;
  let v=tone-dc,w=rush;
  if(i>=length-blend){
   const u=(i-length+blend)/blend,g=u*u*(3-2*u);
   v=mix(v,engine[k],g);w=mix(w,air[k],g)
  }
  engine[k]=v;air[k]=w;
  if(i>=0)energy+=v*v
 }
 const factor=.078/Math.sqrt(energy/length);
 for(let j=0;j<length;j++){
   engine[j]=.56*Math.tanh(engine[j]*factor/.56);
   air[j]*=.23
 }
 return {engine,air}
}
let voice=null,pcm=null,audioRequest=0,warming=false,retry=false;
function makeVoice(){
 const sr=24000;
 if(!pcm)pcm=makeWingSound(sr);
 const output=ac.createGain();output.gain.value=0;output.connect(ac.destination);
 function loop(data,modulated=false){
   const buf=ac.createBuffer(1,data.length,sr);
   buf.getChannelData(0).set(data);
   const src=ac.createBufferSource(),vol=ac.createGain();
   src.buffer=buf;src.loop=true;vol.gain.value=0;
   src.connect(vol);if(!modulated)vol.connect(output);
   return {src,vol}
 }
 const main=loop(pcm.engine),wind=loop(pcm.air,true);
 // A looping envelope on the audio clock follows both strokes even if rendering stalls.
 const mod=ac.createBufferSource(),shape=ac.createBuffer(1,sr,sr),envelope=shape.getChannelData(0);
 for(let j=0;j<sr;j++){
   const v=sin(tau*j/sr);
   envelope[j]=.055+.92*Math.abs(v)**3*(.74+.26*v)
 }
 const airLevel=ac.createGain();airLevel.gain.value=0;
 mod.buffer=shape;mod.loop=true;mod.playbackRate.value=goal;
 mod.connect(airLevel.gain);wind.vol.connect(airLevel);airLevel.connect(output);
 const now=ac.currentTime,offset=phase/(42*tau);
 main.src.playbackRate.value=goal/42;
 main.src.start(now,offset);wind.src.start(now,0);mod.start(now,phase/tau);
 voice={output,main,wind,mod};
 setRotorRate()
}
function hush(){
 if(!voice)return;
 const old=voice,now=ac.currentTime;
 voice=null;
 if(old.output.gain.cancelAndHoldAtTime)old.output.gain.cancelAndHoldAtTime(now);
 else old.output.gain.cancelScheduledValues(0);
 old.output.gain.setTargetAtTime(0,now,.021);
 old.main.src.stop(now+.14);old.wind.src.stop(now+.14);old.mod.stop(now+.14);
 old.main.src.onended=()=>old.output.disconnect()
}
function listen(){
 if(!ac||ac.state!=='running'||muted||!flying||!visible||document.hidden){hush();return}
 if(!voice)makeVoice()
}
function clickSound(){
 if(muted||!ac)return;
 const n=Math.floor(.026*ac.sampleRate),b=ac.createBuffer(1,n,ac.sampleRate),wave=b.getChannelData(0);
 for(let i=0;i<n;i++)wave[i]=(Math.random()-.5)*Math.exp(-i/(n*.16))*.42;
 const a=ac.createBufferSource(),f=ac.createBiquadFilter();
 a.buffer=b; f.type='bandpass'; f.frequency.value=1640; f.Q.value=.65;
 a.connect(f); f.connect(ac.destination);a.start()
}

