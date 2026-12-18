import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, tint, rounded } from './draft.js'
import { print } from './lanewaysInk.js'
import { obstacle, shadow } from './lanewaysTrade.js'
import { lateSet, curtain } from './lanewaysSet.js'

const pair=[-1,1], ink=0x0c0b19, slate=0x282337, green=0x1d4546
const wine=0x510923,ox=0x7c1328,red=0xaa2534,damask=0x571b29,pine=0x452329
const gold=0xc28d5c,brass=0x89604a,ivory=0xffcf95,silk=0xe6935d,cream=0xffedbf
const origin=[-9.825,.444,-48.6]
const pinX=-7.252,pinZ=-48.6
const clamp=v=>Math.max(0,Math.min(1,v))
const angle=(side,t)=>t*(-side*1.589)+(1-t)*(side>0?.016:-.312)

// The panels on either side of a leaf coincide when viewed edge-on.
// A raw satin bevel, a rimmed reveal and a pair of pulls give it thickness.
function leaf(d,side,interior=false){
  const mid=-.535*side
  d.block(mid,0,0,1.076,2.267,.097,wine,'metal',.019)
  for(const face of interior?pair:[1])d.at(mid,0,0,face>0?0:Math.PI,()=>{
    d.panel(0,.19,.053,.891,.638,0x2d1023,'metal')
    d.panel(0,.219,.061,.831,.567,0x72152a,'metal')
    print(d,'shutters',0,.96,.057,.83,1.088,face>0?0xff927c:0x909ece)
    for(const t of pair)d.block(t*.437,.11,.059,.037,2.048,.029,brass,'metal')
    const u=-side*face*.304
    // Brass pull on fluted escutcheons and a little pierced ruby spy grille.
    for(const y of [.906,1.304]){
      d.rod([u,y,.07],[u,y,.095],.071,brass,'metal',8,.063,true)
      d.rod([u,y,.095],[u,y,.145],.034,gold,'metal',8,.023,true)
    }
    d.rod([u,.868,.141],[u,1.342,.141],.025,gold,'metal',8,.025,true)
    d.rod([u,.952,.141],[u,1.26,.141],.029,pine,'metal',8)
    for(const y of [.948,1.26])d.rod([u,y,.141],[u,y+.009,.141],.033,ivory,'metal',8,.033,true)
    const jewel=(j,r,z)=>[.184*r*cos(j*HALF),1.593+.317*r*sin(j*HALF),z]
    for(let j=0;j<4;j++){
      d.face([jewel(j,1,.079),jewel(j+1,1,.079),jewel(0,0,.079)],ink,'metal')
      d.face([jewel(j,.71,.083),jewel(j+1,.71,.083),jewel(0,0,.095)],
        [0x912439,0xcf343d,0xff874a,0xb32733][j],'lamp')
      for(const r of [.744,1])d.rod(jewel(j,r,.088),jewel(j+1,r,.088),.009,r===1?gold:brass,'metal',5)
    }
    for(let i=-1;i<=1;i++){
      const span=i===0?.238:.126
      d.rod([i*.064,1.593-span,.101],[i*.064,1.593+span,.101],.009,brass,'metal',4)
    }
    for(const y of [.09,.849,2.083])d.block(0,y,.059,.938,.048,.044,brass,'metal')
    if(side<0&&face>0)print(d,'back',0,.477,.068,.674,.223,0xf3b166)
  })
}

// At street distance these three index ranges are part of the original
// courtyard batch. The last plate is the strip of amber between the doors.
// When the latch moves, trim those ranges and draw the leaves at their pins.
export function closedEntrance(d){
  const spans=[]
  for(const key of ['metal','print','lamp'])spans.push([d.materials[key],d.batch(key).i.length])
  d.at(-7.5,0,-.6,HALF,()=>{
    d.panel(0,.348,.203,2.237,2.348,0x9d1320,'lamp')
    d.panel(.018,.361,.206,.174,2.212,0xff7e2c,'lamp')
    for(const side of pair)d.at(1.157*side,.346,.248,angle(side,0),()=>leaf(d,side))
  })
  return spans
}

