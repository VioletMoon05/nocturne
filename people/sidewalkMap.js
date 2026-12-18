import { art } from '../render/atelier.js'

// Distances are measured along each bend. The same route drives the soles,
// direction of travel and the distant silhouettes in the next avenue.
const PI=Math.PI, {min,max,hypot,sin,cos}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const heading=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t

function ribbon(points,loop) {
  const list=[]
  let len=0
  function push(x,z) {
    const prev=list.at(-1)
    if(prev){
      const d=hypot(x-prev[0],z-prev[1])
      if(d<.0001)return
      len+=d
    }
    list.push([x,z,len])
  }
  const count=points.length
  for(let j=0;j<count;j++){
    const [x,z,r=.783]=points[j]
    if(!loop&&(j===0||j===count-1)){push(x,z);continue}
    const [ax,az]=points[(j+count-1)%count]
    const [bx,bz]=points[(j+1)%count]
    const a=hypot(ax-x,az-z),b=hypot(bx-x,bz-z)
    const h=min(r,.494*a,.494*b)
    const steps=h>1.15?13:6
    for(let k=0;k<=steps;k++){
      const t=k/steps,u=(1-t)*(1-t)*h/a,v=t*t*h/b
      push(x+(ax-x)*u+(bx-x)*v,z+(az-z)*u+(bz-z)*v)
    }
  }
  if(loop)push(list[0][0],list[0][1])
  for(let j=1;j<list.length;j++){
    const a=list[j-1],b=list[j]
    a[3]=(b[0]-a[0])/(b[2]-a[2])
    a[4]=(b[1]-a[1])/(b[2]-a[2])
  }
  function mark(q,s,back=false) {
    let l=0,h=list.length-1
    while(l+1<h){
      const m=(l+h)>>1
      if(list[m][2]>s)h=m
      else l=m
    }
    const a=list[l],d=s-a[2]
    q.x=q.block.x+a[0]+a[3]*d
    q.z=q.block.z+a[1]+a[4]*d
    q.dx=back?-a[3]:a[3]
    q.dz=back?-a[4]:a[4]
    q.yaw=Math.atan2(q.dx,q.dz)
  }
  return {len,loop,mark}
}

// On the hotel block the lift reaches the kerb. Turn the inside path
// back along the outer edge, with a half turn beside each landing.
const portico=[
  [-3.127,15.294,.54],[-5.71,15.083,1.33],[-8.219,15.793,1.106],
  [-9.459,15.628],[-11.457,14.334],[-14.327,14.334,2.45],
  [-14.327,-14.327,2.36],[14.327,-14.327,2.36],[14.327,14.331,2.33],
  [11.344,14.343],[8.263,14.801,1.308],[5.389,15.175,1.297],
  [3.212,15.211,.829],[3.254,16.327,.734],[6.574,16.204,1.201],
  [9.902,15.862,1.398],[11.48,15.306],[15.32,15.306,2.377],
  [15.32,-15.32,2.38],[-15.32,-15.32,2.38],[-15.32,15.32,2.41],
  [-11.362,15.334],[-9.568,16.273,.739],[-7.619,16.565,.962],[-3.106,16.457,.68]
]
function regular(r) {
  return [[-r,-r,2.48],[r,-r,2.48],[r,r,2.48],[-r,r,2.48]]
}
function june(outer) {
  const d=outer?15.32:14.327
  const line=outer?-15.327:-14.334
  const apron=outer?-16.133:-15.167
  return [[-d,line,2.37],[-6.732,line],[-5.116,apron],[-2.874,apron],
    [-1.193,line],[8.17,line],[10.386,apron,1.16],[11.226,apron],
    [11.869,outer?-15.333:-15.096],[13.456,outer?-15.246:-14.863],
    [outer?14.898:13.984,outer?-14.887:-14.237],
    [outer?14.898:13.984,-12.072],[d,-9.246,1.236],[d,d,2.38],[-d,d,2.38]]
}


// Curve the two counterflow paths toward the shop windows at each kiosk.
// The free strip on the other side of both paths is for a listening customer.
function bookseller(stand,x,z,outer) {
  const u=Math.sin(stand.yaw),v=Math.cos(stand.yaw)
  const mark=(stand.x-x)*v-(stand.z-z)*u
  const r=outer?15.512:14.327
  const clear=outer?14.731:14.102
  const pt=(a,d,c)=>[v*a-u*d,-u*a-v*d,c]
  const outline=[pt(-r,r,2.48),pt(mark-5.62,r,2.21),pt(mark-3.13,clear,1.21),
    pt(mark+2.58,clear,1.763),pt(mark+4.91,r,1.14),pt(r,r,2.48),
    pt(r,-r,2.48),pt(-r,-r,2.48)]
  return ribbon(outer?outline.reverse():outline,true)
}

