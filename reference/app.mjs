import {chart} from './chart.mjs'
import {start,tick,input,point,gap} from './engine.mjs'
const L=await (await fetch('./level.json')).json()
const $=q=>document.querySelector(q)
const canvas=$('canvas'),draw=chart(canvas,L)
const aim={x:420,y:260,on:false}
let s,prev,paused,last,acc,phase=0
const snapshot=()=>structuredClone({p:s.p,boat:s.boat,shells:s.shells})
function reset(){
  s=start(L);prev=snapshot();paused=false;acc=0;last=performance.now()
  Object.assign(aim,{x:420,y:260,on:false})
  render(1)
}
function action(a){input(L,s,a)}
function advance(){
  prev=snapshot();tick(L,s)
  const dx=s.p.x-prev.p.x,dy=s.p.y-prev.p.y
  if(dx||dy)s.heading=Math.atan2(dy,dx)
}
function primary(){
  if(s.status==='ready')action({kind:'start'})
  else if(s.status==='sailing')paused=!paused
  else return reset()
  last=performance.now();acc=0;render(1)
}
function release(){
  for(const key in s.held)if(s.held[key])action({kind:'key',key,down:false})
}
addEventListener('blur',()=>{release();if(s.status==='sailing')paused=true})
addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space','Enter','KeyR','KeyE','Period'].includes(e.code))return
  e.preventDefault();if(e.repeat)return
  if(e.code==='KeyR')return reset()
  if(e.code==='Space'||e.code==='Enter')return primary()
  if(e.code==='KeyE')action({kind:'toggle'})
  if(e.code.startsWith('Arrow'))action({kind:'key',key:e.code,down:true})
  if(e.code==='Period'&&paused)for(let i=0;i<(e.shiftKey?10:1);i++)advance()
  render(1)
})
addEventListener('keyup',e=>{
  if(e.code.startsWith('Arrow')&&s.held[e.code])action({kind:'key',key:e.code,down:false})
})
function aimAt(e){Object.assign(aim,point(canvas.getBoundingClientRect(),L,e.clientX,e.clientY),{on:true})}
canvas.onpointermove=aimAt
canvas.onpointerleave=()=>aim.on=false
canvas.onpointerdown=e=>{
  if(e.button!==0)return
  aimAt(e);action({kind:'fire',x:aim.x,y:aim.y});render(1)
}
$('#go').onclick=primary
$('#reset').onclick=$('#again').onclick=reset
function record(){return {...structuredClone(s),paused}}
window.voyage=record
$('#save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(record(),null,2)],{type:'application/json'}))
  a.download=L.scene+'-'+Date.now()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
function render(alpha){
  const ready=s.status==='ready',live=s.status==='sailing',end=!ready&&!live
  if(paused||!live)alpha=1
  const mix=(a,b)=>a?{...b,x:a.x+(b.x-a.x)*alpha,y:a.y+(b.y-a.y)*alpha}:b
  draw({...s,p:mix(prev.p,s.p),boat:mix(prev.boat,s.boat),shells:s.shells.map(b=>mix(prev.shells.find(a=>a.id===b.id),b))},aim,phase)
  set('#hp','◆ '.repeat(s.hp)+'◇ '.repeat(2-s.hp)+' '+s.hp+'/2')
  set('#ammo',String(s.ammo).padStart(2,'0')+' / 09')
  set('#mode',s.mode==='tow'?'牵引':'护航')
  const next=L.tides.flat().find(t=>t>s.t)
  set('#tide',(s.open?'开 ':'闭 ')+(next?(Math.ceil((next-s.t)/6)/10).toFixed(1)+' s':'—'))
  set('#kills',String(s.kills).padStart(2,'0'))
  set('#clock','STEP '+String(s.t).padStart(4,'0'))
  set('#go',ready?'开始护航　↵':end?'重开　R':paused?'继续　空格':'暂停　空格')
  const recent=s.events.filter(e=>s.t-e.t<46).at(-1)
  const note=({empty:'拦截弹已用尽',cooldown:'炮管冷却中','too far':'靠近运输艇再按 E','zero vector':'请瞄准艇外'})[recent?.result]
  set('#notice',ready?'护送运输艇穿过潮闸，驶入东港':end?'本次航行结束':paused?'战术暂停 · 可瞄准和发令':note||(
    recent?.type==='snap'?'超出 245 距离，牵引已断开':s.shells.length?'来弹 × '+s.shells.length+'　点击红色弹心拦截':s.waiting?'闭潮候航 · 守住运输艇':s.open?'潮闸已开 · 护送入港':'驶向东港 →'))
  set('#hint',paused&&!end?'句号键前进 1 步，Shift + 句号前进 10 步。空格恢复实时航行。':end?'可导出本局航迹。按 R 清空本局并返回起点。':
    ready?'按 E 牵引提速，按住 → 跟船。瞄准红弹点击发射，漏掉两弹即沉没。':
    '艇距 '+Math.round(gap(s.p,s.boat))+' / 245　·　'+(s.mode==='tow'?'保持近距，断缆会减速':'靠近后按 E 加速')+'　·　'+(s.cool?'冷却 '+s.cool+' 步':'火控就绪'))
  $('#end').hidden=!end
  if(end){
    set('#code',s.status==='docked'?'MISSION COMPLETE':'MISSION FAILED')
    set('h2',({docked:'安全入港',sunk:'运输艇沉没',stranded:'错过末潮'})[s.status])
    set('#summary','拦截 '+s.kills+' 枚　·　剩余 '+s.ammo+' 发　·　'+(s.t/60).toFixed(2)+' 秒')
  }
}
function frame(now){
  const elapsed=Math.min(250,Math.max(0,now-last));last=now
  if(!paused&&s.status==='sailing'){
    acc+=elapsed*L.hz/1000
    while(acc>=1){advance();acc--}
  }
  if(!paused)phase+=elapsed*.06
  render(acc);requestAnimationFrame(frame)
}
reset();requestAnimationFrame(frame)
