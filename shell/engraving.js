let seed=18;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const jig=()=>rnd()-.5;
const ivory='#fff5e3', silver='#e1dedb', mist='#c1c7d0', red='#ff4a2b', graphite='#080b10';
function layer(){
  const nodes=[],ink=new Map();
  function point(x,y,z){nodes.push(x,y,z);return nodes.length/3-1}
  function brush(h,a,w,dot){
    a=Math.max(1,Math.round(a*50))/50;w=Math.round(w*10)/10;
    const key=h+' '+a+' '+w+' '+dot;
    if(!ink.has(key)) ink.set(key,{h,a,w,dot,ids:[]});
    return ink.get(key).ids
  }
  function edge(i,j,h=silver,a=.14,w=.8){if(a>.009)brush(h,a,w,false).push(i,j)}
  function dot(i,h=ivory,a=.92,r=1.3){brush(h,a,r,true).push(i)}
  function path(fn,n,h,a,w,specks=0){
    let prev;
    for(let i=0;i<=n;i++){
      const v=point(...fn(i/n));
      if(i)edge(prev,v,h,a,w);
      if(specks && rnd()<specks)dot(v,h,.45+.5*rnd(),.6+.85*rnd());
      prev=v
    }
  }
  let coords;
  function paint(ctx,project,opacity=1){
    if(!coords)coords=new Float32Array(nodes.length/3*2);
    for(let i=0,k=0;i<nodes.length;i+=3,k+=2)project(nodes[i],nodes[i+1],nodes[i+2],coords,k);
    for(const b of ink.values()){
      const weight=clamp((.67-s)/.45);
      ctx.globalAlpha=Math.min(1,b.a*opacity*(1+weight*(b.dot?.12:.28)));ctx.beginPath();const p=b.ids;
      if(!b.dot){
        ctx.lineWidth=b.w*(1+weight*.35);ctx.strokeStyle=b.h;
        for(let k=0;k<p.length;k+=2){
          const i=p[k]*2,j=p[k+1]*2;
          ctx.moveTo(coords[i],coords[i+1]);ctx.lineTo(coords[j],coords[j+1])
        }
        ctx.stroke()
      }else{
        ctx.fillStyle=b.h;
        const r=b.w*(1+weight*.40);
        for(const v of p){let i=v*2;ctx.moveTo(coords[i]+r,coords[i+1]);ctx.arc(coords[i],coords[i+1],r,0,PI*2)}
        ctx.fill()
      }
    }
    ctx.globalAlpha=1
  }
  return {point,edge,dot,path,paint}
}
// The silhouette comes from cross sections through the bill, skull, breast and tail.
const shape=[[207,482,483,0],[290,474,478,2],[400,463,469,3],[508,450,466,8],[553,440,475,14],[584,423,490,33],[617,402,519,53],[655,388,557,65],[692,385,600,74],[731,394,653,89],[775,423,687,94],[810,467,705,89],[862,534,719,68],[912,633,739,49],[964,705,764,31],[1020,760,813,17],[1090,826,869,9],[1152,904,908,0]];
function section(x){
  let i=0;while(i<shape.length-2&&shape[i+1][0]<x)i++;
  const a=shape[Math.max(0,i-1)],b=shape[i],c=shape[i+1],d=shape[Math.min(i+2,shape.length-1)],dx=c[0]-b[0],t=clamp((x-b[0])/dx);
  return [1,2,3].map(k=>mix(b[k],c[k],t*t*(3-2*t))+dx*t*(1-t)*((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-b[k])/(d[0]-b[0])))
}
function bodyPt(x,phi,b=0){
  const [y,Y,z]=section(x);
  return [x,b+mix(y,Y,(1-cos(phi))*.5),z*sin(phi)]
}
const trunk=layer(),outline=[];
for(let i=0;i<=96;i++)outline.push(bodyPt(mix(207,1152,i/96),0));
for(let i=96;i>=0;i--)outline.push(bodyPt(mix(207,1152,i/96),PI));
for(let i=0;i<10;i++){
  const f=i%2?PI:0,b=jig()*3;
  trunk.path(t=>bodyPt(208+942*t,f+.12*sin(11*t+i)+jig()*.06,b+jig()*1.1),95,ivory,i<2?.64:.2,.95,.08)
}
for(let i=0;i<54;i++){
  const x0=435+rnd()*465, len= Math.min(1140-x0,60+rnd()*198),q=rnd()*PI;
  trunk.path(t=>bodyPt(x0+t*len,q+.37*sin(3*t+i)+.12*t,jig()*2),14,ivory,.12,.68)
}
let lastRing=[];
for(let x=210;x<1149;){
  const [y,Y]=section(x),n=Math.max(3,Math.floor((Y-y)/12.5)+3),step=x<528?23:x>967?18:11;
  const ring=[];
  for(let j=0;j<n;j++){
    const f=(j+.78*jig())/(n-1)*PI;
    const xyz=bodyPt(x+jig()*step,f,jig()*3);
    const p=trunk.point(...xyz);
    const throat=x>583 && x<739&&xyz[1]>488+(x-636)*.17&&xyz[1]<570+(x-683)*.73 && rnd()<(1-Math.abs(x-673)/100)*1.4;
    const rim=Math.abs(cos(f))>.8,cap=xyz[1]<420&&x>535;
    const h=throat?red:rim||cap?ivory:silver;
    const level=(throat?.5:cap?.36:rim?.29:.18);
    if(j>0)trunk.edge(ring[j-1],p,h,level,.8);
    if(lastRing.length){
      const k=clamp(Math.round(j/(n-1)*(lastRing.length-1)),0,lastRing.length-1);
      trunk.edge(p,lastRing[k],h,level+.1,rim?1.1:.8);
      if(k>0)trunk.edge(p,lastRing[k-1],h,level,.8);
      if(rnd()>.52&&k+1<lastRing.length)trunk.edge(p,lastRing[k+1],h,.14,.8);
    }
    if(rnd()<.52)trunk.dot(p,h,rnd()<.7?.9:.56,rnd()<.23?1.8:1);
    ring.push(p)
  }
  lastRing=ring;
  x+=step
}
for(let i=0;i<15;i++){
 const k=jig()*45;
 trunk.path(t=>[875+245*t+k*t,664+213*t+27*sin(t*PI)+k*(1-t),k*.8],18,silver,.21,.8,.06)
}
for(let i=0;i<2;i++){
  let px=827+i*27;
  for(let n=0;n<3;n++)trunk.path(t=>[px-22*sin(t*PI)-6*t+n*3,680+t*69,29+17*i],18,ivory,.4,1,.15);
  for(let n=0;n<3;n++)trunk.path(t=>[px-24+19*t+n*4,719+24*sin(t*PI*.51)+5*t-n*4,31+i*13],12,ivory,.46,.93,.1)
}


