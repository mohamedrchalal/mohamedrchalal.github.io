function printScene(g,night){
 let seed=night?805:201;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function shape(c,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill()}
 const sky=g.createLinearGradient(0,100,0,520);
 sky.addColorStop(0,night?'#101c32':'#913528');sky.addColorStop(1,night?'#7598a2':'#ff9460');
 box(0,0,1000,800,sky);
 for(let i=0;i<205;i++){
  const y=rand()*460;
  box(rand()*1000,y,night?2:20+rand()*200,1+rand()*2,night?'#f8e6bf98':'#f6b56125')
 }
 g.fillStyle='#ffe6ac';g.beginPath();g.arc(575,355,99,0,tau);g.fill();
 if(night){
  for(let i=0;i<10;i++){
   const x=i*115-30,y=265+rand()*120+(i===5?154:0);
   shape('#364955',x-222,580,x-65,y+75,x,y,x+165,580);
   shape('#a5bec1',x-112,y+138,x-65,y+75,x,y,x-7,y+50,x+28,y+94,x-14,y+62,x-45,y+103,x-41,y+77)
  }
  shape('#172b38',0,300,338,445,550,520,1000,366,1000,800,0,800);
  for(let x=0;x<1010;x+=6){
   const y=525-0.25*Math.abs(625-x)+rand()*95;
   box(x,y,7,800-y,'#091722');
   for(let i=1;i<7;i++)shape('#091722',x,y-10*i-12,x-i*2,y+38-10*i,x+i*2,y+36-10*i)
  }
 }else{
  shape('#773732',0,389,154,420,207,404,397,468,1000,468,1000,520,0,520);
  box(0,465,1000,340,'#23252a');
  for(let i=0;i<940;i++){
   const y=465+rand()*335,x=rand()*1000;
   box(x,y,rand()*80,1+rand()*4,Math.abs(x-550)<rand()*125?'#ffc577':i%3?'#ce593d':'#88382b')
  }
  shape('#161d25',278,487,488,483,460,507,304,507);
  shape('#171c24',383,284,383,477,285,477);
  shape('#ffdb9f',391,315,391,477,459,477);
  for(let i=0;i<18;i++)box(310+rand()*85,510+rand()*62,rand()*90,4,'#141921')
 }
}