// Test the swept capsule in hinge space. The narrow brass reveal stays
// solid to the camera even when the visitor is running past the doorway.
export function rubyPassage(x,z,r,y,doors){
  if(x< -7.5+r) {
    if(x<=-12.15+r || z<=-54+r || z>=-42.5-r || y+r>3.573)return false
    if(r<.21&&y<.444+r)return false
  }
  if(x< -8.61-r || x> -6.43 || Math.abs(z-pinZ)>1.419+r)return true
  if(y-r>2.746)return true
  const v=x-pinX
  for(const p of doors) {
    const u=pinZ-z-p.side*1.157
    if(Math.abs(u*p.s+v*p.c)<r+.123 && Math.abs(u*p.c-v*p.s+p.side*.535)<r+.538)return false
  }
  return true
}

export function rubyStage(ctx,root,mats,trade,closed) {
  const room=new THREE.Group()
  room.name='The Ruby • artists’ lounge'
  room.visible=false
  root.add(room)
  ctx.reflectionLimits.push({mesh:room})
  const ranges=closed.map(([mat,n])=>[trade.children.find(o=>o.material===mat).geometry,n])
  const doors=pair.map(side=>{
    const draft=new Draft(mats,'The Ruby • swing door')
    leaf(draft,side,true)
    const mesh=draft.finish(room)
    mesh.position.set(pinX,.466,pinZ-side*1.157)
    return {side,mesh,c:cos(angle(side,0)),s:sin(angle(side,0))}
  })
  const d=new Draft({...mats,bill:bill(ctx)},'The Ruby • hush before the set')
  d.at(...origin,0,()=>{
    interior(ctx,d)
    curtain(ctx,d)
  })
  d.finish(room)
  const perform=lateSet(ctx,room,mats,origin)
  const disc=new Draft(mats,'The Ruby • shellac')
  record(disc)
  const vinyl=disc.finish(room)
  vinyl.position.set(-11.354,1.697,-48.131)
  const lights=[
    {x:-10.02,y:2.829,z:-49.286,color:0xff9451,radius:4.516,power:1.183},
    {x:-9.778,y:2.69,z:-52.622,color:0xff733d,radius:3.142,power:1.588},
    {x:-9.838,y:2.071,z:-44.296,color:0xff5e45,radius:3.279,power:1.459}
  ]
  for(const l of lights){l.strength=0;ctx.lights.push(l)}
  let phase=0
  root.userData.open=0
  ctx.updates.push((dt,t,people)=>{
    const p=people?.hero?.position
    let near=false
    if(p&&p.y<1&&p.x< -4.973&&p.x> -12.4){
      const across=Math.abs(p.z-pinZ)
      near=p.x< -7.49 ? across<6.17 : across<1.622
    }
    if(!phase&&!near)return
    // Once past the latch, allow room for the camera to leave the vestibule.
    const eye=ctx.camera.position
    const hold=phase>0&&eye.y<3.61&&eye.x> -12.4&&eye.x< -6.25&&Math.abs(eye.z-pinZ)<5.93
    phase=clamp(phase+dt*(near||hold?2.841:-1.729))
    const open=phase*phase*(3-2*phase)
    if(open!==root.userData.open){
      root.userData.open=open
      if(room.visible!==(phase>0)){
        room.visible=phase>0
        for(const [g,n] of ranges)g.setDrawRange(0,room.visible?n:Infinity)
      }
      for(const p of doors){
        const a=angle(p.side,open)
        p.c=cos(a);p.s=sin(a)
        p.mesh.rotation.y=HALF+a
      }
      for(const l of lights)l.strength=l.power*open
    }
    if(!phase)return
    vinyl.rotation.y=-t*TAU*78/60
    perform(t,dt)
  })
  return doors
}

function interior(ctx,d){
  salon(ctx,d)
  booth(ctx,d)
  cupboard(ctx,d)
  vestibule(ctx,d)
}

