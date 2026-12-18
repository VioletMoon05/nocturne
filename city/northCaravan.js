import { TAU, sin, cos, tint } from './draft.js'
import { arc } from './terminalCraft.js'
import { enamel } from './enamel.js'
import { dark,blue,bronze,brass,pearl,flame,coral,celadon,sides,sign,poster,strip,garland,glow,opal,bulbs,prism } from './northCraft.js'

const cinnabar=0xaf382a, aubergine=0x431a2d, sand=0xe59750, topaz=0xffbc43, clay=0x95443c, turquoise=0x14c4b7
const ivory=0xffdea7

// Beaten metal assembled over a tapered armature. Sections run from
// high on the forehead, through the brow, down to the tip of the trunk.
// Every ring faces across the curve so the last turn is a true curl.
function cast(d,profile,colour,count=16,kind='metal') {
  const rings=[]
  for(let k=0;k<profile.length;k++){
    const a=profile[Math.max(0,k-1)],b=profile[Math.min(profile.length-1,k+1)]
    const [x,y,z,w,h=w]=profile[k]
    const r=Math.atan2(b[0]-a[0],a[1]-b[1])
    const ring=[]
    for(let j=0;j<count;j++){
      const t=j*TAU/count,c=w*cos(t)
      ring.push([x+c*cos(r),y+c*sin(r),z+h*sin(t)])
    }
    if(k){
      const past=rings[k-1]
      for(let j=0;j<count;j++){
        const i=(j+1)%count
        const u=typeof colour==='function'?colour(k,j/count):colour
        d.face([past[j],past[i],ring[i],ring[j]],u,kind)
      }
    }
    rings.push(ring)
  }
  d.face(rings[0].slice().reverse(),typeof colour==='function'?colour(1,.25):colour,kind)
  d.face(rings.at(-1),typeof colour==='function'?colour(profile.length-1,.25):colour,kind)
  return rings
}
function ear(d,j) {
  const pts=[[1.128,15.94,.83],[3.371,17.182,.763],[5.24,17.273,.557],[6.693,16.661,.418],
    [7.307,15.609,.38],[7.115,14.371,.64],[6.176,13.224,.854],[5.722,11.981,.797],
    [4.227,10.755,.823],[3.306,10.784,1.014],[2.013,12.843,1.315],[1.381,14.067,1.216]]
  const center=[j*2.648,14.22,1.685]
  const ring=(q,k)=>pts.map(([x,y,z])=>[
    q*x*j+(1-q)*center[0],q*y+(1-q)*center[1],z*q+(1-q)*center[2]+k
  ])
  const p=ring(1,0),a=ring(.884,.388),b=ring(.716,-.034)
  for(let i=0;i<p.length;i++){
    const k=(i+1)%p.length
    const turn=q=>j===1?q.reverse():q
    d.face(turn([p[i],p[k],a[k],a[i]]),i%3?bronze:brass,'metal')
    d.face(turn([a[i],a[k],b[k],b[i]]),i%3?clay:sand,'metal')
    d.face(turn([b[i],b[k],center]),i%3?bronze:clay,'metal')
    strip(d,p[i],p[k],topaz,.072,true)
    strip(d,a[i],a[k],sand,.072)
    strip(d,center,b[i],brass,.034)
    if(i===0||i>9)continue
    const x=b[i][0]*.726+center[0]*.274,y=b[i][1]*.726+center[1]*.274
    prism(d,x,y,1.282,.176,.28,brass,i%2?coral:pearl)
  }
}
function elephant(ctx,d) {
  for(const j of sides)ear(d,j)
  const face=cast(d,[
    [0,17.528,.664,.226,.117],[0,17.393,.747,1.549,.767],
    [0,16.619,.958,2.511,1.122],[0,15.732,1.186,2.696,1.148],
    [0,14.94,1.44,2.467,.93],[0,14.244,1.613,2.277,.874],
    [0,13.443,1.729,2.131,.927],[0,12.756,1.915,1.727,.746],
    [0,12.222,1.998,1.107,.473],[0,12.117,2.114,.508,.277],
  ],(k,t)=>tint(k===3?brass:bronze,1.47-.27*cos(t*TAU*5+k*.58)),20)
  const trunk=cast(d,[
    [0,15.517,2.121,.587,.318],[0,14.748,2.174,.967,.441],
    [0,13.976,2.285,.928,.62],[0,13.261,2.391,.786,.684],
    [-.073,12.604,2.518,.669,.633],[-.197,11.914,2.687,.589,.557],
    [-.229,11.327,2.857,.517,.533],[-.156,10.657,2.939,.481,.488],
    [.086,10.109,3.042,.451,.432],[.522,9.751,3.181,.391,.382],
    [1.081,9.703,3.224,.347,.358],[1.602,9.863,3.288,.318,.344],
    [1.836,10.233,3.29,.284,.301],[1.739,10.632,3.233,.276,.353],
    [1.456,10.821,3.127,.328,.364],
  ],(k,t)=>tint(k===1||k===8||k===12?brass:bronze,1.33+.281*sin(t*TAU*4)),16)
  for(let i=2;i<trunk.length;i++){
    const ring=trunk[i]
    d.chain(ring.slice(0,9),i%3===1?.049:.024,i%3===1?brass:clay,'metal',5)
  }
  for(const j of sides){
    const x=j*1.616
    // Sockets sit in their own deep shadow under the brow. The long
    // hammered tusks rise away from the wooden cheek pieces.
    d.ball(x,14.277,2.254,.619,.302,.184,dark,'metal',11)
    d.ball(x,14.257,2.39,.334,.114,.082,celadon,'diffuser',9)
    d.ball(x,14.248,2.477,.08,.116,.054,blue,'metal',8)
    const brow=[[.974,14.59,2.484],[1.424,14.778,2.501],[1.846,14.771,2.377],[2.293,14.439,2.164],[2.61,14.427,1.857]]
    d.chain(brow.map(([u,v,z])=>[u*j,v,z]),.113,brass,'metal',7)
    const tusk=[[1.302,13.342,2.163,.319],[1.407,12.95,2.496,.391],[1.496,12.481,2.849,.35],
      [1.793,11.923,3.031,.299],[2.265,11.553,3.184,.229],[2.781,11.429,3.237,.192],
      [3.214,11.512,3.26,.156],[3.633,11.818,3.182,.118],[3.969,12.238,3.14,.068],[4.229,12.872,3.012,.014]]
    const rings=cast(d,tusk.map(([u,y,z,r])=>[j*u,y,z,r]),(k,t)=>tint(k<3?topaz:ivory,.634+.421*sin(t*TAU)),12,'diffuser')
    for(let k=1;k<=2;k++)d.chain([...rings[k],rings[k][0]],.064,bronze,'metal',6)
    for(let k=0;k<=3;k++){
      const u=j*(2.482-.241*k)
      d.ball(u,13.957-k*.412,1.928+k*.243,.161,.148,.103,k%2?topaz:turquoise,'diffuser',7)
    }
    const edge=face[3][j<0?8:2]
    strip(d,edge,[j*1.376,15.041,2.397],topaz,.098)
    strip(d,[j*1.376,15.041,2.397],[0,14.371,2.975],brass,.104)
    glow(ctx,d,j*2.046,14.461,2.746,topaz,4.317,5.667,1.28,.201)
  }
  for(let k=-3;k<=3;k++){
    const x=k*.586,v=17.527+1.603*(1-Math.abs(k)*.31)
    const a=[x*.59,15.125+Math.abs(k)*.339,2.731],b=[x-.523,v-.957,2.058],c=[x,v,1.866],e=[x+.524,v-.957,2.058]
    const t=[x*.894,v-1.482,2.963]
    d.face([a,e,t],k%2?cinnabar:amberGold,'diffuser')
    d.face([a,t,b],k%2?sand:clay,'metal')
    d.face([e,c,t],brass,'metal')
    d.face([t,c,b],topaz,'diffuser')
    d.chain([a,b,c,e,a],.048,brass,'metal',6)
    d.ball(x,v,1.866,.086,.103,.092,pearl,'lamp',7)
  }
  prism(d,0,15.936,2.914,.664,1.18,brass,turquoise)
  prism(d,0,14.31,2.967,.251,.474,sand,pearl)
  glow(ctx,d,0,15.938,3.252,turquoise,5.917,0,1,.338)
  glow(ctx,d,0,11.064,4.317,sand,5.747,9.217,2.961,.221)
}
const amberGold=0xf18729

