const fs=require('node:fs'),{execFileSync}=require('node:child_process')
// The public address, used for the link preview and search results. End it with a slash.
const site='https://mohamedrchalal.com/'
process.chdir(__dirname)
const read=file=>fs.readFileSync(file,'utf8').replace(/^\ufeff/,'')
const projects=JSON.parse(read('manifest.json'))
const slides=projects.map(({id})=>{
 const folder='experiences/'+id+'/'
 const paint=read(folder+'slide.js').replace(/\/\*include:([\w.-]+)\*\//g,(_,file)=>read(folder+file))
 return 'case '+JSON.stringify(id)+': {\n'+paint+'\nbreak\n}'
}).join('\n')
const pages=projects.map(({id,nav},index)=>{
 const cwd='experiences/'+id
 execFileSync(process.execPath,['build.cjs'],{cwd})
 const serial=n=>String(n).padStart(2,'0')
 const html=read(cwd+'/dist/index.html').replace('<div class="index">',tag=>tag+serial(index+1)+' / '+serial(projects.length)+'   ·   ')
 const styles=nav==='gallery'?'#who{display:none}#stage{height:100dvh!important}#profile{left:calc(2% + clamp(120px,10vw,202px))} @media(max-width:700px){#profile{left:calc(2% + 99px)}} @media(max-width:355px){#profile{left:calc(2% + 94px)}}':''

 const bridge="<script>addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement&&!e.target.matches('#msg,textarea'))parent.postMessage('stillpoint:back','*')})</script>"
 return html.replace('</head>','<style>'+styles+'</style></head>').replace('</body>',bridge+'</body>')
})
const src=name=>read('shell/'+name+'.js')
const bundle=[src('init'),'const projects='+JSON.stringify(projects)+',count=projects.length;',src('engraving'),src('plates').replace('/*slides*/',()=>slides),src('sound'),src('reel'),src('navigation'),src('start')].join('\n')
// The reel comes first and draws at once. The project pages, nearly all of the file, follow it.
const deliveries=pages.map((html,n)=>'<script>deliver('+n+','+JSON.stringify(html).replaceAll('<','\\u003c')+')</script>').join('\n')
// GitHub Pages serves this file from the top of the repository.
fs.writeFileSync('index.html',read('shell/index.html').replaceAll('/*site*/',site).replace('/*navigation*/',()=>read('shell/navigation.css')).replace('/*bundle*/',()=>bundle).replace('/*pages*/',()=>deliveries))
