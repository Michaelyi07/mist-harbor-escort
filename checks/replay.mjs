import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,input,tick} from '../reference/engine.mjs'
import L from '../reference/level.json' with {type:'json'}
for(const name of process.argv.slice(2)){
  const log=JSON.parse(readFileSync(name,'utf8'))
  const s=start(L)
  assert.equal(log.scene,L.scene)
  assert.ok(Number.isInteger(log.t)&&log.t>=0&&log.t<=L.tides.at(-1)[1])
  let i=0
  for(let t=0;t<=log.t;t++){
    assert.equal(s.t,t)
    while(log.inputs[i]?.t===t){
      const {kind,x,y,key,down}=log.inputs[i++]
      const a={kind}
      if(kind==='fire')Object.assign(a,{x,y})
      if(kind==='key')Object.assign(a,{key,down})
      input(L,s,a)
    }
    if(t<log.t)tick(L,s)
  }
  // Round trip drops optional undefined properties as in a browser download.
  const actual=JSON.parse(JSON.stringify(s))
  const {heading,paused,...rules}=log
  assert.deepEqual(actual,rules)
  console.log(name,actual.status,actual.t,'inputs',i,'events',s.events.length,'OK')
}