// The parquet gets one tone per strip with a softer pool of light at each
// pendant. Shade the four corners in linear space, including under the bar.
function boards(d){
  const tile=d.batch('dark')
  for(let i=0;i<27;i++)for(let j=0;j<17;j++){
    const x0=(i/27-.5)*4.65,x1=x0+4.65/27-.0034
    const z0=-5.4+j*11.5/17,z1=z0+11.5/17-((i*37+j)%3?.0001:.006)
    const piece=[[x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0]]
    d.face(piece,tint(0x543039,.6+.277*sin(i*51.88+(j/3|0)*32.7)),'dark')
    const rgb=tile.rgb
    piece.forEach(([x,,z],k)=>{
      const a=rgb.length-12+3*k
      const stage=1/(1+.7*x*x+.7*(z+3.41)**2)
      const door=1/(1+(x-1.94)**2+.37*z*z)
      const shade=1/(1+.5*x*x+.52*(z-3.91)**2)
      rgb[a]*=.31+1.41*stage+1.373*door+1.247*shade
      rgb[a+1]*=.39+.886*stage+.244*door+.682*shade
      rgb[a+2]*=.58+.453*stage+.332*door+.5*shade
    })
  }
  d.block(0,-.18,.35,4.614,.178,11.5,ink,'dark')
  d.block(1.396,.004,0,1.864,.009,1.395,wine,'metal')
  for(const s of pair)d.block(1.399,.014,.624*s,1.863,.004,.022,brass,'metal')
  const rug=(x,z,h,col)=>d.face([[-x,.009,z+h], [x,.009,z+h],[x,.009,z-h],[-x,.009,z-h]],col,'dark')
  rug(.833,-.716,2.492,0x521526)
  for(const s of pair){
    d.block(.739*s,.011,-.716,.032,.004,4.857,0x925048,'dark')
    d.block(0,.011,-.716+s*2.389,1.47,.004,.031,0x925048,'dark')
  }
  for(let j=0;j<5;j++){
    const z=-2.564+j*.921
    for(const r of [.379,.293,.099]){
      const a=(x,v)=>[x*r,.018,z+v*r]
      d.chain([a(1.26,0),a(0,1),a(-1.26,0),a(0,-1),a(1.26,0)],r>.33?.016:.009,r>.31?0x713035:0x8f4543,'dark',3)
    }
  }
}

function sconce(d,x,y,z){
  d.block(x,y-.29,z,.207,.586,.122,wine,'metal',.035)
  for(let k=-1;k<=1;k++) {
    const h=.391-.097*Math.abs(k)
    d.column(x+k*.074,y-h*.5,z+.108,.039,h,k?silk:ivory,'lamp',.039,7)
  }
  for(const s of pair)d.column(x,y+.202*s,z+.112,.084,.044,gold,'metal',.091,7)
  d.panel(x,y-.783,z+.163,1.58,1.567,0x6c3116,'bloom',[[0,0],[1,0],[1,1],[0,1]])
}

function dado(d,w){
  d.block(0,0,-.018,w,3.148,.039,pine,'metal')
  d.block(0,.082,.038,w-.026,.841,.082,0x331425,'metal')
  for(const y of [.076,.169,.886,.965,2.691,2.754,2.932])
    d.block(0,y,.046,w+.026,y===2.691?.063:y>.97?.071:.039,.123,y===.169||y===.965||y===2.754?brass:slate,'metal')
  const n=Math.round(w/.799)
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    d.panel(u,.23,.083,w/n-.091,.589,damask,'metal')
    d.panel(u,.246,.086,w/n-.143,.544,0x30121c,'metal')
    d.block(u-w/(2*n),1.003,.044,.031,1.639,.066,brass,'metal')
    d.panel(u,1.031,.033,w/n-.109,1.592,damask,'metal')
  }
}

function shade(d,x,y,z,r=.177){
  d.column(x,y,z,r*.643,.034,brass,'metal',r*.534,12)
  d.column(x,y+.025,z,.021,.248,gold,'metal',.014,8)
  d.column(x,y+.277,z,r,.17,ivory,'lamp',r*.631,14)
  for(const h of [.271,.446]){
    const m=h<.4?r:r*.637
    d.column(x,y+h,z,m,.013,brass,'metal',m,14)
  }
  for(let j=0;j<7;j++){
    const c=r*cos(j*TAU/7),s=r*sin(j*TAU/7)
    d.rod([x+c,y+.284,z+s],[x+c*.649,y+.448,z+s*.649],.0044,brass,'metal',4)
  }
  d.ball(x,y+.456,z,.019,.031,.019,gold,'metal',7)
}

