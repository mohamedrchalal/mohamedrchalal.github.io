  rect(0,0,1000,800,grad(0,250,850,800,'#ff8c52','#ff441c','#c62416'));
  const line=grad(230,40,777,800,'#ebe4d4','#784c57','#050309','#cd8868','#101011');
  circle(494,393,354,'#0b090e');
  for(let k=0;k<119;k++)circle(494,393,112+k*2.015,null,line,k%11?.82:2.2);
  circle(494,393,110,'#ff5829');circle(494,393,17,'#0b090e');
  for(let l=0;l<24;l++){
   g.beginPath();for(let i=0;i<=650;i++){
    const t=i/650,y=406+sin(43*t+.067*l)*Math.exp(-((t-.46)**2)/.065)*(112+115*sin(13*t+.056*l))+(l-12)*.9;
    g.lineTo(t*1000,y)
   }g.strokeStyle='#fff3d7';g.lineWidth=1.6;g.stroke()
  }