// A traveller takes one step to gather speed and shortens the last one
// approaching a window. A glance leads the shoulder on the return trip.
function commute(q) {
  const r=q.line,speed=q.pace
  const rise=.534,take=r.len/speed+rise
  let t=q.time
  const back=t>=take+q.pause
  if(back)t-=take+q.pause
  const remaining=take-t,bend=min(t,remaining)
  const v=smooth(bend/rise)
  const k=min(1,max(0,bend/rise))
  const run=k*k*k*(1-.5*k)*rise
  const d=t<rise?run:remaining<rise?r.len/speed-run:t-.5*rise
  r.mark(q,back?r.len-d*speed:d*speed,back)
  q.speed=speed*v
  q.wait=0
  q.sign=0
  q.atStart=back
  if(remaining<.37){
    const window=back?q.lookFrom:q.lookAt
    const hold=back?q.home:q.pause,held=-remaining
    const approach=smooth((held+.379)/1.303)
    const turn=smooth((held-hold+1.018)/1.018)
    const view=window??(q.yaw+1.397)
    q.yaw=heading(heading(q.yaw,view,approach),q.yaw+PI,turn)
    q.wait=approach*(1-turn)
    q.sign=max(0,held)
  }
}
// The exchange moves a customer at a time. After being served, peel
// off beside the queue, check the board and come back along the foyer.
// Positions and shoe speed are derived from the same eased distance.
const service=8.87
function counter(q){
  const r=q.line,front=7.56,spacing=1.107
  const i=Math.floor(q.time/service),t=q.time-i*service
  // Leave the counter before the person behind starts forward.
  const departure=4*service-2.31
  q.till=q.time<departure?i:-1
  q.atStart=false;q.sign=q.wait=0
  if(q.till>=0){
    const span=1.316+.126*i+.044*sin(q.seed),k=i===3?0:max(0,1-(service-t)/span)
    const d=front-spacing*(3-i-smooth(k))
    r.mark(q,d)
    const left=i===3?departure-q.time:service-t
    q.x+=(i===3?.021:.092)*sin(q.seed)*smooth(t/.76)*smooth(left/.72)
    q.speed=spacing*6*k*(1-k)/span
    q.wait=smooth(t/.38)*smooth(left/(i===3?.93:span))
    q.sign=t
    if(i===3){
      q.yaw=heading(PI,q.yaw,smooth((.846-left)/.846))
      q.dx=sin(q.yaw);q.dz=cos(q.yaw)
    }
    return
  }
  const u=q.time-departure,span=q.period-departure,rise=.65
  const left=span-u,k=min(1,min(u,left)/rise)
  const eased=k*k*k*(1-.5*k)*rise
  const d=u<rise?eased:left<rise?span-rise-eased:u-.5*rise
  const pace=(r.len-3*spacing)/(span-rise)
  r.mark(q,(front+d*pace)%r.len)
  q.speed=pace*smooth(k)
}
export function sample(q) {
  if(!q.line.loop){commute(q);return}
  if(q.line.counter)counter(q)
  else{
    // Four small tempo changes, independent of phase, without bunching.
    const d=q.time*q.pace,a=d*q.freq+q.seed
    const shift=.223*(sin(a)+.56*sin(1.5*a+.164))
    q.line.mark(q,(d+shift+q.line.len)%q.line.len)
    q.speed=q.pace*(1+.223*q.freq*(cos(a)+.84*cos(1.5*a+.164)))
    q.wait=q.sign=0
  }
  if(q.backwards){
    q.dx=-q.dx;q.dz=-q.dz
    q.yaw=Math.atan2(q.dx,q.dz)
  }
}

// The lower flights run along the pavement and stop short of the corner.
// Carry both paths past the outer stringer, leaving the stair mouth clear.
function stair(outer) {
  const r=outer?15.512:14.327
  const free=outer?14.512:13.899
  const edge=[[-r,-r,2.41],[r,-r,2.41],[r,-8.661,1.37],
    [free,-4.142,1.804],[free,11.256,.627],[r,r,2.204],[-r,r,2.41]]
  return ribbon(outer?edge.reverse():edge,true)
}

