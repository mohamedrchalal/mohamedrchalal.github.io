  // A record with a four-bar song in its grooves: drums outside, then chords, then melody.
  rect(0,0,1000,800,grad(0,250,850,800,'#ffa071','#ff8455','#d9572c'));
  const line=grad(230,40,777,800,'#8d86a8','#2b2838','#0b0a10','#5f5878','#111018');
  circle(494,393,366,'#0b0a10');
  for(let k=0;k<57;k++)circle(494,393,118+k*4.3,null,line,k%11?.7:1.8);
  const groove=(color,width,r,from,to)=>{g.beginPath();g.arc(494,393,r,(from/32-.25)*tau,(to/32-.25)*tau);g.lineWidth=width;g.strokeStyle=color;g.stroke()};
  for(let bar=0;bar<4;bar++){
   const at=bar*8;
   for(const [r,steps] of [[272,[0,bar%2?3:5]],[302,[2,6]],[332,[1,3,5,7]]])for(const s of steps)groove('#ff8455',24,r,at+s+.12,at+s+.82);
   groove('#b9a2fb',24,[216,234,222,240][bar],at+.12,at+7.88);
   for(const [s,len,r] of [[[0,1.8,190],[2.4,.9,172],[4,.9,160],[5,2.4,150]],[[0,1.8,172],[2.5,1,150],[4,2.8,162]]][bar%2])groove('#3cffd0',15,r,at+s+.12,at+s+len)
  }
  circle(494,393,112,'#ff8455');circle(494,393,17,'#0b0a10');
