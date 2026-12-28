import {chart} from './chart.mjs'
const L=await (await fetch('./level.json')).json()
const $=id=>document.querySelector(id),el=$('canvas'),draw=chart(el,L)
let s,held,aim,t=0
function reset(){
  s={status:'ready',p:{x:L.pilot[0],y:L.pilot[1]},boat:{x:L.route[0][0],y:L.route[0][1]},
     shells:[],shots:[],events:[],hp:L.hull,mode:'escort',t:0,open:false}
  held=new Set();aim={x:460,y:220,on:false}
}
reset()
$('#mission').textContent='起始工程 · 航图台'
$('#notice').textContent='输入预览 · 在此实现护送规则'
$('#hint').textContent='按方向键试航，点击查看坐标。查看 engine.mjs 中的任务接口。'
$('#go').textContent='查看警戒区'
$('#save').textContent='加载参数'
$('#reset').onclick=reset
$('#go').onclick=()=>$('#hint').textContent=L.batteries.map(b=>b.tag+' 监视 x = '+b.watch.join('–')).join('　')
$('#save').onclick=()=>$('#hint').textContent=L.scene+'　潮汐窗 '+JSON.stringify(L.tides)+'　路线 '+JSON.stringify(L.route)
addEventListener('keydown',e=>{
  if(e.code.startsWith('Arrow')){e.preventDefault();held.add(e.code)}
  if(e.code==='KeyR')reset()
  if(e.code==='KeyE')$('#notice').textContent='已收到 E · 待实现模式切换'
})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>held.clear())
el.onpointermove=e=>{
  const r=el.getBoundingClientRect()
  aim={x:(e.clientX-r.left)*L.width/r.width,y:(e.clientY-r.top)*L.height/r.height,on:true}
}
el.onpointerdown=e=>{el.onpointermove(e);$('#notice').textContent='点击 '+Math.round(aim.x)+' / '+Math.round(aim.y)}
function frame(){
  s.p.x=Math.max(40,Math.min(1060,s.p.x+2*(held.has('ArrowRight')-held.has('ArrowLeft'))))
  s.p.y=Math.max(146,Math.min(414,s.p.y+2*(held.has('ArrowDown')-held.has('ArrowUp'))))
  draw(s,aim,t++)
  $('#clock').textContent='XY '+s.p.x+' / '+s.p.y
  requestAnimationFrame(frame)
}
$('#ammo').textContent=L.ammo
$('#mode').textContent='试航'
$('#tide').textContent='数据已载入'
$('#kills').textContent='—'
document.querySelector('footer').innerHTML='<span>起始工程　/　方向键试航 · E 事件 · 鼠标坐标 · R 复位</span><span id="clock"></span>'
requestAnimationFrame(frame)