// Each traveller stays on the same side of the carriageway, even when
// stepping around someone at the bend. Continue the kerb lines through
// both mouths and across the angled approaches to the tram pavement.
function underpasses(district,errand){
  function traveller(job,path,options,footway) {
    const q=errand(job,path,options)
    q.underpass=true
    q.line.footway=footway
  }

  const curveEdge=3.37+.246,skewEdge=(2.82+.246)*Math.SQRT2
  // Recital. The longer walk skirts the outside of the quarter circle.
  // Its wet pavement runs past the tram bench to the corner beneath the Lark.
  district(-42,44,21)
  const curve=(u)=>{
    const radius=9.59+u,path=[]
    for(let j=0;j<=12;j++) {
      const a=PI*j/24
      path.push([-35-radius*cos(a),39.31+radius*sin(a)])
    }
    return path
  }
  const west=(x,z)=>z<=39.31?-44.59-x:x>=-35?z-48.9:hypot(x+35,z-39.31)-9.59
  traveller('taxi',[
    [-55.294,31.51],[-54.316,32.968],[-49.328,32.924,1.081],[-48.671,34.616],
    ...curve(4.081),[-32.938,53.061],[-32.094,54.872,1.17],[-31.659,58.219]
  ],{woman:true,parcel:'umbrella',speed:1.091,phase:.146,start:-2.781,face:1.899,home:3.63,stay:4.89},
    (x,z)=>west(x,z)>curveEdge)
  traveller('appointment',[
    [-38.159,31.584],[-39.96,32.551,1.018],[-40.397,34.487],
    ...curve(-4.193),[-32.696,44.702,1.026],[-32.578,42.267],[-34.028,39.768]
  ],{parcel:'case',speed:1.241,phase:.794,start:2.825,face:-1.719,home:5.11,stay:3.61},
    (x,z)=>west(x,z)<-curveEdge)

  // Mercer. Behind the row of pillars a customer takes a slower detour
  // past the glazed doors. A brisker walker follows the opposite wall.
  district(94,46,23)
  const gallery=(s,u,r)=>[99.4+(u-s)*Math.SQRT1_2,35+(u+s)*Math.SQRT1_2,r]
  traveller('journey',[
    [110.198,32.437],[109.347,31.141],[107.982,31.126,.617],gallery(-5.061,3.372),
    gallery(5.837,3.372,.871),gallery(7.823,5.291,.793),gallery(15.407,5.272,.771),
    gallery(17.39,3.348),gallery(29.097,3.348),[81.016,59.614],[82.142,61.824]
  ],{woman:true,parcel:'parcel',speed:.988,phase:.838,start:2.385,face:-1.294,home:4.31,stay:3.45},
    (x,z)=>x+z>134.4+skewEdge)
  traveller('review',[
    [87.705,31.697],[89.172,32.86],[93.76,32.872],[96.014,33.084,1.196],
    gallery(6.394,-3.475),gallery(16.622,-3.464),[81.673,47.466,.84],[80.746,47.629,.725],
    [81.106,44.548],[81.944,40.815]
  ],{speed:1.154,phase:.221,start:3.061,face:1.592,home:3.727,stay:5.12},
    (x,z)=>x+z<134.4-skewEdge)
}

