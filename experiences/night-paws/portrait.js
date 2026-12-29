const inkCat='#201316',cream='#fff0d4',ginger='#da7133',darkCat='#642b21'
function traits(g){
 const path=(d,c,l,w=1)=>{const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(l){g.lineWidth=w;g.strokeStyle=l;g.stroke(p)}return p}
 const oval=(x,y,a,b,c,l,w=1)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,tau);if(c){g.fillStyle=c;g.fill()}if(l){g.lineWidth=w;g.strokeStyle=l;g.stroke()}}
 const fur=(d,c,n=550)=>{const p=path(d,c,'#f4c89b',1.15);g.save();g.clip(p)
 let seed=537,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++){let x=rand()*154-82,y=rand()*148-68;g.strokeStyle=i%3?'#ffe6ba88':'#5f261c70';g.lineWidth=.45+rand()*.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+x*.07,y+3,x+x*.17,y+4+rand()*8);g.stroke()}g.restore()}
 return {path,oval,fur}
}
const portrait=document.createElement('canvas'),guide=[]
function engrave(){
 portrait.width=560;portrait.height=440
 const g=portrait.getContext('2d'),{path,oval,fur}=traits(g)
 g.scale(4,4);g.translate(70,66)
 const coat=g.createLinearGradient(0,-38,0,30);coat.addColorStop(0,'#ffa54f');coat.addColorStop(.72,'#cc5c21');coat.addColorStop(1,'#913623')
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 fur('M12 -28 Q27 -52 46 -59 Q50 -40 42 -10Z',ginger)
 path('M21 -27 Q32 -46 43 -52 Q46 -34 39 -17Z','#80332e')
 path('M26 -27 L41 -47 Q43 -35 36 -20Z','#f99b95')
 for(let i=0;i<10;i++)path('M'+(27+i)+' -22 l'+(randEar(i))+' -'+(6+i%5),null,cream,.8)
 g.restore()}
 function randEar(i){return i%5-1}
 fur('M0 -36 C30 -36 43 -22 45 -2 L50 6 44 5 49 13 42 12 Q37 29 13 31 Q0 38 -13 31 Q-37 29 -42 12 L-49 13 -44 5 -50 6 -45 -2 Q-41 -36 0 -36Z',coat,2600)
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 path('M1 -35 L6 -20 12 -31 22 -30 Q12 -25 9 -13 L3 -19 0 -10 -1 -35 M27 -27 Q18 -18 15 -17 L34 -22 M43 -13 L31 -6 45 -7 M45 0 L31 4 46 7 M43 10 L30 10 40 16',darkCat)
 path('M2 -18 Q5 8 20 12 Q31 15 42 9 Q33 30 9 31 L-2 32 -1 2Z',cream)
 path('M8 -11 Q19 -20 31 -13',null,'#ffda99',2.5)
 g.restore()}
 oval(0,24,13,9,cream)
 for(let i of [-1,1]){
 oval(i*9,15,13,10,cream)
 for(let k=0;k<3;k++){
 path('M'+i*14+' '+(15+k*2)+' Q'+i*34+' '+(8+k*5)+' '+i*(61-k*3)+' '+(9+k*10),null,'#fff9e5',.85)
 oval(i*(10+k*2),15+k%2*3,.85,.85,'#8d614c')
 }}
 path('M-7 10 Q0 7 7 10 Q6 15 0 16 Q-6 15 -7 10','#f78b91','#653c35',1.25)
 path('M0 16 V20 Q-6 26 -10 20 M0 20 Q6 26 10 20',null,'#49231f',1.65)
}
function face(g,gaze,blink,up=0){
 const {oval,path}=traits(g)
 g.drawImage(portrait,-70,-66,140,110)
 for(let i of [-1,1]){
 g.save();g.translate(19*i,-1);g.rotate(-.08*i);g.scale(1,Math.max(.065,blink))
 oval(0,0,13.6,13.3,'#1f1212');oval(0,.5,11.5,11.5,'#6ac884')
 oval(0,2,10.5,9.6,'#bcf785')
 for(let j=0;j<35;j++){g.rotate(tau/35);path('M0 8 L0 11',null,'#166949',.6)}
 oval(gaze*2,-.7-2*up,8.2,10.5,'#06141a');oval(-3+gaze,-5-up*2,3,3,'white');oval(4,3-up*2,1.35,1.35,'#fff8d0')
 g.restore()}
}
