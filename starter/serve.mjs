import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types={html:'text/html',css:'text/css',mjs:'text/javascript',json:'application/json'}
const files=['index.html','app.mjs','engine.mjs','chart.mjs','style.css','level.json']
const server=createServer(async(req,res)=>{
  const name=req.url.split('?')[0].slice(1)||'index.html'
  try{
    if(!files.includes(name))throw Error()
    const data=await readFile(new URL(name,import.meta.url))
    res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(data)
  }catch{res.writeHead(404);res.end()}
})
server.listen(Number(process.argv[2]??4173),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