function plumage(detailed){
 const wing=layer();
 const at=(r,t,v=0,b=0)=>{
    const s=sin(t*PI),bend=Math.pow(r,1.6);
    const tip=r*602,base=(r*.60+.12*r*r)*602;
    const x=mix(base,tip,t)+s*(15+19*r)+b*s;
    const y0=-28*sin(PI*base/618)-4*r,y1=136*Math.pow(Math.max(0,sin(PI*r)),.81)-21*r*(1-r);
    const y=mix(y0,y1,t)-s*(r*38)+s*v;
    return [x,y,sin(PI*r)*(-42+86*t)+22*sin(PI*t)+b];
 };
 const N=16;
 for(let i=0;i<N;i++){
   const r0=i/N,r1=(i+1)/N;
   wing.path(t=>at(r1,t),24,ivory,detailed?.46:.29,1,.025);
   wing.path(t=>at(mix(r0,r1,t),1,-1).map((v,i)=>i===1?v+5*sin(PI*t):v),9,ivory,.57,1.25,.03);
   wing.path(t=>at(mix(r0,r1,.5),t,-.3,-4),14,silver,.33,.85);
   const k=detailed?10:2;
   for(let j=0;j<k;j++){
     let r=mix(r0,r1,rnd()),phase=rnd()*6;
     wing.path(t=>at(r,t,sin(phase+6*t)*4+jig()*1.2,jig()*5),14,silver,j%3?.08:.17,.72,detailed?.014:0)
   }
   if(detailed){
     let prev=[];
     for(let j=0;j<9;j++){
       let strip=[];
       for(let u=0;u<3;u++){
         let q=clamp((j+jig()*.5)/8),r=mix(r0,r1,(u+jig()*.64)/2);
         let p=wing.point(...at(r,q,jig()*6,jig()*6));strip.push(p);
         if(prev.length){
           wing.edge(prev[u],p,ivory,.26,.8);
           if(u)wing.edge(prev[u-1],p,ivory,.21,.8);
         }
         if(u)wing.edge(strip[u-1],p,silver,.1,.85);
         if(rnd()<.29)wing.dot(p,ivory,.94,rnd()>.75?1.6:1);
       }prev=strip
     }
   }
 }
 const leading=(t,k)=>[602*t,(-42+k)*sin(PI*t)-16*sin(PI*t*2.7)*t*(1-t*t*t*t), -24*sin(t*PI)+k];
 for(let i=0;i<(detailed?24:4);i++){
   const b=jig()*17;
   wing.path(t=>leading(t,b+2*sin(i+t*17)+jig()*4),44,ivory,i<3?.75:.22,i<2?1.3:.75,detailed?.044:.015)
 }
 if(detailed)for(let j=0;j<42;j++){
    let q=rnd()*.88, v=jig()*21;
    wing.path(t=>leading(q+t*(1-q),v+24*sin(t*PI)+jig()*10),15,silver,.12,.7,.035)
 }
 return wing
}
const near=plumage(true),echo=plumage(false);
// Contours used for a short exposure of successive positions within a beat.
const contour=layer(), filaments=[];
for(let j=0;j<3;j++){
 contour.path(f=>[602*f,(-42+5*j)*sin(PI*f)-16*sin(PI*f*2.7)*f*(1-f**4),-24*sin(f*PI)],22,ivory,j?.16:.42,1.28)
}
contour.path(f=>[602*f,136*Math.pow(Math.max(0,sin(PI*f)),.81)-21*f*(1-f),44*sin(PI*f)],40,silver,.6,1.25);
for(let j=1;j<=13;j++){
 const r=j/13,b=(r*.6+.12*r*r)*602,y=-28*sin(PI*b/618)-4*r,h=136*Math.pow(Math.max(0,sin(PI*r)),.81)-21*r*(1-r);
 contour.path(f=>[mix(b,r*602,f)+sin(PI*f)*(15+19*r),mix(y,h,f)-sin(PI*f)*r*38,sin(PI*r)*(-42+86*f)+22*sin(f*PI)],9,silver,.32,1.05)
}
for(let j=0;j<144;j++){
 const f=.14+.86*rnd(),z=sin(PI*f);
 filaments.push([f*602,z*(-39+170*rnd()**2),z*(rnd()*63-22)])
}
const renderPhases=Array.from({length:26},(_,i)=>i*(2*PI/26));

