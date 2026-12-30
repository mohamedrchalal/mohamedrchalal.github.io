const {createServer}=require('node:http')
const {readFile}=require('node:fs')
const {join}=require('node:path')
const port=Number(process.argv[2]||45824)
const pages=new Map([['/','index.html'],['/index.html','index.html'],['/preview.jpg','preview.jpg'],['/icon.png','icon.png'],['/404.html','404.html']])
for(const {id} of require('./manifest.json'))pages.set('/'+id+'/', 'experiences/'+id+'/dist/index.html')
createServer((req,res)=>{
 const file=pages.get(req.url)
 if(!file||!['GET','HEAD'].includes(req.method)||!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){
   res.writeHead(404).end();return
 }
 readFile(join(__dirname,file),(err,data)=>{
  if(err){res.writeHead(503).end();return}
  res.writeHead(200,{'Content-Type':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.png')?'image/png':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'})
  res.end(req.method==='HEAD'?undefined:data)
 })
}).listen(port,'127.0.0.1')