function towers(ctx,d) {
  for(const j of sides){
    const x=9.557*j
    d.block(x,8.714,-.646,2.512,8.568,3.893,aubergine,'metal',.192)
    for(let i=0;i<4;i++){
      const w=2.936-.401*i,y=16.589+.551*i
      d.block(x,y,-.212,w,.484,w,cinnabar,'metal',.149)
      d.block(x,y+.424,-.212,w+.121,.111,w+.12,topaz,'diffuser',.08)
    }
    d.column(x,18.819,-.212,.838,1.378,brass,'metal',.147,8)
    d.column(x,20.195,-.212,.164,.906,topaz,'diffuser',.036,8)
    for(let i=-2;i<=2;i++){
      const u=x+i*.449,h=6.724-i*i*.438
      d.block(u,9.393,1.31,.291,h,.402,brass,'metal')
      d.block(u,9.598,1.529,.113,h-.316,.083,i%2?flame:topaz,'diffuser')
    }
    opal(ctx,d,x,7.446,1.041,2.461,.433,coral,1.2)
    d.block(x,6.06,.47,.237,3.411,1.429,brass,'metal')
    for(let k=0;k<4;k++){
      const u=j*(4.187+k*.966),v=10.99+k*1.513
      strip(d,[u,v,-.114],[u,v,1.661],bronze,.056)
      garland(d,[u,v,1.638],[u,9.809-k*.161,1.649],.089,.023,brass,'metal',4)
      opal(ctx,d,u,9.527-k*.171,1.639,.477,.154,k%2?pearl:coral,0)
    }
  }
  for(let i=-8;i<=8;i++){
    const x=i*.924,h=8.412+.641*(8-Math.abs(i))
    d.block(x,9.124,-.362,.889,h,1.082,aubergine,'metal',.072)
    d.panel(x,9.386,.192,.282,h-.47,i%2?cinnabar:clay,'diffuser')
    d.block(x,8.996+h,.105,.949,.317,.398,bronze,'metal')
    d.block(x,9.248+h,.174,.775,.114,.325,topaz,'diffuser')
  }
}

