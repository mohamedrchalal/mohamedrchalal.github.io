function makePlate(id){
 const c=document.createElement('canvas');c.width=1200;c.height=960;
 const g=c.getContext('2d');g.scale(1.2,1.2);
 function grad(x,y,u,v,...st){const p=g.createLinearGradient(x,y,u,v);st.forEach((k,i)=>p.addColorStop(i/(st.length-1),k));return p}
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function circle(x,y,r,fill,stroke,l=1){g.beginPath();g.arc(x,y,r,0,tau);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=l;g.strokeStyle=stroke;g.stroke()}}
 function path(color,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=color;g.fill()}
 switch(projects[id].id){
/*slides*/
 }
 // Fine grain held in the print, fixed as the wheel turns.
 let rs=287+id;
 function random(){rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296}
 for(let n=0;n<55000;n++){g.fillStyle=n%2?'#ffeddc23':'#11080025';g.fillRect(random()*1000,random()*800,random()*1.9+.3,random()*1.35+.4)}
 return c
}
