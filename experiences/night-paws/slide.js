/*include:portrait.js*/
engrave()
  rect(0,0,1000,800,grad(0,0,950,760,'#283844','#08151d','#263b3d'));
  circle(500,400,362,'#0c1820','#ebc888',6)
  for(let i=0;i<20;i++)circle(500,400,260+i*5,null,'#ffd49c70',1.8)
  g.save();g.translate(500,480);g.scale(6.9,6.9);g.lineCap='round'
  const pen=traits(g)
  pen.path('M-35 24 Q0 55 35 24 L46 55 H-46Z',ginger)
  pen.path('M-32 26 Q0 49 32 26',null,'#ef8496',9);pen.oval(0,40,7,7,'#f8ca62')
  face(g,-.5,1);g.restore()