function salon(ctx,d){
  boards(d)
  d.block(0,3.104,.35,4.72,.106,11.586,ink,'metal')
  d.at(-2.324,0,.35,HALF,()=>dado(d,11.5))
  d.at(0,0,6.096,Math.PI,()=>dado(d,4.575))
  for(const s of pair){
    const a=1.128*s,b=s<0?-5.4:6.1
    // Keep the dark backing behind the shop brick and brass door casing.
    d.at(2.278,0,(a+b)*.5,-HALF,()=>dado(d,Math.abs(b-a)))
    d.block(2.244,0,1.183*s,.197,2.385,.118,brass,'metal',.013)
    obstacle(ctx,d,2.241,1.178*s,.203,.207,2.406)
    d.block(2.128*s,2.896,.35,.409,.224,11.52,slate,'metal')
    d.block(1.898*s,2.887,.35,.043,.061,11.51,brass,'metal')
    d.block(2.113*s,2.868,.35,.058,.017,11.432,0xc56537,'lamp')
    for(const x of [.645,.69,1.686])d.block(x*s,3.031,.35,.033,.079,11.432,x>.65?brass:slate,'metal')
    obstacle(ctx,d,2.312,(a+b)*.5,.199,Math.abs(b-a),3.219)
  }
  obstacle(ctx,d,-2.312,.35,.199,11.538,3.219)
  obstacle(ctx,d,0,6.055,4.655,.214,3.219)
  d.block(2.263,2.263,0,.131,.826,2.286,pine,'metal')
  d.block(2.153,2.252,0,.217,.142,2.587,brass,'metal',.041)
  for(const z of [-2.869,.388,3.847]){
    d.block(0,2.996,z,3.982,.116,.183,slate,'metal')
    d.block(0,2.984,z,3.97,.027,.041,brass,'metal')
    d.column(0,2.856,z,.097,.133,brass,'metal',.266,14)
    d.column(0,2.791,z,.488,.113,gold,'metal',.422,20)
    d.column(0,2.701,z,.427,.105,0xffba74,'lamp',.463,20)
    d.column(0,2.582,z,.299,.116,ivory,'lamp',.384,20)
    d.column(0,2.55,z,.247,.041,brass,'metal',.317,20)
    d.column(0,2.513,z,.139,.047,cream,'lamp',.203,16)
    d.ring(0,2.689,z,.42,.021,brass,'metal',20)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      d.rod([.299*cos(a),2.571,z+.299*sin(a)],[.471*cos(a),2.794,z+.471*sin(a)],.015,brass,'metal',4)
    }
    obstacle(ctx,d,0,z,.941,.941,.539,2.485,true)
  }
  obstacle(ctx,d,0,.35,4.65,11.5,.458,2.854)
  for(const s of pair){
    d.at(2.22,0,s<0?-2.298:2.561,-HALF,()=>{
      d.block(0,1.038,0,1.906,1.584,.078,ink,'metal')
      print(d,'velvet',0,1.069,.045,1.81,1.565,0xab7188)
      for(let i=-1;i<=1;i++)d.block(.9*i,1.05,.061,.036,1.544,.06,brass,'metal')
      for(const h of [1.053,1.739,2.598])d.block(0,h,.071,1.902,.067,.136,gold,'metal')
      obstacle(ctx,d,0,.051,1.966,.177,1.763,.963)
    })
  }
}