const stops=projects.map((_,i)=>mix(-.578,.298,i/(projects.length-1))),lo=stops[0],hi=stops.at(-1),radius=602;
let angle=stops[0],muted=true,ac,mouseX=0,mouseY=0,drag='';
const fine=matchMedia('(hover:hover) and (pointer:fine)'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
let card,canvas,ctx,handle,sound,s=1,ox,oy,cw,ch,tip,root,px=0,py=0;
let followX=0,followY=0,pointAt,grabX=0,grabY=0,anchored=false;
const tau=PI*2;
const strokeAt=a=>Math.acos(clamp(1-2*(a-lo)/(hi-lo),-1,1));
let phase=strokeAt(angle),flying=false,rate=1.12,goal=1.12,visible=true;
let life=0,frameSpan=1/60,pose=null;
let pressure=0,light=false;
function trimPhase(t){return .35*sin(3.77*t)+.15*sin(6.28*t)+.06*sin(17.59*t)}
function smooth(a,b,x){
 const k=clamp((x-a)/(b-a));return k*k*(3-2*k)
}
// Brief looks with different hold times. The tail makes a smaller countersteering gesture.
function watch(t){
 t=(t%16+16)%16;
 const gesture=(at,length,rise,fall)=>smooth(at,at+rise,t)*(1-smooth(at+length,at+length+fall,t));
 return .033*gesture(.45,.72,.13,.44)-.025*gesture(2.35,.36,.18,.22)
       +.047*gesture(3.68,1.01,.16,.35)+.014*gesture(4.13,.25,.09,.12)
       -.042*gesture(6.13,.68,.12,.49)+.022*gesture(7.83,.32,.15,.17)
       -.032*gesture(9.05,1.18,.16,.43)+.049*gesture(11.55,.5,.1,.46)
       +.028*gesture(13.86,.83,.16,.43);
}
function attitude(t){
 const glance=watch(t),counter=watch(t-.136);
 const pitch=glance+.007*sin(3.87*t)+.003*sin(6.97*t);
 const tail=-1.08*counter+.038*sin(4.17*t+.6)+.028*sin(2.36*t)-.019*sin(8.11*t+.3);
 const spread=.044+.04*sin(3.42*t)+.24*Math.abs(glance-counter)*6;
 return {pitch,tail,spread,glance,yaw:1.05*glance+.019*sin(2.55*t),trim:.024*sin(4.03*t)+.026*sin(2.17*t)-.48*counter}
}
let otherTip=null;
function stroke(t){
  const k=clamp((t-lo)/(hi-lo));
  return sin(phase)<0?-2*sqrt(k*(1-k)):2*sqrt(k*(1-k))
}

// The two slipstreams use their own stable seeds and camera depths.
let skyLayers=null,softerWingLayers=new Map();
const windTracks=[[],[]];
function linework(g,depth){
 let seed=depth?15808:977;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const half=()=>rand()-.5,pearl='#fff7e6',fog='#c2cbd9',cold='#9aaabe';
 const blend=(p,q,t)=>p.map((n,j)=>mix(n,q[j],t));
 function dot(x,y,r,a,c){
  g.globalAlpha=clamp(a);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function hair(from,to,count,scatter,weight,scatterDots=0){
  const countC=(from.length-2)/6;
  const n=48*countC;
  for(let i=0;i<count;i++){
   const u=(i+rand()*.78)/count,v=Math.pow(u,.89);
   const q=blend(from,to,v);
   for(let j=2;j<q.length;j++)q[j]+=half()*scatter;
   const tone=rand(),start=rand()*tau,amp=rand()*6,shift=rand()*3+.9;
   const line=tone<.3?cold:tone>.87?pearl:fog;
   const strength=weight*(.036+rand()**3*.247)*(1-.39*v);
   g.strokeStyle=line;g.lineWidth=.57+rand()*.58;
   g.globalAlpha=clamp(strength);g.beginPath();
   const pin=rand()<scatterDots*1.13;
   const points=[];
   const trail=i%9===3?[]:null;
   let lx=0,ly=0;
   for(let j=0;j<=n;j++){
    const a=Math.min(countC-1,Math.floor(j/48)),t=j/48-a,b=1-t,k=6*a;
    const r=j/n;
    const cubic=d=>b*b*b*q[k+d]+3*t*b*b*q[k+2+d]+3*t*t*b*q[k+4+d]+t*t*t*q[k+6+d];
    const x=cubic(0)+amp*sin(shift*r*tau+start)*sin(PI*r);
    const y=cubic(1)+amp*sin(shift*r*tau*1.43+start)*sin(PI*r);
    if(j&&j%6===1){
      g.beginPath();g.moveTo(lx,ly);
      g.globalAlpha=clamp(strength*(.05+.95*Math.min(1,(j+2)/(n*.13),(n-j-1)/(n*.20))))
    }
    if(j)g.lineTo(x,y);
    if(j&&j%6===0)g.stroke();
    if(trail)trail.push([x,y]);
    lx=x;ly=y;
    if(pin&&j>3&&rand()<.19)points.push([x,y])
   }
   if(trail&&windTracks[depth].length<38)windTracks[depth].push(trail);
   for(const point of points){
    const power=rand()**2.4;
    dot(point[0],point[1],.67+1.23*power,(.19+.77*power)*Math.min(1,weight),pearl)
   }
  }
 }
 if(!depth){
  // Rising air at the far shoulder, curling over itself.
  hair([803,461, 742,250,350,224,462,-98, 530,-222,849,-129,883,78],
       [795,445, 763,252,567,159,691,-65, 799,-221,996,57,1076,248],55,53,.91,.18);
  hair([795,465, 755,300,341,238,426,4, 512,-158,752,138,775,308],
       [775,422, 759,274,422,237,518,75, 605,-71,740,112,756,269],33,45,1.13,.22);
  hair([811,470, 819,161,708,-50,798,-136, 940,-262,1225,15,1047,262],
       [823,461, 921,333,940,-169,1100,-137, 1339,-107,1246,177,977,320],46,66,.79,.12);
  hair([813,460, 854,134,931,30,1066,68, 1258,121,1377,5,1398,-180],
       [810,464, 866,202,936,126,1069,159, 1235,194,1419,89,1466,-143],27,62,.82,.11);
  hair([820,457, 897,341,960,79,1064,122, 1166,164,1073,307,984,366],
       [806,451, 787,231,844,-40,1015,6, 1181,51,1145,251,990,357],20,33,.9,.09);
  hair([794,453, 755,323,442,149,581,26, 678,-60,849,33,873,229],
       [806,468, 744,300,651,192,648,124, 643,-13,732,-59,947,-96],22,37,.95,.17);
  // Peripheral filaments whose ends disappear beyond the frame.
  hair([854,497, 1429,380,1723,-133,2050,-73],
       [890,512, 1435,461,1880,348,2000,-129],31,96,.65,.14);
  hair([982,580, 1615,942,1731,431,2130,517],
       [1002,581, 1511,843,1764,632,2123,898],19,100,.69,.11);
 }else{
  hair([816,491, 1006,297,1321,325,1541,131, 1629,54,1677,-52,1649,-168],
       [822,482, 1005,329,1340,259,1477,217, 1648,166,1790,70,1831,-167],32,22,1.38,.13);
  hair([819,488, 998,345,1424,189,1602,231, 1805,279,1658,594,1292,616],
       [823,491, 1123,319,1314,246,1564,311, 1779,367,1555,578,1314,579],18,37,.98,.12);
  hair([870,509, 1165,566,1439,661,1585,583, 1800,468,1789,122,2022,40],
       [871,495, 1144,517,1377,670,1590,545, 1734,461,1730,190,1949,100],19,23,.92,.13);
  // Long, clean return curves. They turn above the right wing and continue offscreen.
  hair([808,482, 937,319,1204,213,1347,34, 1464,-112,1742,-229,1972,-171],
       [820,493, 1010,306,1230,292,1450,153, 1607,54,1824,50,1977,-157],64,60,1.28,.16);
  hair([901,425, 1172,319,1384,7,1587,11, 1731,14,1690,280,1492,387],
       [1004,410, 1238,407,1433,151,1618,129, 1797,106,1780,368,1495,467],27,64,.9,.14);
  hair([856,515, 1157,578,1598,727,1761,315, 1861,62,1588,144,1368,332],
       [891,522, 1155,705,1507,794,1867,388, 2064,134,1713,-44,1383,261],53,98,1,.16);
  hair([914,527, 1270,668,1536,459,1693,279, 1812,141,1970,-14,2176,98],
       [919,554, 1231,670,1603,607,1766,407, 1978,234,1959,290,2118,326],37,83,1.08,.12);
  hair([886,584, 1101,705,1264,665,1468,739, 1627,798,1793,784,1992,605],
       [914,629, 1109,723,1289,711,1505,793, 1704,866,1915,784,2092,609],11,55,.61,.08);
 }
 g.globalAlpha=1
}
function buildSky(){
 skyLayers=null;softerWingLayers.clear();windTracks.forEach(a=>a.length=0);
 if(typeof document.createElement!=='function'||!ctx.drawImage)return;
 const density=clamp(canvas.width/1830,.55,1.12);
 skyLayers=[0,1].map(d=>{
  const img=document.createElement('canvas');
  img.width=Math.ceil(1970*density);img.height=Math.ceil(1310*density);
  const a=img.getContext('2d');
  a.setTransform(density,0,0,density,149*density,200*density);
  linework(a,d);
  return img
 })
}
function showSky(g){
 for(let i=0;i<2;i++){
   if(!skyLayers){linework(g,i);continue}
   const r=i?1:-1;
   const a=reduce.matches?0:life;
   const x=(i?9:-15)*px+r*3*sin(.71*a),y=(i?6:-12)*py+r*2.9*sin(.9*a+.54);
   const roll=(i?.005:-.007)*sin(.85*a)+r*.006*px;
   g.save();g.translate(808+x,478+y);if(!softwareDisplay)g.rotate(roll);
   g.drawImage(skyLayers[i],-957,-678,1970,1310);
   if(!reduce.matches){
    g.fillStyle='#fff4db';g.strokeStyle='#e3dece';g.lineWidth=.9;
    for(let k=0;k<windTracks[i].length;k++){
     const line=windTracks[i][k],pos=(.105*a*(.64+.17*(k%5))+.327*k+i*.509)%1;
     const w=pos*(line.length-1),n=Math.floor(w),q=w-n;
     if(!line[n+1])continue;
     const x=mix(line[n][0],line[n+1][0],q),y=mix(line[n][1],line[n+1][1],q);
     const alpha=sin(PI*pos)**2;
     g.globalAlpha=.24*alpha;g.beginPath();g.moveTo(x,y);g.lineTo(...line[Math.max(0,n-1)]);g.stroke();
     g.globalAlpha=.68*alpha;g.beginPath();g.arc(x,y,1.17+.31*(k%3),0,tau);g.fill()
    }
   }
   g.restore()
 }
}

// Each miniature is a crop of the same print that fills the projector.
// Two registered prints share the same disc across the edit.
let bodyPrint,skyPrint;
function flightSky(g){
 // The pair of etched skies is composited once at takeoff. Keep the print moving underneath.
 if(!skyPrint){
  const image=document.createElement('canvas')
  image.width=canvas.width;image.height=canvas.height
  const a=image.getContext('2d',{alpha:false})
  a.fillStyle='#02050a';a.fillRect(0,0,image.width,image.height)
  a.setTransform(g.getTransform());showSky(a)
  skyPrint=image
 }
 g.save();g.resetTransform()
 g.drawImage(skyPrint,Math.round(4*sin(life*1.8)),Math.round(3*sin(life*2.2)))
 g.restore()
}
function draw(mini=false){
 const g=ctx; if(!g || cw<2)return;
 g.setTransform(canvas.width/cw,0,0,canvas.height/ch,0,0);
 if(!mini){g.fillStyle='#02050a';g.fillRect(0,0,cw,ch)}
 const narrow=mobile();
 pose=attitude(life);
 s=narrow?Math.min(cw/1525,ch/1950):Math.min(cw/1730,ch/1030);
 ox=cw*(narrow?.494:.547)-814*s;
 oy=ch*(narrow?.348:.482)-483*s;
 g.save();g.translate(ox,oy);g.scale(s,s);
 g.lineCap='round';g.lineJoin='round';
 if(!mini){
  if(softwareDisplay&&flying)flightSky(g)
  else{skyPrint=null;showSky(g)}
 }
 if(flying&&softwareDisplay&&shot>1.99){g.restore();return}
 if(flying){
   const windup=smooth(.65,1.47,shot),q=clamp((shot-1.425)/.58);
   const drive=q*q*(1.45-.45*q),k=1+.032*windup+.13*drive;
   const dx=64*windup-1.22*cw/s*drive;
   const dy=-22*smooth(.34,1,shot)+51*windup-ch/s*(.7*drive+.11*sin(PI*drive));
   g.translate(814+dx,483+dy);g.scale(k,k);g.rotate(-.076*windup+.36*smooth(0,.69,q));g.translate(-814,-483)
 }
 const yaw=.86*px*.103,pitch=.86*py*.082;
 const tipReach=followX*11;
 const tipLift=followY*18+followX*10+11*(followX-px);
 const C=cos(yaw),S=sin(yaw),D=cos(pitch),T=sin(pitch);
 function project(x,y,z,o,i){
   const a=x-635,b=y-443,c=z-66;
   o[i]=635+a*C+c*S;
   o[i+1]=443+b*D+(c*C-a*S)*T;
 }
 function pt(x,y,z){const p=[];project(x,y,z,p,0);return p}
 const hc=cos(pose.pitch),hs=sin(pose.pitch),yc=cos(pose.yaw),ys=sin(pose.yaw),tc=cos(pose.tail),ts=sin(pose.tail);
 // Rotate the skull as a unit, blending at the neck. The breast stays over the same point.
 function bodyMap(x,y,z,out,i){
   if(x<784){
     const w=1-smooth(645,784,x)*.92-.08*smooth(670,784,x);
     const a=x-702, b=y-487, c=z-27;
     const turn=a*yc+c*ys;
     x+=w*(turn*hc-b*hs-a+pose.glance*45);
     y+=w*(turn*hs+b*hc-b+1.1*sin(life*4.2)-22*pose.glance);
     z+=w*(c*yc-a*ys-c)
   }else if(x>852){
     const w=smooth(852,970,x),a=x-891,b=y-687;
     const fan=pose.spread*w*(b-.81*a-.12*z);
     x+=w*(a*tc-b*ts-a)-fan;
     y+=w*(a*ts+b*tc-b)+fan;
     z+=w*(.11*a*sin(3.72*life)+z*pose.spread)
   }
   project(x,y,z,out,i)
 }
 function bodyPoint(x,y,z){const p=[];bodyMap(x,y,z,p,0);return p}
 // Local axes run down the spar, across the vanes and through their thickness.
 function wingMap(t,front=1,velocity=stroke(t)){
   const q=clamp((t-lo)/(hi-lo)),dir=velocity,back=front<0;
   const az=back?-1.998-.476*q+.38*pose.trim:t+pose.trim;
   const ca=cos(az),sa=sin(az);
   const span=back?(.783+.056*sin(PI*q)):(.946-.04*dir*dir);
   const depth=sqrt(1-span*span);
   const length=back?1.015:1.057;
   const roll=-.82*dir+.065*cos(PI*q);
   const ro=cos(roll),ri=sin(roll);
   const reach=tipReach*(back?-.42:1);
   const lift=tipLift*(back?.52:1);
   // Leading edge reverses before the outer primaries; flex falls to zero at the tip.
   const bow=dir*52;
   return (u,v,z,o,i)=>{
     const f=u/602,d=f*f;
     const across=v*(.36+.64*ro)-z*ri;
     const thick=z*ro+v*ri*(.54+.46*f);
     const a=length*u*span-thick*depth+reach*d;
     const b=front*(across*(back?1-.29*q*q:1)+bow*f*(1-d)+lift*d*(.35+.65*f));
     const h=length*u*depth+thick*span;
     project((back?782:814)+a*ca-b*sa,(back?454:483)+a*sa+b*ca,front*(78+h),o,i)
   }
 }
 function onArc(t){
   const p=[];wingMap(t)(602,0,0,p,0);return p
 }
 pointAt=onArc;
 function curve(a,b,alpha){
   g.globalAlpha=alpha;g.lineWidth=Math.max(1.55,.85/s);g.strokeStyle=red;
   g.beginPath();for(let k=0;k<=54;k++){let p=onArc(mix(a,b,k/54));g.lineTo(...p)}g.stroke();g.globalAlpha=1
 }
 function circ(p,r,h,fill=true,alpha=1,w=1.5){
   g.beginPath();g.arc(p[0],p[1],r,0,2*PI);g.globalAlpha=alpha;
   if(fill){g.fillStyle=h;g.fill()}else{g.strokeStyle=h;g.lineWidth=w;g.stroke()}g.globalAlpha=1
 }
 function drawEye(){
   const center=bodyPoint(635,443,66);
   const ex=center[0],ey=center[1];
   circ(center,15,'#03060b');circ(center,15.5,ivory,false,.56,1);
   circ(center,12.3,'#12141b',false,1,2);
   circ([ex-6.2,ey-6],2.2,ivory,true,.91);circ([ex-3,ey-4.5],1.1,ivory);
   for(let k=0;k<16;k++){
    const a=.3+k*.35;
    circ([ex+cos(a)*18,ey+sin(a)*17],k%4?1:1.7,ivory,true,.62)
   }
 }
 // Integrate the sampled shutter instead of relying on a single aliased fast pose.
 const exposure=flying?smooth(3,22,rate+Math.max(0,frameSpan-.019)*155):0;
 function drawFaintTracks(context,side,amount){
   const phases=(softwareDisplay?renderPhases.filter((_,i)=>i%2===0):renderPhases).map(p=>p+.069*sin(2*p)+.046*cos(3*p)+.045*sin(6*p));
   const samples=phases.map(p=>wingMap(mix(lo,hi,.5-.5*cos(p)),side,sin(p)));
   const xy=[0,0];
   for(let band=0;band<2;band++){
    context.beginPath();context.lineWidth=band?1.05:.8;context.strokeStyle=band?ivory:mist;
    for(let j=band;j<filaments.length;j+=2){
     const [x,y,z]=filaments[j];
     for(let k=0;k<=samples.length;k++){
       samples[k%samples.length](x,y,z,xy,0);
       if(!k)context.moveTo(xy[0],xy[1]);else context.lineTo(xy[0],xy[1])
     }
    }
    context.globalAlpha=amount*(band?.164:.099)*(narrow?1.35:1);context.stroke()
   }
   context.globalAlpha=1;
   for(let i=0;i<samples.length;i++)contour.paint(context,samples[i],amount*1.91/samples.length)
 }
 // Only the long exposure is cached. Reproject it from the two current
 // stroke endpoints and shoulder, then draw the articulated feathers live.
 function trails(side,alpha){
   if(!skyLayers){drawFaintTracks(g,side,alpha);return}
   const anchor=[],p1=[],p2=[],first=wingMap(lo,side,0),last=wingMap(hi,side,0);
   first(0,0,0,anchor,0);first(602,0,0,p1,0);last(602,0,0,p2,0);
   const a=p1[0]-anchor[0],b=p1[1]-anchor[1],c=p2[0]-anchor[0],d=p2[1]-anchor[1];
   if(!softerWingLayers.has(side)){
    const tex=document.createElement('canvas'),scale=clamp(canvas.width/1680,.57,1.22);
    const left=side>0?694:110,top=side>0?-8:-176;
    tex.width=Math.ceil(876*scale);tex.height=Math.ceil(862*scale);
    const context=tex.getContext('2d');context.setTransform(scale,0,0,scale,-left*scale,-top*scale);
    drawFaintTracks(context,side,1);
    softerWingLayers.set(side,{tex,left,top,x:anchor[0],y:anchor[1],a,b,c,d,det:a*d-b*c})
   }
   const F=softerWingLayers.get(side);
   g.save();g.globalAlpha=alpha;
   g.translate(anchor[0],anchor[1]);
   g.transform((a*F.d-c*F.b)/F.det,(b*F.d-d*F.b)/F.det,(c*F.a-a*F.c)/F.det,(d*F.a-b*F.c)/F.det,0,0);
   g.drawImage(F.tex,F.left-F.x,F.top-F.y,876,862);
   g.restore()
 }
 function paintWing(side,live,opacity){
   if(exposure>.01){
    trails(side,exposure*opacity);
    const span=Math.min(1.04,.14+rate*.024);
    for(const bias of (softwareDisplay?[-.32]:light?[-.65,.57]:[-.96,-.49,.32,.82])){
     const p=phase+span*bias;
     contour.paint(g,wingMap(mix(lo,hi,.5-.5*cos(p)),side,sin(p)),opacity*exposure*(light?.32:.205))
    }
   }
   if((softwareDisplay&&flying&&(side<0||exposure>.08))||exposure>.95&&(side<0||light)){
     echo.paint(g,live,(side<0?.44:.56)*opacity)
   }else{
     near.paint(g,live,opacity*(1-.78*exposure))
   }
 }
 // Both wings share one stroke phase. The torso occludes the far shoulder.
 const farMap=wingMap(angle,-1),nearMap=wingMap(angle);
 otherTip=[];farMap(602,0,0,otherTip,0);
 paintWing(-1,farMap,narrow?.81:.69);
 g.fillStyle='#03060b';g.beginPath();
 for(const v of outline)g.lineTo(...bodyPoint(...v));
 g.closePath();g.fill();
 if(softwareDisplay&&flying){
  if(!bodyPrint){
   bodyPrint=document.createElement('canvas');bodyPrint.width=1050;bodyPrint.height=800
   const a=bodyPrint.getContext('2d');a.translate(-45,-260);a.lineCap=a.lineJoin='round';trunk.paint(a,bodyMap)
  }
  const [x,y]=bodyPoint(635,443,66)
  g.save();g.translate(x,y);g.rotate(pose.pitch*.5);g.drawImage(bodyPrint,45-635,260-443);g.restore()
 }else{bodyPrint=null;trunk.paint(g,bodyMap)}
 drawEye();
 root=pt(814,483,78);
 if(!mini&&!flying){
  for(const a of [lo,-.286,.006,hi]){
   const opacity=Math.min(1,Math.abs(angle-a)/.14);
   if(opacity>.04)echo.paint(g,wingMap(a),opacity*.235)
  }
 }
 paintWing(1,nearMap,.98);
 if(mini){g.restore();return}
 circ(root,6,ivory,true,.25);circ(root,3,ivory);
 tip=onArc(angle);
 if(flying){g.restore();return}
 curve(lo-.05,hi+.055,.34);curve(lo,hi,.88);
 for(const t of stops) {
   const p=onArc(t);circ(p,Math.max(4.7,2.9/s),graphite);circ(p,Math.max(4.7,2.9/s),ivory,false,.93,Math.max(1.35,.83/s))
 }
 const rr=Math.max(14,7.5/s);
 circ(tip,rr,graphite,true,.9);circ(tip,rr,ivory,false,.9,Math.max(1.8,.95/s));
 circ(tip,rr*.51,red);
 const tx=ox+tip[0]*s,ty=oy+tip[1]*s;
 handle.style.left=tx+'px';handle.style.top=ty+'px';
 area.style.left=(ox+root[0]*s+Math.max(12,65*s))+'px';
 area.style.top=(oy+onArc(lo)[1]*s-19)+'px';
 area.style.width=(s*558+19)+'px';area.style.height=((onArc(hi)[1]-onArc(lo)[1])*s+55)+'px';
 g.restore();cue(g,tx,ty)
}

