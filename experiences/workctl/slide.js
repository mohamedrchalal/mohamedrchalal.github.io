  rect(0,0,1000,800,grad(0,0,890,810,'#f4e9cf','#dbad73','#fff1cb'));
  circle(490,369,310,grad(600,80,360,710,'#ff551a','#ff3212','#7a1909'));
  g.save();g.translate(507,222);
  for(let i=5;i>=0;i--){
   const u=(i-2.5)*.17,w=305,h=123,dy=i*80,rot=.17*sin(u*3.7),dx=34*cos(i*1.18);
   g.save();g.translate(dx,dy);g.transform(1,0,0,.43,0,0);g.rotate(rot);
   const d=25;
   path('#451814',-w,0,0,w,w,0,w,d,0,w+d,-w,d);
   path('#100e10',-w,0,0,w,0,w+d,-w,d);
   path(grad(-290,-130,305,156,'#171015','#331b17','#0b1012'),-w,0,0,-w,w,0,0,w);
   const a=(i%4)*45;
   path(grad(-235,0,179,0,i%2?'#fda46a':'#ff521d',i%2?'#ff5727':'#671d13'),-w,0,0,-w,w,0,0,w);
   if(i===0){
    path('#11151a',-w,0,0,-w,w,0,0,w);
    for(let k=0;k<14;k++)circle(0,0,16+k*12.8,null,'#e6d3af',1.7);
    circle(0,0,48,'#ff4419')
   }else{
    path('#161216',-w,0,0,-w,w,0,0,w*.6);
    path('#f3cf91',0,w*.6,w,0,0,w)
   }
   g.restore()
  }
  g.restore()