// The upholstered horseshoe is one continuous run with raised welts.
// Each part has its own footprint so a guest can reach either side table.
function booth(ctx,d){
  obstacle(ctx,d,0,5.544,4.483,1.082,1.166)
  obstacle(ctx,d,0,4.221,.439,.62,.805)
  const point=(a,r,y)=>[sin(a)*r,y,4.063+cos(a)*r*.815]
  for(let j=0;j<24;j++){
    const a=(j/12-1)*1.947,b=((j+1)/12-1)*1.947
    const stitch=(r,h,t,k,c,kind='metal')=>{
      const p=point(a,r,h),q=point(b,r,h),m=point(b,t,k),n=point(a,t,k)
      d.face([q,p,n,m],c,kind)
    }
    const shade=j%2?wine:ox
    stitch(1.298,.027,1.298,.293,pine)
    stitch(1.286,.046,1.286,.088,brass)
    stitch(1.218,.301,1.206,.412,ox)
    stitch(1.206,.412,1.249,.463,red)
    stitch(1.249,.463,1.809,.461,ox)
    stitch(1.749,.444,1.834,1.079,shade,'velvet')
    stitch(1.834,1.079,1.956,1.169,red)
    stitch(1.956,1.169,2.084,1.151,gold)
    stitch(2.084,1.151,2.084,.018,pine)
    d.rod(point(a,1.738,.471),point(a,1.824,1.082),.009,brass,'metal',4)
    d.rod(point(a,1.82,1.085),point(b,1.82,1.085),.014,gold,'metal',5)
    d.ball(...point((a+b)*.5,1.771,.817),.021,.019,.021,gold,'metal',6)
    if(j%2===0){
      const [x,,z]=point(b,1.612,0)
      obstacle(ctx,d,x,z,.989,.989,1.188,0,true)
    }
    if(j===0||j===23){
      const t=j?b:a,side=j?1:-1
      d.at(...point(t,1.646,0),t-Math.PI/2,()=>{
        d.block(0,.01,0,.893,.574,.158,ox,'metal',.044)
        d.block(0,.571,0,.924,.056,.186,gold,'metal',.066)
        d.block(.31,.529,.027*side,.271,.64,.118,damask,'metal',.04)
      })
    }
  }
  for(const s of pair)d.at(.629*s,0,3.897,0,()=>{
    shadow(d,0,0,.668,.711,.013)
    d.column(0,.013,0,.303,.086,brass,'metal',.157,13)
    d.column(0,.083,0,.067,.564,pine,'metal',.061,10)
    d.column(0,.626,0,.073,.093,gold,'metal',.201,10)
    d.column(0,.704,0,.473,.078,brass,'metal',.481,22)
    d.disc(0,.787,0,.459,.459,0xe3b587,'slab',22)
    d.ring(0,.784,0,.437,.009,brass,'metal',22)
    shade(d,.108*s,.791,.171,.146)
    coupe(d,.196*s,.79,-.143)
    if(s<0)coupe(d,-.106*s,.79,-.078)
    else d.at(-.146,.791,-.092,.34,()=>{
      d.block(0,0,0,.174,.008,.281,0xeab777,'metal')
      for(let i=0;i<5;i++)d.block(0,.009,-.091+i*.039,i===0?.143:.101,.003,.011,damask,'metal')
    })
    obstacle(ctx,d,0,0,.978,.978,.798,0,true)
    obstacle(ctx,d,.108*s,.171,.304,.304,.437,.789,true)
    obstacle(ctx,d,.09*s,-.089,.424,.255,.219,.789)
  })
  d.at(0,0,5.962,Math.PI,()=>{
    for(const s of pair)sconce(d,s*1.634,1.837,0)
    const a=(t,r,z=0)=>[r*cos(t)*1.571,1.466+sin(t)*r,z]
    for(let j=0;j<22;j++){
      const start=j*Math.PI/22,end=(j+1)*Math.PI/22
      d.face([a(start,0),a(start,.928),a(end,.928)],j%2?0x81313f:0x561635,'metal')
      for(const radius of [.71,.849,.933])d.rod(a(start,radius,.027),a(end,radius,.027),radius>.9?.017:.009,gold,'metal',5)
      d.rod(a(start,0,.018),a(start,.93,.018),.009,brass,'metal',4)
    }
    d.block(0,1.29,.063,1.831,.862,.118,ink,'metal',.051)
    print(d,'ruby',0,1.346,.126,1.782,.755)
    for(const s of pair){
      d.block(0,1.691+s*.418,.071,1.894,.029,.142,gold,'metal',.029)
      for(let j=0;j<3;j++)d.block(s*(1.164-.051*j),1.603+j*.097,.047,.383-.078*j,.031,.102,silk,'lamp')
    }
    obstacle(ctx,d,0,.083,3.693,.241,1.583,1.207)
  })
}

function coupe(d,x,y,z){
  d.column(x,y,z,.051,.009,brass,'metal',.041,9)
  d.column(x,y+.006,z,.007,.103,ivory,'metal',.006,7)
  d.column(x,y+.103,z,.013,.05,red,'metal',.058,10)
  d.column(x,y+.149,z,.056,.019,0xe8b78e,'metal',.067,10)
  d.disc(x,y+.169,z,.061,.061,0x933e39,'metal',10)
  d.ring(x,y+.17,z,.066,.003,ivory,'metal',12)
  d.ball(x+.044,y+.174,z,.011,.011,.011,0xf41b25,'metal',7)
}

function record(d){
  d.column(0,0,0,.166,.009,ink,'metal',.166,33)
  for(const r of [.079,.096,.121,.144,.161])d.ring(0,.011,0,r,.0025,slate,'metal',32)
  d.disc(0,.013,0,.057,.057,red,'metal',21)
  d.ring(0,.014,0,.046,.002,ivory,'metal',16)
  d.block(0,.014,.032,.049,.002,.008,cream,'metal')
  d.column(0,.014,0,.006,.024,gold,'metal',.007,7)
  for(const a of [.318,3.516]){
    const p=(u,r)=>[r*cos(u),.012,r*sin(u)]
    d.face([p(a,.066),p(a+.037,.062),p(a+.14,.164),p(a,.164)],0x62485b,'metal')
  }
}

