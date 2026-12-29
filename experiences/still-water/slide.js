const aura=g.createRadialGradient(548,276,20,548,276,590)
;['#fff9db','#e7e7d8','#819898','#495367','#0c101b'].forEach((c,i)=>aura.addColorStop(i/4,c))
rect(0,0,1000,800,aura)
for(let i=0;i<90;i++){
 const y=545+i*3,x=500+sin(i*14)*230
 rect(x-126-i,y,250+2*i,2,i%4?'#06112477':'#e3ffffb0')
}
g.save();g.translate(595,230);g.rotate(-.25)
g.shadowColor='#fff4bb';g.shadowBlur=38
for(const [dx,color] of [[-13,'#78fbfe'],[13,'#ffc1a8'],[0,'#fffde7']]){
 g.save();g.translate(dx,0);g.fillStyle=color
 g.fill(new Path2D('M-194 21 L-67 -16 Q-39 -59 -7 -29 Q26 -44 110 -179 Q126 -79 51 -37 L219 -102 Q168 3 74 11 L180 97 L50 45 Q-28 39 -51 6Z'))
 g.restore()
}
g.restore()
// Preserve the printed portrait. Only the close-set headphone rims extend past the hair.
circle(418,405,61,'#080b11')
g.save();g.translate(418,405);g.rotate(.055)
g.lineWidth=4;g.strokeStyle='#080b11'
g.beginPath();g.arc(0,0,61.5,Math.PI,Math.PI*2);g.stroke()
for(const side of [-1,1]){
 g.beginPath();g.ellipse(side*58,9,9,18,0,0,Math.PI*2);g.fillStyle='#080b11';g.fill()
}
g.restore()
g.fillStyle='#080b11';g.fill(new Path2D('M379 433 L453 433 L460 455 Q523 466 523 515 L540 649 L501 658 L498 800 L332 800 L338 649 L299 627 L317 506 Q323 472 372 457Z'))