function arcade(ctx,d) {
  // Bring the name clear of the works' steel lintel. The original enamel
  // sits behind that member and has a dark horizontal gap at eye level.
  d.block(0,6.811,.536,11.031,1.892,.157,aubergine,'metal',.043)
  enamel(d,'CARAVAN',0,6.969,.629,10.048,1.528,pearl)
  for(const [z,r,h,c,m] of [[.392,.075,4.972,topaz,'diffuser'],[.428,.128,5.172,bronze,'metal'],[.426,.073,5.42,flame,'diffuser']])
    arc(d,0,1.686,z,8.481,h,r,c,m,32)
  for(const j of sides){
    poster(d,j<0?'desert':'tusks',j*9.568,2.235,.319,1.532)
    sign(d,j<0?'FIRST CLASS':'LUGGAGE',j*9.573,4.779,.341,1.994,.531,aubergine)
    for(let k=0;k<4;k++){
      const x=j*(7.841-k*1.417),y=1.467+5.082*Math.sqrt(1-(x/8.32)**2)
      strip(d,[x,y,-1.041],[x,y-1.208,-1.044],bronze,.034)
      opal(ctx,d,x,y-1.562,-1.044,.598,.196,k%2?topaz:pearl,k===1?1.92:0)
    }
    for(let k=0;k<4;k++){
      const x=(6.154+k*.541)*j
      d.block(x,6.969,.504,.228,1.383,.084,cinnabar,'metal')
      prism(d,x,7.633,.553,.194,.586,brass,k%2?topaz:pearl)
    }
  }
  for(const y of [6.691,8.706]){
    d.block(0,y,.511,11.37,.17,.317,bronze,'metal')
    bulbs(d,0,y+.092,.677,10.91,36,pearl,.061)
  }
  for(const j of sides){
    strip(d,[j*5.534,6.834,.482],[j*5.534,8.879,.482],topaz,.083,true)
    glow(ctx,d,j*3.571,7.467,.689,flame,6.362,8.753,1.646,.22)
  }
}

export function caravan(ctx,d) {
  towers(ctx,d)
  elephant(ctx,d)
  arcade(ctx,d)
  ctx.nav.air(72,9.142,-177.131,8.742,10.559,3.916)
  ctx.nav.air(72,8.976,-178.284,21.6,8.384,1.828)
  for(const j of sides)ctx.nav.air(72+j*9.594,16.847,-178.918,2.338,3.867,2.391)
}