function cupboard(ctx,d){
  d.at(-2.187,0,-.212,HALF,()=>{
    d.block(0,.031,.48,3.884,.918,.916,pine,'metal',.129)
    d.block(0,.916,.522,3.975,.091,1.014,gold,'metal',.114)
    d.block(0,1.004,.522,3.941,.012,1.012,0xefbd83,'slab',.123)
    for(let i=-2;i<=2;i++){
      const x=i*.719
      d.panel(x,.196,.942,.686,.593,ink,'metal')
      d.panel(x,.219,.945,.641,.547,damask,'metal')
      for(const s of pair){
        d.rod([x,.322,.956],[x+s*.238,.477,.956],.008,gold,'metal',4)
        d.rod([x,.654,.956],[x+s*.238,.477,.956],.008,gold,'metal',4)
      }
    }
    for(const y of [.128,.832,.879])d.block(0,y,.938,3.564,.026,.042,brass,'metal')
    d.rod([-1.81,.16,1.119],[1.81,.16,1.119],.033,gold,'metal',8)
    for(const x of [-1.77,-.631,.631,1.77])d.rod([x,.142,.929],[x,.157,1.12],.028,brass,'metal',6)
    obstacle(ctx,d,0,.568,3.966,1.173,1.222)
    d.block(0,1.063,.047,3.738,1.588,.147,ink,'metal',.031)
    for(const s of pair){
      d.block(1.782*s,1.086,.161,.118,1.552,.164,brass,'metal',.034)
      sconce(d,s*1.459,1.993,.156)
      print(d,s>0?'singer':'keys',s*.887,1.204,.132,.72,1.198,0xf4d8c1)
      for(const h of [1.156,2.409])d.block(s*.887,h,.138,.784,.046,.05,gold,'metal')
    }
    d.block(0,1.124,.176,.91,1.38,.13,brass,'metal',.029)
    d.panel(0,1.164,.244,.842,1.29,0xffdea1,'bill',[[.004,.004],[.996,.004],[.996,.996],[.004,.996]])
    d.block(0,2.509,.258,1.143,.091,.264,pine,'metal',.037)
    d.block(0,2.496,.314,.896,.012,.039,ivory,'lamp')
    d.panel(0,1.965,.349,.981,1.133,0x553b1c,'bloom',[[0,0],[1,0],[1,1],[0,1]])
    d.at(-.681,1.016,.658,0,()=>{
      d.block(0,0,0,.604,.196,.523,0x753637,'metal',.041)
      d.block(0,.165,0,.623,.018,.531,brass,'metal',.057)
      d.block(0,.19,0,.553,.019,.499,ink,'metal',.045)
      d.block(0,.071,.261,.238,.055,.019,gold,'metal')
      d.column(0,.204,0,.17,.031,brass,'metal',.168,27)
      d.column(.193,.211,-.152,.033,.083,gold,'metal',.028,7)
      d.chain([[.193,.288,-.151],[.193,.292,.026],[.143,.278,.067],[.103,.272,.077]],.01,ivory,'metal',6)
      d.block(.104,.237,.073,.034,.027,.041,brass,'metal')
    })
    shade(d,1.406,1.019,.61,.189)
    coupe(d,.762,1.019,.639)
    for(let j=0;j<3;j++)d.at(-1.443+.024*j,1.018+j*.023,.538,-.155+.121*j,()=>{
      d.block(0,0,0,.373,.023,.381,j===0?wine:j===1?green:brass,'metal')
      if(j===2){
        d.disc(.044,.025,-.077,.141,.141,ink,'metal',20)
        d.disc(.044,.028,-.077,.041,.041,ox,'metal',12)
      }
    })
    obstacle(ctx,d,0,.232,3.881,.574,1.707,1.049)
    obstacle(ctx,d,-.681,.658,.623,.575,.33,1)
    obstacle(ctx,d,1.406,.61,.386,.386,.486,1,true)
  })
}

