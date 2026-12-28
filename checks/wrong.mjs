import {start,tick,input} from '../reference/engine.mjs'
import L from '../reference/level.json' with {type:'json'}
import assert from 'node:assert/strict'
const s=start(L)
for(const a of [{kind:'start'},{kind:'toggle'},{kind:'key',key:'ArrowRight',down:true}])input(L,s,a)
for(let t=0;t<500;t++){
  if(t===92)input(L,s,{kind:'fire',x:302,y:152})
  if(t===360)input(L,s,{kind:'key',key:'ArrowRight',down:false})
  tick(L,s)
}
assert.deepEqual([s.t,s.kills,s.ammo,s.waiting],[500,1,8,true])
console.log('step',s.t,'actual hull',s.hp,'deliberately wrong assertion: 2')
assert.equal(s.hp,2)
