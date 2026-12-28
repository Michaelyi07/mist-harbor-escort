import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,tick,input,point} from './engine.mjs'
import L from './level.json' with {type:'json'}
const begin=()=>{
  const s=start(L);input(L,s,{kind:'start'});return s
}
const to=(s,n)=>{while(s.t<n&&s.status==='sailing')tick(L,s)}
const key=(s,key,down)=>input(L,s,{kind:'key',key,down})
const fire=(s,x,y)=>input(L,s,{kind:'fire',x,y})
function tow(){
  const s=begin()
  input(L,s,{kind:'toggle'});key(s,'ArrowRight',true)
  return s
}
function first(){
  const s=tow()
  to(s,92);fire(s,302,152)
  to(s,360);key(s,'ArrowRight',false)
  to(s,500);return s
}
test('T1 fresh vessel, start and CSS pointer transform',()=>{
  const s=start(L);tick(L,s)
  assert.deepEqual([s.t,s.hp,s.ammo,s.mode,s.boat.x,s.p.y],[0,2,9,'escort',120,354])
  assert.deepEqual(point({left:10,top:20,width:550,height:280},L,161,96),{x:302,y:152})
})
test('T2 tow, steering, toggle, cable break and refusal',()=>{
  const s=tow();to(s,20)
  assert.equal(s.p.x,204);assert.ok(Math.abs(s.boat.x-152)<1e-8)
  input(L,s,{kind:'toggle'});to(s,21);assert.equal(s.mode,'escort')
  input(L,s,{kind:'toggle'});key(s,'ArrowRight',false);key(s,'ArrowLeft',true);to(s,150)
  assert.equal(s.p.x,40);assert.ok(s.events.some(e=>e.type==='snap'))
  input(L,s,{kind:'toggle'});assert.equal(s.inputs.at(-1).result,'too far')
})
test('T3 first intercepted, second deals one, locked gate',()=>{
  const s=first()
  assert.deepEqual(s.events.filter(e=>e.type==='hit'||e.type==='damage').map(e=>[e.type,e.id,e.hp]),
    [['hit',60,2],['damage',240,1]])
  assert.deepEqual([s.hp,s.ammo,s.kills,s.boat.x,s.open,s.waiting,s.status],[1,8,1,880,false,true,'sailing'])
  assert.equal(s.events.filter(e=>e.type==='shot').length,1)
})
test('T4 cooldown, misses and ammunition floor',()=>{
  const s=begin()
  for(let i=0;i<10;i++){
    to(s,i*18);fire(s,40,390);fire(s,40,390)
  }
  assert.equal(s.ammo,0);assert.equal(s.kills,0);assert.equal(s.hp,1)
  assert.equal(JSON.parse(JSON.stringify(s.events[0])).lock,null)
  assert.equal(s.events.filter(e=>e.type==='shot').length,9)
  assert.equal(s.inputs[2].result,'cooldown');assert.equal(s.inputs.at(-1).result,'empty')
})
test('T5 t839 blocked, t840 open, dock and freeze',()=>{
  const s=first()
  for(const t of [550,655,742,810]){
    to(s,t); const b=s.shells[0];fire(s,b.x,b.y)
  }
  to(s,839);assert.deepEqual([s.open,s.boat.x,s.hp],[false,880,1])
  to(s,840);assert.equal(s.open,true);assert.ok(s.boat.x>880)
  to(s,901);assert.equal(s.status,'sailing')
  to(s,950);fire(s,20,50);tick(L,s)
  assert.deepEqual([s.status,s.t,s.hp,s.ammo,s.kills,s.boat.x],['docked',902,1,4,5,980])
})
test('T6 idle loss freezes; fresh sortie independent',()=>{
  const s=begin();to(s,382);assert.equal(s.hp,1)
  to(s,500);assert.deepEqual([s.status,s.t,s.hp],['sunk',383,0])
  const old=structuredClone(s);tick(L,s);fire(s,20,30);assert.deepEqual(s,old)
  const r=start(L);assert.deepEqual([r.t,r.hp,r.ammo,r.events,r.inputs,r.shells,r.shots],[0,2,9,[],[],[],[]])
})
test('T7 first missed tide, second tide under tow or stranded',()=>{
  for(const rescue of [false,true]){
    const s=begin()
    key(s,'ArrowRight',true)
    for(let t=0;t<1560&&s.status==='sailing';t++){
      if(t===368)key(s,'ArrowRight',false)
      if(t===1440&&rescue)input(L,s,{kind:'toggle'})
      if(t===1019)assert.equal(s.open,true)
      if(t===1020)assert.equal(s.open,false)
      if(t===1439)assert.equal(s.waiting,true)
      const b=s.shells[0]
      if(b&&b.id>=240&&!s.shots.length&&t-b.id>=15&&Math.hypot(b.x-s.p.x,b.y-s.p.y)<380)fire(s,b.x,b.y)
      tick(L,s)
    }
    assert.equal(s.status,rescue?'docked':'stranded')
  }
})