// Curved wooden coat tree, a bandleader's coat, two hats and a ticket.
// All three sit against the wall to keep the route to the booth free.
function vestibule(ctx,d){
  d.at(-1.815,0,2.734,HALF,()=>{
    d.column(0,.011,0,.323,.074,pine,'metal',.179,13)
    d.column(0,.062,0,.078,1.947,brass,'metal',.038,10)
    d.ball(0,2.031,0,.063,.077,.063,gold,'metal',8)
    for(let k=0;k<4;k++)d.at(0,0,0,HALF*k,()=>{
      d.chain([[0,.347,0],[.217,.187,0],[.267,.116,0],[.277,.05,0]],.022,brass,'metal',6)
      d.chain([[0,1.652,0],[.16,1.718,0],[.236,1.814,0],[.249,1.893,0]],.021,brass,'metal',6)
      d.ball(.249,1.891,0,.036,.036,.036,gold,'metal',7)
      if(k%2===0){
        const col=k?pine:slate
        d.solid(.27,1.886,0,rounded(.406,.353,.148,4),.021,col,'metal')
        d.column(.269,1.9,0,.122,.121,col,'metal',.107,12)
        d.column(.269,1.907,0,.124,.046,k?ox:ink,'metal',.119,12)
      }
    })
    d.at(.025,.478,.179,-.254,()=>{
      d.solid(0,0,0,rounded(.581,.217,.078,2),1.23,0x47265b,'velvet',.667)
      d.solid(0,1.185,0,rounded(.387,.161,.058,3),.136,slate,'velvet',.622)
      for(const s of pair){
        d.rod([s*.169,1.137,0],[s*.239,.51,.046],.071,slate,'velvet',7,.058,true)
        d.rod([s*.138,1.186,.074],[s*.056,.851,.126],.034,green,'metal',5)
      }
      d.panel(.143,.932,.112,.067,.12,ivory,'metal')
      for(let j=0;j<4;j++)d.ball(0,.359+j*.146,.105,.022,.022,.012,gold,'metal',7)
    })
    obstacle(ctx,d,0,.044,.977,.873,2.189)
    shadow(d,0,0,.527,.541)
  })
  for(const z of [-2.428,1.994,3.563]){
    d.at(-2.195,0,z,HALF,()=>{
      sconce(d,0,1.875,0)
      obstacle(ctx,d,0,.086,.264,.222,.676,1.546)
    })
  }
  d.block(2.303,.004,0,.112,.016,2.248,brass,'metal')
  d.at(2.118,0,0,-HALF,()=>{
    d.block(0,2.411,0,1.861,.293,.112,ink,'metal',.036)
    print(d,'lane',0,2.42,.065,1.461,.263,ivory)
    obstacle(ctx,d,0,0,1.882,.156,.332,2.386)
  })
}

function bill(ctx) {
  let map=null
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=320;c.height=490
    const g=c.getContext('2d')
    g.fillStyle='#210f1b';g.fillRect(0,0,320,490)
    g.strokeStyle='#c59765';g.lineWidth=3
    g.strokeRect(7,7,306,476)
    g.lineWidth=1;g.strokeRect(12,12,296,466)
    const type=(word,y,size,color,style='bold')=>{
      g.textAlign='center'
      g.fillStyle=color
      g.font=style+' '+size+'px Georgia'
      g.fillText(word,160,y,259)
    }
    const ivory='#fee5bb',sepia='#d69e67',red='#ff755b'
    type('T H E    R U B Y',53,24,sepia)
    type('Late Set',128,73,ivory,'italic')
    type('F R O M    1 1 . 4 5',161,16,red)
    for(const y of [187,372]){
      g.fillStyle=sepia;g.fillRect(48,y,224,2)
      g.beginPath();g.moveTo(149,y);g.lineTo(160,y-7);g.lineTo(171,y);g.lineTo(160,y+7);g.fill()
    }
    type('I    /    By the Gilt Pier',231,21,ivory,'italic')
    type('II    /    A Little Later',269,21,ivory,'italic')
    type('III    /    Blue Stairs',307,21,ivory,'italic')
    type('IV    /    Night Kitchen',345,21,ivory,'italic')
    type('Lena Bell',425,42,red,'italic')
    type('S A T U R D A Y     •     2 5 ¢',453,13,sepia)
    map=new THREE.CanvasTexture(c)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    map.name='The Ruby • late set'
  }
  return ctx.ink(0xffffff,{map,vertexColors:true,emissive:.53})
}
