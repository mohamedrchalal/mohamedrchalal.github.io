// The song rules from BeatFarmer Studio (public/ideas.js), cut down to eighth-note drums.
// A song is a list of bars. Each has drums (kick, snare, hat), one chord and a tune.
const BAR=32,LIMIT=8
const row=text=>[...text].map(c=>c==='x')
const grooves=[
 ['House',124,0,['x.x.x.x.','..x...x.','.x.x.x.x'],['x.x.x.x.','..x...x.','.x.x.xxx']],
 ['2-step',132,24,['x....x..','..x...x.','.x.x.x.x'],['x..x.x..','..x...x.','.xxx.x.x']],
 ['Boom bap',90,24,['x..x.x..','..x...x.','xxxxxxxx'],['xx.x.x..','..x...xx','xxxxxxxx']],
 ['Lo-fi',78,30,['x...xx..','..x...x.','xxxxxxxx'],['xx..x...','..x...x.','xxxxxxx.']],
 ['Trap',140,0,['x..x.x..','....x...','xxxxxxxx'],['x..xx...','....x..x','xxxxxxxx']]
]
const progressions=[
 [[1,5,6,4],[6,4,1,5],[1,6,4,5],[4,5,3,6],[2,5,1,6]],
 [[1,6,3,7],[1,4,6,5],[1,3,7,4],[1,7,6,5],[4,1,6,7]]
]
// Start and length in 32nds.
const rhythms=[
 [[0,6],[6,6],[12,4],[20,4],[24,8]],[[0,4],[4,4],[12,8],[22,6]],[[4,4],[8,4],[12,8],[24,4],[28,4]],
 [[0,8],[10,4],[16,4],[20,8]],[[0,3],[4,3],[8,6],[18,4],[24,6]]
]
const pick=(list,rng)=>list[Math.floor(rng()*list.length)]
const scaleOf=s=>(s.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(n=>(n+s.key)%12)
const tones=(s,degree)=>{const scale=scaleOf(s);return [0,2,4].map(i=>scale[(degree-1+i)%7])}
function near(classes,target){
 let best=null
 for(let p=60;p<=79;p++)if(classes.includes(p%12)&&(best===null||Math.abs(p-target)<Math.abs(best-target)))best=p
 return best
}
function newBeat(rng,last){
 const [name,bpm,swing,...drums]=pick(grooves.filter(g=>g[0]!==last),rng)
 const minor=Number(rng()<.5),s={name,bpm,swing,minor,key:pick([0,2,5,7,9],rng),bars:[]}
 const degrees=pick(progressions[minor],rng),rhythm=pick(rhythms,rng),contour=rhythm.map(()=>Math.floor(rng()*5)-2)
 let p=67
 for(let b=0;b<4;b++){
  // One rhythm and contour over the chords, with a new ending each second bar.
  const beats=b===3?pick(rhythms,rng):rhythm
  const tune=beats.map(([t,len],i)=>{
   const target=near(scaleOf(s),clamp(p+(contour[i%contour.length]||1)*2+(b%2&&i===beats.length-1?3:0),60,79))
   p=t%8?target:near(tones(s,degrees[b]),target)
   return [t,len,p]
  })
  s.bars.push({drums:drums[b%2].map(row),chord:degrees[b],tune})
 }
 return s
}
// Kicks move on offbeats only and the backbeat stays. One chord moves to a near relative. Some notes shift.
function vary(s,from,to,rng){
 const bars=s.bars.slice(from,to)
 for(const {drums:[kick,snare,hat]} of bars){
  if(![...kick,...snare,...hat].includes(true))continue
  const loose=[1,3,5,7].filter(i=>kick[i]),spots=[1,3,5,7].filter(i=>!kick[i]&&!snare[i]),gaps=[0,1,2,3,4,5,6,7].filter(i=>!hat[i])
  if(loose.length&&rng()<.5)kick[pick(loose,rng)]=false
  if(spots.length)kick[pick(spots,rng)]=true
  if(gaps.length&&rng()<.8)hat[pick(gaps,rng)]=true
  if(rng()<.4)snare[7]=true
 }
 const chords=bars.filter(b=>b.chord),moved=chords.length&&pick(chords.length>1?chords.slice(1):chords,rng)
 if(moved)moved.chord=(moved.chord-1+pick([2,5],rng))%7+1
 for(const {tune} of bars)for(const note of tune){
  if(rng()>.3)continue
  const choices=scaleOf(s).flatMap(n=>[60+n,72+n]).filter(p=>p!==note[2]&&p<=79&&Math.abs(p-note[2])<6)
  if(choices.length)note[2]=pick(choices,rng)
 }
}
function chordNotes(s,degree){
 const notes=tones(s,degree)
 return [48+notes[0],...notes.map(n=>60+n)]
}