// Short trips that visibly connect the shops, market entrances and station.
// Keep the middle of the platform free for boarding and the stairwell clear.
// An unopened interior must never issue passengers through its closed wall.
function nightShift(district,errand,guest,city){
  const open=(x,z)=>city?.canWalk(x,.12,z,.25)
  district(73,24,25)
  errand('florist',[[91.36,32.82],[86.35,33.12],[81.08,33.54,1.86],[80.96,37.22],[81.52,42.04]],
    {woman:true,parcel:'parcel',speed:1.02,phase:.287,home:4.64,stay:4.87,start:1.75,face:.94})
  errand('last tram',[[81.63,40.18],[81.39,34.04,1.18],[84.99,33.33],[89.74,33.86]],
    {parcel:'case',speed:1.31,phase:.639,home:3.12,stay:5.27,start:1.524,face:.317})
  errand('matinee',[[63.28,6.24],[63.11,11.28],[62.47,14.72,1.62],[59.47,15.21],[56.76,15.01]],
    {woman:true,parcel:'umbrella',speed:1.17,phase:.164,home:5.23,stay:4.61,start:-1.56,face:-2.88})
  errand('intermission',[[57.42,14.44],[61.32,14.41,1.63],[62.29,10.93],[62.34,8.32]],
    {speed:.966,phase:.81,home:4.52,stay:6.13,start:2.8,face:-1.87})
  district(36,-90,29)
  errand('night market',[[32.61,-100.86],[32.74,-95.18],[32.91,-87.63],[33.18,-81.36,2.25],
    [38.17,-80.98],[43.38,-80.91],[46.45,-80.83]],
    {woman:true,parcel:'umbrella',speed:1.12,phase:.326,home:5.94,stay:4.36,start:1.69,face:2.644})
  if(open(48,-89)&&open(40,-96)){
    errand('tea',[[55.11,-80.97],[48.59,-80.84,1.21],[48.52,-86.3],
      [48.16,-93.19,1.29],[45.08,-96.27,1.16],[39.15,-96.33],[33.04,-96.24]],
      {parcel:'case',speed:1.18,phase:.712,home:3.13,stay:5.82,start:-2.91,face:-1.93})
    errand('silk',[[33.28,-89.17],[33.38,-95.56,1.18],[39.8,-95.51],[44.56,-95.49,.83],
      [47.35,-92.68,.93],[47.44,-82.47],[47.37,-81.33,.76],[41.22,-81.39]],
      {woman:true,parcel:'parcel',speed:.977,phase:.298,home:5.17,stay:4.62,start:1.33,face:2.98})
    errand('porter',[[51.34,-81.59],[48.18,-81.43,1.08],[47.93,-87.05],[47.71,-91.81]],
      {speed:1.224,phase:.544,home:3.57,stay:6.9,start:-2.4,face:3.01})
  }
  district(4,-88,23)
  errand('arcade',[[15.26,-99.11],[15.21,-87.55],[14.99,-81.27,2.34],
    [9.04,-80.96],[2.52,-80.89],[-6.15,-81.08]],
    {parcel:'umbrella',speed:1.133,phase:.712,home:4.93,stay:5.32,start:-1.74,face:-2.79})
  if(open(0,-86)){
    errand('guild',[[-10.48,-80.87],[-3.62,-80.63],[-.51,-81.23,1.21],[-.49,-86.15],[-.45,-90.27]],
      {parcel:'case',speed:1.21,phase:.386,home:4.13,stay:6.87,start:3.076,face:2.46})
    errand('clock',[[9.63,-81.58],[3.82,-81.36],[.52,-81.26,.94],[.47,-85.72],[.58,-88.78]],
      {woman:true,speed:1.064,phase:.759,home:4.81,stay:7.74,start:-2.83,face:2.9})
  }
  if(open(96,-100.72)&&open(104.36,-96.73)){
    const hall=district(96,-96,23)
    const line=ribbon([[0,1.8,0],[0,-5.76,0],[1.137,-5.474,.75],
      [1.163,1.98,1.721],[6.924,2.149,.84],[6.831,3.331,.91],[.077,3.259,.89]],true)
    line.counter=true
    for(let i=0;i<6;i++){
      const q=guest(line,line.len/(6*service),(i+.33)/6,i===1||i===4,
        'counter',['','case','','parcel','','case'][i])
      q.pace=1.196
    }
    errand('broker',[[81.53,-96.34],[86.22,-96.09],[89.77,-96.16,1.27],[90.08,-101.74]],
      {speed:1.229,phase:.34,home:3.74,stay:7.92,start:-1.58,face:3.087})
    errand('broker',[[96.26,-80.79],[96.64,-86.38],[96.67,-92.81,1.38],[102.11,-93.18,1.19],
      [102.21,-97.17],[102.03,-101.76]],
      {woman:true,speed:1.096,phase:.814,home:4.376,stay:8.38,start:.93,face:-3.04})
    // A disturbance closes the desks. Shaken patrons move through the
    // two open doors onto the pavement instead of reforming a line.
    const exits=ribbon([[-15.03,0,2.18],[-8.2,0],[0,0,1.53],[0,8.6],
      [0,15.147,1.84],[-9.8,15.147],[-15.03,15.147,2.307],[-15.03,5.78]],true)
    for(const q of hall.guests){q.exits=exits;q.servicePhase=q.time}
    errand('ticker',[[84.83,-80.52],[89.79,-81.16],[92.58,-80.26]],
      {speed:1.024,phase:.417,home:5.61,stay:7.43,start:2.83,face:-2.87})
    errand('ticker',[[80.81,-87.27],[80.66,-92.9],[80.54,-97.25],[80.42,-102.57]],
      {parcel:'case',speed:1.141,phase:.92,home:5.71,stay:6.71,start:1.301,face:1.73})
  }
  if(!open(-72,-184))return
  district(-72,-191,23)
  errand('departures',[[-80.32,-176.18],[-76.32,-176.26],[-72.68,-176.61,1.81],
    [-72.67,-184.79],[-72.62,-192.48],[-72.86,-200.67],[-72.87,-205.53]],
    {parcel:'case',speed:1.396,phase:.259,home:3.66,stay:8.36,start:2.47,face:1.53})
  errand('arrivals',[[-71.1,-203.75],[-71.46,-195.62],[-71.4,-184.16],
    [-71.25,-176.29,1.64],[-67.15,-176.05],[-63.63,-176.12]],
    {woman:true,parcel:'case',speed:1.122,phase:.313,home:3.55,stay:5.51,start:-1.44,face:-1.17})
  errand('tickets',[[-74.61,-176.22],[-74.43,-181.21],[-74.82,-183.58,1.06],[-78.33,-183.73]],
    {woman:true,speed:.993,phase:.359,home:3.17,stay:6.26,start:-.119,face:-1.78})
  errand('head porter',[[-66.11,-184.15],[-68.88,-184.24],[-71.73,-184.42,1.58],
    [-71.88,-191.64],[-71.98,-198.21]],
    {parcel:'parcel',speed:1.153,phase:.671,home:4.26,stay:5.82,start:1.786,face:1.56})
  errand('platform',[[-70.58,-190.41],[-70.61,-197.31],[-70.46,-202.45],[-70.86,-206.73]],
    {speed:1.024,phase:.217,home:5.81,stay:6.33,start:1.67,face:1.463})
  errand('concourse',[[-67.72,-176.41],[-69.48,-176.59,1.27],[-69.63,-181.25],
    [-69.39,-182.64,.93],[-65.79,-182.67]],
    {woman:true,speed:1.009,phase:.773,home:3.65,stay:5.13,start:.831,face:1.35})
}

