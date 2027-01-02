// The tasks of the made-up project, and the strands between them.
// at: column 0 to 1. level: 0 is the first work, at the bottom. tray: its place before anyone has sorted the work.
const tasks=[
 {id:'times',name:'Timetable',at:.17,level:0,tray:1},
 {id:'fares',name:'Fares',at:.5,level:0,tray:4},
 {id:'map',name:'Map',at:.83,level:0,tray:3},
 {id:'book',name:'Booking',at:.33,level:1,tray:2},
 {id:'guide',name:'Guide',at:.83,level:1,tray:5},
 {id:'launch',name:'Launch',at:.58,level:2,tray:0}
]
const links=[['times','book'],['fares','book'],['map','guide'],['book','launch'],['guide','launch'],['launch','goal']].map(([from,to])=>({from,to}))
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const rgb=(c,k)=>'rgb('+c.map(v=>Math.round(Math.min(255,v*k))).join(' ')+')'
// Evenly spaced points along a link, from the top of one task to the foot of the next.
function trace(link,a,b){
 const lean=(a.y-b.y)*.55,fine=[],P=(u,p,q,r,s)=>{const v=1-u;return v*v*v*p+3*v*v*u*q+3*v*u*u*r+u*u*u*s}
 let length=0
 for(let i=0;i<=80;i++){
  const u=i/80,x=P(u,a.x,a.x,b.x,b.x),y=P(u,a.y,a.y-lean,b.y+lean,b.y)
  if(i)length+=Math.hypot(x-fine[i-1].x,y-fine[i-1].y)
  fine.push({x,y,d:length})
 }
 const n=Math.max(8,Math.round(length/2.4)),points=[]
 for(let i=0,k=1;i<=n;i++){
  const d=length*i/n
  while(k<80&&fine[k].d<d)k++
  const p=fine[k-1],q=fine[k],t=(d-p.d)/(q.d-p.d||1),l=Math.hypot(q.x-p.x,q.y-p.y)||1
  points.push({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t),nx:-(q.y-p.y)/l,ny:(q.x-p.x)/l,d})
 }
 link.points=points;link.length=length
}
function thread(g,points,part,color,width,dash){
 const end=Math.round((points.length-1)*part)
 if(end<1)return
 g.beginPath();g.moveTo(points[0].x,points[0].y)
 for(let i=1;i<=end;i++)g.lineTo(points[i].x,points[i].y)
 g.setLineDash(dash||[]);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([])
}
// Two plies in the bot's colour, twisted. They travel upward only while it works.
function rope(g,points,part,turn,color,size){
 const end=Math.round((points.length-1)*part)
 if(end<1)return
 thread(g,points,part,'#0a0e16',size*3)
 const twist=Math.PI/(size*2.35)
 for(const top of [false,true])for(const ply of [0,1]){
  const spot=i=>{const p=points[i],f=p.d*twist-turn+ply*Math.PI,w=Math.sin(f)*size*.62;return [p.x+p.nx*w,p.y+p.ny*w,Math.cos(f)]}
  g.beginPath()
  for(let i=0,pen=false;i<=end;i++){
   const [x,y,z]=spot(i)
   if(!top||z>-.12){pen?g.lineTo(x,y):g.moveTo(x,y);pen=true}else pen=false
  }
  if(top){g.strokeStyle='#0a0e16';g.lineWidth=size*1.5;g.stroke()}
  g.strokeStyle=rgb(color,(ply?.72:1.04)*(top?1:.6));g.lineWidth=size*1.12;g.stroke()
 }
}
