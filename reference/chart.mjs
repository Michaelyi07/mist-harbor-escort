// The static soundings and shore are painted once per load.
export function chart(canvas,L){
  const ctx=canvas.getContext('2d'),base=document.createElement('canvas')
  base.width=L.width;base.height=L.height
  let c=base.getContext('2d'),seed=71
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const mint='#79ffe0',gold='#ffbf65',coral='#ff725b',ink='#092531',white='#e8fcf4'
  const turn=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(pts,color,w=0){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
  }
  function dot(x,y,r,color,w=0){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  function text(str,x,y,color=white,size=14){
    c.font='bold '+size+'px "Microsoft YaHei",monospace'
    c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y)
  }
  function tag(str,x,y,color=white){
    const w=Array.from(str).reduce((m,k)=>m+(k.charCodeAt(0)>127?15:9),18)
    c.fillStyle=ink+'e8';c.beginPath();c.roundRect(x-w/2,y-16,w,24,5);c.fill()
    text(str,x,y+1,color)
  }
  const sea=c.createLinearGradient(0,0,0,560)
  sea.addColorStop(0,'#154956');sea.addColorStop(.46,'#1c6270');sea.addColorStop(1,'#0a394c')
  box(0,0,1100,560,sea)
  for(let i=0;i<22;i++){
    const x=rnd()*1100,y=rnd()*560,g=c.createRadialGradient(x,y,0,x,y,190)
    g.addColorStop(0,i%2?'#52bdab36':'#04253b6a');g.addColorStop(1,'transparent');box(x-190,y-190,380,380,g)
  }
  for(let x=0;x<1100;x+=55)box(x,0,1,560,'#c0f6f211')
  for(let y=5;y<560;y+=55)box(0,y,1100,1,'#c0f6f211')
  for(let i=0;i<1450;i++){
    const x=rnd()*1100,y=rnd()*560
    path([[x,y],[x+rnd()*14,y-1],[x+18,y]],i%3?'#a6eed621':'#082c412e',rnd()*1.7)
  }
  function island(x,y,rx,ry){
    const edges=Array.from({length:32},(_,i)=>[i*Math.PI/16,.83+rnd()*.24])
    const coast=(s,h)=>edges.map(([a,r])=>[x+Math.cos(a)*rx*r*s,y+h+Math.sin(a)*ry*r*s])
    for(const [s,h,col,w] of [[1.42,0,'#89ede444',1],[1.25,0,'#67cfbc33',0],[1.12,0,'#70deca55',0],[1.05,2,'#afeadabb',2],[1,6,'#102d37',0],[1,0,'#537272',0],[.96,-4,'#aab197',0],[.89,-6,'#597567',0],[.76,-8,'#3f645c',0]])path(coast(s,h),col,w)
    for(let i=0;i<rx*ry/145;i++){
      const a=rnd()*Math.PI*2,d=.18+rnd()*.65,u=x+Math.cos(a)*rx*d,v=y+Math.sin(a)*ry*d,r=2+rnd()*7
      dot(u+2,v+3,r+1,'#183e42');dot(u,v,r,'#366055');dot(u-1,v-2,r*.76,rnd()>.5?'#628365':'#81916d')
    }
  }
  for(const p of [[42,-25,144,115],[256,-6,154,81],[322,72,75,60],[467,-52,112,97],[779,0,158,66],[834,61,89,72],[98,571,213,92],[230,514,90,57],[590,533,182,106],[818,602,111,112],[1062,554,138,114],[760,466,24,17],[136,100,24,16],[440,68,22,14],[366,509,38,19]])island(...p)
  function pier(x,y,w,h){
    box(x+4,y+6,w,h,'#08293799');box(x,y,w,h,'#233d46');box(x+2,y+2,w-4,h-4,'#878878')
    for(let i=6;i<w;i+=7)box(x+i,y+2,2,h-4,'#48585b99')
    for(let i=6;i<w;i+=26){dot(x+i,y+2,3,ink);dot(x+i,y+h-2,3,ink)}
  }
  pier(1002,76,98,368);pier(925,199,96,23);pier(925,338,96,23)
  for(let i=0;i<6;i++){
    box(1020,115+i*50,80,40,'#314953')
    box(1016,109+i*50,80,40,i%2?'#a87355':'#4f747b')
    box(1016,109+i*50,80,17,i%2?'#d39a69':'#7b9693')
    box(1016,126+i*50,80,2,'#e7dbb5')
    for(let j=0;j<11;j++)box(1019+j*7,109+i*50,2,40,'#172f3844')
  }
  for(const g of L.batteries){
    turn(g.x,g.y,0,()=>{
      dot(0,0,39,'#fe796522');dot(0,0,38,coral,1);dot(0,3,27,ink);dot(0,0,25,'#a1947d')
      for(let j=0;j<8;j++)turn(0,0,j*Math.PI/4,()=>box(-6,-25,12,6,'#344d53'))
      dot(0,0,17,'#223b44');dot(0,0,12,coral)
    })
    tag('岸炮 '+g.tag,g.x+(g.tag==='B'?74:-74),g.y+4,'#ffae8f')
  }
  c.setLineDash([7,8]);path(L.route,'#ceffed9c',2);c.setLineDash([])
  for(let i=1;i<L.route.length-1;i++){
    const [x,y]=L.route[i];dot(x,y,7,white,1);dot(x,y,2,white)
    if(i<3)text('0'+i,x,y-15,'#91cccb',12)
  }
  for(let i=0;i<4;i++){
    const [x,y]=L.route[i],[a,b]=L.route[i+1]
    turn((x+a)/2,(y+b)/2,Math.atan2(b-y,a-x),()=>path([[-6,-5],[2,0],[-6,5]],'#c8f3d9',2))
  }
  tag('雾港',963,183,gold)
  turn(64,158,0,()=>{
    dot(0,0,25,'#c0eee899',1)
    for(let i=0;i<16;i++)turn(0,0,i*Math.PI/8,()=>box(-.6,-25,1.2,i%4?3:6,'#b5d9d3'))
    text('N',0,-30,white,12);path([[0,-19],[6,9],[0,4],[-6,9]],white)
  })
  // Staggered luminous fog banks along the breakwaters
  for(let i=0;i<32;i++){
    const x=rnd()*1100,y=i%2?rnd()*100:460+rnd()*100
    turn(x,y,-.1,()=>{
      c.scale(1,.26)
      const g=c.createRadialGradient(0,0,0,0,0,140)
      g.addColorStop(0,'#d3e9da37');g.addColorStop(1,'#d3e9da00')
      box(-140,-140,280,280,g)
    })
  }
  c=ctx
  function ship(b,cargo,angle,t,aim){
    turn(b.x,b.y,angle,()=>{
      const color=cargo?gold:mint
      for(let j=0;j<9;j++){
        const f=((t+j*6)%54)/54
        for(const side of [-1,1])dot(-20-54*f,side*(8+12*f+Math.sin(j)*2),2*(1-f)+1,'#b8fff799')
      }
      if(cargo){
        path([[-34,-13],[19,-13],[36,0],[19,13],[-34,13]],ink,6)
        path([[-34,-13],[19,-13],[36,0],[19,13],[-34,13]],'#f9ebce')
        box(-32,-10,51,20,'#665c4c')
        for(let i=0;i<3;i++)for(let j=0;j<2;j++){
          box(-12+i*10,j*10-9,9,8,i===j?'#db633f':gold)
          box(-12+i*10,j*10-9,9,2,'#fff5c4aa')
        }
        box(-31,-11,16,22,white);box(-24,-8,6,16,ink);box(-28,-4,6,8,'#849d9f');dot(24,0,3,ink)
      }else{
        const hull=[[-22,-10],[7,-10],[29,0],[7,10],[-22,10],[-17,0],[-22,-10]]
        path(hull,ink,6);path(hull,color);path([[-16,-6],[5,-6],[16,0],[5,6],[-16,6]],'#366776')
        box(-18,-6,5,12,white);box(-9,-5,5,10,ink);dot(4,0,6,ink);dot(4,0,4,white)
      }
    })
    if(!cargo)turn(b.x,b.y,Math.atan2(aim.y-b.y,aim.x-b.x),()=>{box(0,-3,32,6,ink);box(0,-1.5,31,3,white)})
  }
  return function paint(s,aim,phase){
    c.drawImage(base,0,0)
    const col=s.open?mint:gold
    for(const g of L.batteries){
      const diff=L.waves.find(([at,i])=>at>=s.t&&L.batteries[i]===g)?.[0]-s.t
      if(diff<55){
        dot(g.x,g.y,32+(phase%40)*.46,coral,2)
        c.setLineDash([4,7]);path([[g.x,g.y],[s.boat.x,s.boat.y]],'#ff95799a',1.5);c.setLineDash([])
      }
      turn(g.x,g.y,Math.atan2(s.boat.y-g.y,s.boat.x-g.x),()=>{box(0,-5,31,10,ink);box(0,-3,30,6,'#eb7552');box(23,-4,5,8,'#ffe2be')})
    }
    if(!s.open)for(let y=201;y<360;y+=14)path([[877,y+5],[883,y-1]],gold,5)
    for(const y of [198,362]){dot(880,y,13,ink);dot(880,y,8,col);dot(880,y,18+phase%30/5,col+'66',2)}
    tag(s.open?'通航':'闭潮',880,391,col)
    if(s.mode==='tow'){
      c.setLineDash([6,4]);path([[s.p.x,s.p.y],[s.boat.x,s.boat.y]],mint,2);c.setLineDash([])
    }
    const boat=s.boat,p=s.p
    const i=L.route.findIndex(([x],i)=>i&&x>=boat.x)
    ship(boat,true,Math.atan2(L.route[i][1]-L.route[i-1][1],L.route[i][0]-L.route[i-1][0]),phase,aim)
    for(let j=0;j<2;j++)box(boat.x-22+23*j,boat.y-25,21,4,j<s.hp?gold:ink)
    ship(p,false,s.heading||0,phase,aim)
    if(s.status==='ready'){
      tag('运输艇',boat.x,boat.y-40,gold);tag('你 · 护送艇',p.x,p.y+42,mint)
      tag('向东护送  →',535,196)
    }
    for(const b of s.shells){
      turn(b.x,b.y,Math.atan2(b.vy,b.vx),()=>{
        path([[0,-6],[-43,0],[0,6]],'#ff6b448c')
        dot(0,0,17+Math.sin(phase*.2)*3,coral,2);dot(0,0,10,'#fe533c');dot(0,0,5,'#fff4d5')
      })
    }
    for(const b of s.shots){path([[b.x-b.vx*23,b.y-b.vy*23],[b.x,b.y]],mint,4);dot(b.x,b.y,4,white)}
    for(const e of s.events.slice(-12)){
      const age=s.t-e.t
      if(age>34||!['hit','damage'].includes(e.type))continue
      dot(e.x,e.y,9+age,e.type==='hit'?mint:coral,2)
      text(e.type==='hit'?'拦截 +1':'耐久 −1',e.x,e.y-20-age,e.type==='hit'?mint:'#ffae8c',17)
    }
    if(aim.on){
      const lock=s.shells.some(b=>Math.hypot(b.x-aim.x,b.y-aim.y)<=32)
      dot(aim.x,aim.y,lock?25:14,lock?gold:mint,1.5)
      for(let i=0;i<4;i++)turn(aim.x,aim.y,i*Math.PI/2,()=>box(10,-1,9,2,white))
    }
  }
}