export function streets(river,stalls=[],elevated=false,trades={},city) {
  const blocks=[],routes=[]
  const obstacles=trades.lots?.length?stalls.concat(trades.lots):stalls
  const stamp=[ribbon(regular(14.327),true),ribbon(regular(15.512).reverse(),true)]
  let id=0,block
  function district(x,z,reach=24) {
    block={x,z,reach,guests:[]}
    blocks.push(block)
    return block
  }
  function guest(line,pace,phase,woman,job='',parcel='',pause=0,home=0,lookAt,lookFrom) {
    const period=line.loop?line.len/pace:(line.len/pace+.534)*2+pause+home
    const q={id:++id,block,line,pace,period,time:period*phase,seed:id*2.7936,woman,job,parcel,
      pause,home,lookAt,lookFrom,freq:8*PI/line.len,x:0,z:0,dx:0,dz:0,wait:0,sign:0,yaw:0,speed:0,
      scale:(woman?.897:.943)+.016*((id*13)%7),sway:0,brake:1,dist:1e5,slot:null}
    sample(q)
    block.guests.push(q)
    routes.push(q)
    return q
  }
  function populate(line,n,group,pace) {
    for(let i=0;i<n;i++){
      const k=id+1
      const scatter=line===stamp[0]?min(.273,n===5?.081:.174):.273
      // Spread the two returns in front of the lift. The avenue opens
      // onto profiles under the marquee, with a clear look at the cars.
      const lobby=!block.x&&!block.z
      const stagger=lobby?(i===7?5.833:i===15?-5.088:0)*pace/line.len:0
      const phase=(i+.51+scatter*sin(k*8.426)+.162*cos(group*7.159))/n+stagger
      const kind=k%9===4?'umbrella':k%14===1?'case':k%8===3?'parcel':''
      guest(line,pace,phase,k%11<5,'',kind)
    }
  }
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    district(i*48,j*48)
    const kiosk=obstacles.find(p=>Math.round(p.x/48)===i&&Math.round(p.z/48)===j)
    const centre=i*i+(j-.5)**2
    const busy=centre<2.42?7:centre<6.26?6:5
    const a=i*7+j
    if(i===0&&j===0){
      populate(ribbon(portico,true),16,1,1.204)
    }else for(let side=0;side<2;side++){
      const inner=side===0
      const landing=elevated&&i===-1&&(j===-1||j===2)
      const line=landing?stair(!inner):kiosk?bookseller(kiosk,i*48,j*48,!inner):i===0&&j===1?ribbon(inner?june(false):june(true).reverse(),true):stamp[side]
      populate(line,busy+(a%3===side?1:0),a+side*8,(inner?1.042:1.264)+.109*sin(a*1.42+side*2.43))
    }
  }
  function errand(job,points,opts) {
    const {woman=false,parcel='',speed=1.12,phase=.08,stay=4.9,home=4.3,face,start}=opts
    const local=points.map(([x,z,r])=>[x-block.x,z-block.z,r])
    return guest(ribbon(local,false),speed,phase,woman,job,parcel,stay,home,face,start)
  }
  district(0,14,18)
  errand('porter',[[-3.371,16.311],[-5.577,15.273],[-5.504,13.462],[-5.507,10.125],[-3.77,8.767],[-1.306,6.429]],{parcel:'case',speed:1.195,stay:7.65,home:4.42,face:2.627,start:1.815,phase:.174})
  errand('taxi',[[6.221,9.404],[5.511,10.982],[5.519,13.453],[6.091,14.591],[8.768,14.934],[9.486,16.382]],{woman:true,speed:1.01,stay:4.573,home:7.13,face:.39,start:2.937,phase:.293})
  district(0,36,16)
  errand('coffee',[[-8.665,32.216],[-4.29,32.126],[-1.716,32.684],[0,33.917],[0,36.11],[.013,38.772],[-.848,40.69]],{speed:1.241,stay:6.93,home:3.14,face:.141,start:2.687,phase:.43})
  district(-48,14,18)
  errand('showroom',[[-43.315,16.223],[-44.791,15.155],[-47.992,14.725],[-48.016,12.541],[-47.938,11.278],[-45.949,11.011]],{woman:true,speed:.941,face:-2.561,start:1.848,phase:.612,home:5.87})
  district(48,14,18)
  errand('appointment',[[38.746,15.279],[43.037,15.268],[47.995,14.722],[48.015,12.427],[48,9.953],[47.372,8.348]],{speed:1.222,face:2.743,start:.979,phase:.216})
  district(48,36,18)
  errand('picture',[[38.785,33.918],[42.348,33.723],[47.976,33.36],[48.014,36.053],[48.003,40.182],[46.61,42.716]],{woman:true,parcel:'parcel',speed:1.041,face:-.284,start:.158,phase:.692,home:5.92})
  errand('review',[[57.618,33.581],[55.891,32.976],[52.268,32.695],[49.413,32.739],[47.824,32.091]],{speed:1.171,face:-2.41,start:-.236,phase:.915,home:6.69})
  for(const end of [-1,1]) {
    district(end*176,24,23)
    for(const s of [-1,1]){
      const a=24+s*9.5
      const bend=end>0&&s>0?.804:0
      errand('connection',[[end*177.164,a+s*.883],[end*177.361,a+s*3.72],[end*177.461-bend,a+s*8.1],[end*177.301-bend,a+s*13.608]],{woman:s>0,parcel:s<0?'case':'umbrella',speed:1.09,phase:.52+.08*s,face:end*1.51,start:s<0?.12:2.889})
    }
  }
  if(river){
    district(193,48,33)
    errand('port',[[177.627,46.847],[182.453,46.607],[197.774,47.215],[208.074,47.186],[215.161,47.149],[220.132,46.714]],{speed:1.096,stay:8.882,home:4.371,face:1.905,start:-1.751,phase:.421})
    errand('journey',[[177.372,49.331],[184.138,49.259],[204.578,48.952],[211.241,48.875]],{woman:true,parcel:'case',speed:1.328,stay:4.831,home:7.286,face:2.032,start:.443,phase:.726})
    for(const z of [-115,-61,-7,47,101,134]) {
      district(209,z,32)
      for(let k=0;k<4;k++) {
        const pier=trades.market&&(z===-7||z===47)
        const lane=pier?(k%2===0?208.927:210.124):k%2===0?207.615:209.286
        const a=max(-141,z-22),b=z===-115?-102.84:min(151,z+23)
        // Past the oyster counter tuck inland before the porter by the
        // landing stage. The pocket between them stays open to passengers.
        const shift=pier&&z===47
        const through=shift?(k%2===0?207.615:209.286):lane
        const path=shift?[[lane,a],[lane,36.165,.465],[through,39.435,.668],
          [through,z-4,.971],[through-.217,z+13],[through,b]]:
          [[lane,a],[lane+.281,z-4],[lane-.217,z+13],[lane,b]]
        errand('quay',path,{woman:k===1||k===2,parcel:k===1?'umbrella':k===3?'case':'',phase:(k+.197+sin(z)*.123)*.25,face:1.102,start:1.857,speed:k%2?1.022:1.23,stay:3.145+k,home:5.314-k*.295})
      }
    }
  }
  for(const [i,stand] of stalls.entries()) {
    const {x,z,yaw}=stand,s=sin(yaw),c=cos(yaw)
    district(x,z,11)
    const pt=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
    const side=i%2===0?1:-1
    const customer=errand('press',[pt(side*7.188,.633),pt(side*5.847,.849),
      pt(side*3.679,.964),pt(.924*side,.918),pt(-.431,.936)],
      {speed:1.01+.0675*(i%4),woman:i===1||i===4,stay:8.744,home:5.116,
        face:yaw+PI-.312,start:yaw+.485*side,phase:(.421*i+.329)%1})
    customer.stand=stand
  }
  // A few promenading pairs keep a conversational distance instead of
  // crossing through each other at every corner. The outside partner
  // has more ground to cover, so both take the bend in the same time.
  const outside=ribbon(regular(14.91),true)
  for(const b of blocks) {
    if(!b.guests.length||b.guests[0].line!==stamp[0])continue
    const ix=b.x/48,iz=b.z/48
    if((ix+iz*2)%3!==1&&(ix+iz*2)%3!==-2&&!(Math.abs(ix)===1&&(iz===0||iz===1)))continue
    const g=b.guests.find(q=>q.line===stamp[0]&&!q.parcel)
    if(!g)continue
    block=b
    const mate=guest(outside,outside.len/g.period,(g.time+.274)/g.period,!g.woman,'stroll','')
    g.partner=mate;mate.partner=g
    g.job='stroll'
    g.banter=mate.banter=g.seed%23
    mate.seed=g.seed
    mate.time%=mate.period
    sample(mate)
  }
  // The original company retains its identifiers, clothes and timing.
  if(art)underpasses(district,errand)
  if(art){
    // Fill the longest gaps on busy pavement circuits. Keep the older
    // walkers' phase and costume ids intact, including the lobby arrival.
    for(const b of blocks){
      if(Math.abs(b.x)>96||b.z<0||b.z>48)continue
      block=b
      for(const line of new Set(b.guests.filter(g=>g.line.loop).map(g=>g.line))){
        const group=b.guests.filter(g=>g.line===line)
        const phases=group.map(g=>g.time/g.period).sort((a,b)=>a-b)
        if(phases.length<4)continue
        const gaps=phases.map((p,i)=>{
          const gap=(phases[i+1]??phases[0]+1)-p
          return {width:gap*line.len,phase:(p+gap*.5)%1}
        }).sort((a,b)=>b.width-a.width)
        const n=b.x===0||b.x===48?3:1
        for(const {phase,width} of gaps.slice(0,line.len>160?2*n:n)){
          if(width<8)continue
          const parcel=id%5===2?'umbrella':id%7===4?'parcel':''
          guest(line,group[0].pace,phase,id%2===0,'',parcel)
        }
      }
      if(!b.guests.some(g=>g.line===stamp[0]))continue
      const host=b.guests.find(g=>g.line===stamp[0]&&!g.partner&&!g.parcel)
      if(!host)continue
      const mate=guest(outside,outside.len/host.period,(host.time+.274)/host.period,
        false,'stroll','umbrella')
      mate.time%=mate.period
      mate.scale=max(host.scale+.043,1.024)
      host.job='stroll'
      host.partner=mate
      mate.partner=host
      host.banter=mate.banter=host.seed%23
      mate.seed=host.seed
      sample(mate)
    }
    // Two doorways that previously emptied onto an unoccupied kerb.
    district(48,36,19)
    errand('taxi',[[49.267,37.414],[48.282,35.968],[48.337,33.674],
      [49.326,32.871],[50.168,31.627]],
      {woman:true,speed:1.152,phase:.31,stay:7.43,home:5.91,face:2.638,start:-.28})
    district(48,14,21)
    const client=errand('taxi',[[48.213,10.733],[47.968,13.607],[46.786,14.976],[45.81,16.336]],
      {parcel:'umbrella',speed:1.096,phase:.794,stay:6.41,home:4.57,face:.644,start:2.91})
    client.shelter=13 // South door of Vincent. Leave time to gather the umbrella on the pavement.
    nightShift(district,errand,guest,city)
    if(city?.group?.userData?.madison){
      district(-130,144,23)
      errand('veranda',[[-129.846,153.543],[-128.338,150.141,1.132],
        [-127.992,143.147],[-127.604,139.381]],
        {speed:1.233,phase:.302,home:6.01,stay:7.89,face:-1.403,start:-1.273})
      errand('post',[[-129.482,133.352],[-129.013,137.936],[-129.442,143.383,.887],[-130.276,145.312]],
        {woman:true,parcel:'parcel',speed:1.072,phase:.683,home:5.44,stay:4.61,face:-1.542,start:-.614})
      district(-96,129,24)
      errand('homeward',[[-107.926,128.933],[-104.116,129.18],[-98.442,129.338],[-94.037,130.082]],
        {parcel:'case',speed:1.178,phase:.167,home:5.12,stay:5.73,face:.61,start:-1.988})
      errand('evening',[[-84.891,129.221],[-88.711,128.231],[-94.717,127.996],[-99.49,128.079]],
        {woman:true,parcel:'umbrella',speed:1.083,phase:.632,home:5.24,stay:5.46,face:-.314,start:-.611})
      if(city.group.userData.southRow)southWalks(district,errand)
    }
  }
  return {blocks,routes}
}

