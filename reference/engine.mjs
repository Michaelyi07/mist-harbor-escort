export const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
const clamp=(a,x,b)=>Math.max(a,Math.min(x,b))
export function route(L,x){
  const j=L.route.findIndex(([u],i)=>i&&u>=x)
  const [a,b]=L.route[j-1], [c,d]=L.route[j]
  return b+(d-b)*(x-a)/(c-a)
}
export function start(L){
  const [x,y]=L.route[0]
  return {scene:L.scene,t:0,p:{x:L.pilot[0],y:L.pilot[1]},boat:{x,y},
    ammo:L.ammo,hp:L.hull,mode:'escort',status:'ready',cool:0,open:false,
    waiting:false,shells:[],shots:[],kills:0,events:[],inputs:[],held:{}}
}
function log(s,type,data={}){
  s.events.push({t:s.t,type,...data,hp:s.hp,ammo:s.ammo})
}
export function input(L,s,a){
  if(a.kind==='start'&&s.status==='ready') s.status='sailing'
  if(s.status!=='sailing')return
  let result='ok'
  if(a.kind==='key')s.held[a.key]=a.down
  if(a.kind==='toggle'){
    if(s.mode==='tow')s.mode='escort'
    else if(gap(s.p,s.boat)<=L.cable)s.mode='tow'
    else result='too far'
    log(s,'mode',{mode:s.mode,result})
  }
  if(a.kind==='fire'){
    const d=gap(s.p,a)
    if(!s.ammo||s.cool||d<1)result=!s.ammo?'empty':s.cool?'cooldown':'zero vector'
    else{
      const target=s.shells.filter(b=>gap(b,a)<=32).sort((b,c)=>gap(b,a)-gap(c,a))[0]
      s.ammo--;s.cool=18
      const lock=target?.id??null
      s.shots.push({...s.p,vx:(a.x-s.p.x)/d,vy:(a.y-s.p.y)/d,lock,life:54})
      log(s,'shot',{lock,x:s.p.x,y:s.p.y})
    }
    if(result!=='ok')log(s,'reject',{result})
  }
  s.inputs.push({t:s.t,...a,result,ammo:s.ammo,hp:s.hp})
}
function home(b,q){
  const d=gap(b,q)||1
  b.vx=(q.x-b.x)/d;b.vy=(q.y-b.y)/d
}
function move(b,v){b.x+=v*b.vx;b.y+=v*b.vy}
export function tick(L,s){
  if(s.status!=='sailing')return
  const k=s.held,p=s.p,c=s.boat
  s.t++; if(s.cool)s.cool--
  const dx=+!!k.ArrowRight-!!k.ArrowLeft,dy=+!!k.ArrowDown-!!k.ArrowUp
  const v=L.speed/(Math.hypot(dx,dy)||1)
  p.x=clamp(40,p.x+dx*v,1060);p.y=clamp(146,p.y+dy*v,414)
  if(s.mode==='tow'&&gap(p,c)>L.cable){s.mode='escort';log(s,'snap')}
  const open=L.tides.some(([a,b])=>s.t>=a&&s.t<b)
  if(s.open!==open)log(s,open?'open':'close')
  s.open=open
  const end=L.route.at(-1)[0]
  c.x=Math.min(c.x+(s.mode==='tow'?L.tow:L.cruise),open?end:L.gate)
  c.y=route(L,c.x)
  if(!open&&c.x===L.gate&&!s.waiting)log(s,'hold')
  s.waiting=!open&&c.x===L.gate
  for(const [at,index] of L.waves){
    if(at!==s.t)continue
    const gun=L.batteries[index]
    if(c.x<gun.watch[0]||c.x>gun.watch[1])continue
    s.shells.push({x:gun.x,y:gun.y,id:at})
    log(s,'launch',{id:at,gun:gun.tag})
  }
  for(const b of s.shells){home(b,c);move(b,2.05)}
  // A physical contact always consumes both bodies. Interceptions resolve before hull impacts.
  for(const r of s.shots){
    const q=s.shells.find(b=>!b.gone&&b.id===r.lock)
    if(q)home(r,q)
    move(r,9);r.life--
    const hit=s.shells.find(b=>!b.gone&&gap(b,r)<=15)
    if(hit){hit.gone=true;r.life=0;s.kills++;log(s,'hit',{id:hit.id,x:hit.x,y:hit.y})}
  }
  s.shots=s.shots.filter(b=>b.life>0)
  for(const b of s.shells){
    if(!b.gone&&gap(b,c)<=22){
      b.gone=true;s.hp=Math.max(0,s.hp-1)
      log(s,'damage',{id:b.id,x:b.x,y:b.y})
    }
  }
  s.shells=s.shells.filter(b=>!b.gone)
  if(!s.hp)s.status='sunk'
  else if(open&&c.x>=end)s.status='docked'
  else if(s.t>=L.tides.at(-1)[1])s.status='stranded'
  if(s.status!=='sailing')log(s,s.status)
}
export function point(rect,L,x,y){
  return {x:(x-rect.left)*L.width/rect.width,y:(y-rect.top)*L.height/rect.height}
}
