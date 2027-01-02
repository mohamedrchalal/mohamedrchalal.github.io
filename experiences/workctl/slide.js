  // Three agents, three strands, one piece of work: they start apart and braid on the way up.
  rect(0,0,1000,800,grad(0,0,620,800,'#3f63ad','#27428a','#152453'));
  const dark='#0c1430',crew=[['#7cc4ff','#4d93dc',205],['#c7a8ff','#9470dd',500],['#ff9a76','#de6c4c',795]];
  const angle=(k,u)=>Math.max(0,u-.2)*tau*.86+(k-1)*tau/3;
  const spot=(k,i)=>{
   const u=i/200,wide=132*(1-smooth(.68,1.04,u));
   return [mix(crew[k][2],500+sin(angle(k,u))*wide,smooth(0,.36,u)),640-u*500]
  };
  const pass=(k,from,to)=>{
   const along=(a,b)=>{g.beginPath();for(let i=Math.max(0,a);i<=Math.min(200,b);i++)g.lineTo(...spot(k,i))};
   g.lineCap='butt';along(from,to);g.lineWidth=86;g.strokeStyle=dark;g.stroke();
   along(from-2,to+2);g.lineWidth=58;g.strokeStyle=crew[k][0];g.stroke();
   along(from-2,to+2);g.lineWidth=12;g.strokeStyle=crew[k][1];g.stroke()
  };
  for(let k=0;k<3;k++)pass(k,0,200);
  for(let k=0;k<3;k++)for(let i=40,from=-1;i<=200;i++){
   const over=sin(angle(k,i/200)*2)>0;
   if(over&&from<0)from=i;
   if(from>=0&&(!over||i===200)){pass(k,from,i);from=-1}
  }
  g.save();g.translate(500,150);g.rotate(PI/4);g.beginPath();g.roundRect(-74,-74,148,148,24);g.fillStyle='#73e8b9';g.fill();g.lineWidth=14;g.strokeStyle=dark;g.stroke();g.restore();
  crew.forEach(([color,,x],k)=>{
   circle(x,636,126,dark);circle(x,636,112,color);
   g.fillStyle=dark;
   for(const s of [-1,1]){
    g.beginPath();
    if(k===0){g.moveTo(x+s*66,636);g.lineTo(x+s*60,560);g.lineTo(x+s*10,600)}
    else if(k===1)g.ellipse(x+s*29,578,18,43,s*.14,0,tau);
    else g.arc(x+s*50,590,26,0,tau);
    g.fill()
   }
   g.beginPath();g.roundRect(x-69,598,138,112,56);g.fill();
   for(const s of [-1,1])circle(x+s*28,650,15,'#fdf6e6')
  });