// Local trips share the ambient pool with the rest of the neighbourhood.
// The first pair move between the door and shop windows, longer walks
// keep to the outside lane.
function southWalks(district,errand){
  for(const [x,z,a,phase,count] of [
    [-131,96,1,.14,4],[-109,96,-1,.293,4],
    [-144,109,0,.82,3],[-144,131,2,.485,3],
    [-157,96,-1,.357,2],[-157,144,-1,.167,2],
    [-144,157,0,.118,2],[-96,157,0,.631,3],
    [-96,109,0,.527,2],[-144,83,2,.714,2],[-96,83,2,.344,2]
  ]){
    const yaw=PI*a/2,s=sin(yaw),c=cos(yaw)
    const p=(u,v,r)=>[x+c*u+s*v,z+c*v-s*u,r]
    district(x,z,22)
    const event=x===-131||x===-109
    const returning=z===157
    const florist=x===-157||z===131
    const side=phase<.37?1:-1
    errand(event?'recital':'shopping',[p(-10.231,1.228),p(-6.731,1.792),p(-2.118,1.837,.621),p(-.347,.869)],
      {speed:1.246,stay:event?6.012:4.774,home:4.163,phase,face:yaw+PI+.215,start:yaw+2.476,
        parcel:event||returning?'case':'',woman:side<0})
    errand(florist?'arrangement':'errand',[p(10.498,2.806),p(4.904,2.413),p(1.772,2.499),p(-4.372,2.881,.734),p(-7.103,.953)],
      {speed:1.106,stay:6.27,home:5.411,phase:(phase+.309)%1,face:yaw+PI-.328,start:yaw+1.617,
        woman:side>0,parcel:florist?'parcel':'umbrella'})
    if(count>2)errand('ticket',[p(1.513,.903),p(2.909,1.831),p(6.434,1.694),p(8.348,.971)],
      {speed:1.037,stay:5.926,home:4.221,phase:(phase+.101)%1,face:yaw+PI+.64,start:yaw+PI+.473,
        woman:true,parcel:event?'':'case'})
    if(count>3)errand('usher',[p(-7.941,3.043),p(1.874,2.881),p(6.627,2.793),p(10.23,1.593)],
      {speed:1.248,stay:4.576,home:5.62,phase:(phase+.615)%1,face:yaw+PI-.671,start:yaw+1.473})
  }
  // Keep the middle of the market open. The flower stalls occupy the
  // inner half of the old ring walk. Customers turn in from the kerb.
  district(-175.6,120,19)
  for(const s of [-1,1]){
    errand('bouquet',[[-176.529,120+1.17*s],[-175.57,120+1.94*s],
      [-175.39,120+4.323*s],[-175.545,120+6.38*s],[-176.17,120+7.78*s]],
      {woman:s>0,parcel:s<0?'':'parcel',phase:s<0?.48:.21,speed:s>0?1.022:1.169,
        stay:8.31,home:4.747,start:s<0?-2.344:-.619,face:-1.574+.13*s})
  }
  // Porters call at the inspection windows while the last party from
  // Palm Court walks around the corner to the baths. All of them use
  // the existing three-metre outer pavement, never the traffic lanes.
  for(const [x,z,yaw] of [[-178.793,72,PI*.5],[-120,178.793,PI]]){
    const p=(u,v)=>[x+cos(yaw)*u+sin(yaw)*v,z+cos(yaw)*v-sin(yaw)*u]
    district(x,z,21)
    errand('dispatch',[p(-12.329,1.827),p(-7.131,2.162),p(.223,2.177),
      p(6.659,1.996),p(9.282,1.376)],
      {parcel:'parcel',phase:yaw*.148,speed:1.224,home:5.03,stay:7.721,start:yaw+.738,face:yaw+PI+.093})
    errand('porter',[p(.619,1.236),p(-.912,1.543),p(-5.572,1.346),p(-9.321,1.344)],
      {parcel:'case',phase:yaw*.272,speed:1.117,home:5.74,stay:8.682,start:yaw+PI-.368,face:yaw+PI-.222})
  }
  district(-170,170,28)
  errand('baths',[[-177.463,168.265],[-176.47,169.998],[-176.364,174.288],
    [-176.235,176.348,1.481],[-169.362,176.287],[-162.926,176.729],[-157.587,177.014]],
    {parcel:'umbrella',woman:true,phase:.867,speed:1.063,home:5.734,stay:6.273,start:-1.641,face:.278})
  errand('court',[[-169.264,177.328],[-173.411,177.292],[-177.238,177.096,2.461],
    [-177.19,167.516],[-177.376,162.376],[-177.499,158.717],[-176.791,154.619]],
    {phase:.261,speed:1.104,home:6.91,stay:4.77,start:.287,face:-2.193})
  errand('resort',[[-177.24,164.681],[-176.253,162.35],[-176.169,158.151],[-177.273,151.298]],
    {woman:true,phase:.896,speed:.962,home:6.243,stay:5.38,start:-1.442,face:-1.851})
}
