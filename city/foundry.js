import * as THREE from 'three'
import { HALF, TAU, sin, cos } from './draft.js'
import { FoundryDraft, coating, whole } from './foundryCoat.js'
import { yard, crown, flues } from './foundryTops.js'
import { smoke } from './foundrySmoke.js'
import { thirdShift } from './foundryWatch.js'
import { castingFloor } from './foundryFloor.js'

// The casting gallery occupies the south frontage below the retail cornice.
// The eastern centre is set back behind the Lark escape gallery.
const X=-48,Z=96,bay=7.777
const black=0x0a1120,pitch=0x11182a,iron=0x1e2b40,steel=0x364b60
const wood=0x542d2c,rust=0x843e2f,copper=0x97573b,polish=0xc58853
const brick=0xefdfd9, warm=0xffc371,cream=0xffe7a5

function bar(d,a,b,c,e,z,w,color=iron,kind='metal'){
  const k=.5*w/Math.hypot(c-a,e-b),u=k*(b-e),v=k*(c-a)
  d.face([[a-u,b-v,z],[c-u,e-v,z],[c+u,e+v,z],[a+u,b+v,z]],color,kind)
}

function arm(d,x,y,z,r) {
  // The lamps over the painted name have an elbow and a spun shade.
  d.chain([[x,y,z],[x,y+.191,z+.17],[x,y+.191,z+r-.09],[x,y+.069,z+r]],.039,iron,'metal',5)
  d.column(x,y-.078,z+r,.236,.163,pitch,'metal',.084,10)
  d.column(x,y-.097,z+r,.241,.037,copper,'copper',.241,10)
  d.column(x,y-.153,z+r,.156,.057,cream,'bulb',.22,10)
}

function machine(d,x,y,z,r) {
  // The large wheel is behind the glazing. Actual radial webs and the
  // eccentric drive pin travel together in the local plane of the glass.
  const metal=0x3b242b
  const pt=(k,a)=>[x+sin(a)*k,y+cos(a)*k,z]
  const face=(p,c)=>d.face(p,c,'wheel',p.map(([u,v])=>[u-x,v-y]))
  for(let i=0;i<32;i++) {
    const a=TAU*i/32,b=TAU*(i+1)/32
    face([pt(r-.137,a),pt(r-.137,b),pt(r,b),pt(r,a)],metal)
    if(i%4===0)face([pt(.131,a-.271),pt(.131,a+.271),pt(r-.1,a+.051),pt(r-.1,a-.051)],metal)
  }
  const bolt=(u,v,k,n,c,out=.008)=>face(Array.from({length:n},(_,i)=>[u+k*cos(i*TAU/n),v+k*sin(i*TAU/n),z+out]),c)
  bolt(x,y,.237,14,metal)
  bolt(x+r*.69,y,.157,9,0x562f2a)
  bolt(x+r*.69,y,.062,8,polish,.022)
  d.panel(x,y-.064,z+.034,r*2.248,.139,coal,'iron')
  for(const s of [-1,1])bar(d,x+s*.725,y-r-.113,x,y,z+.051,.147,metal)
}

const coal=0x2a1a29
function hoist(d,x,y,z) {
  // The vertex shader derives the travel axis from each face normal, so
  // both braces must face the same way as the bail and bucket. The straps
  // sit on the outer wall, and the lip stands proud of the straps.
  const part=(p,out,c=coal)=>d.face(p.map(([u,v])=>[x+u,y+v,z+out]),c,'carrier')
  for(const s of [-1,1]) {
    const t=s*.349
    part([[t-.019,.419],[t+.019,.419],[t+.019,2.179],[t-.019,2.179]],-.017)
    const brace=[[t,.64],[t+.054*s,.63],[s*.811,.079],[s*.742,.086]]
    part(s===1?brace.reverse():brace,.017)
  }
  part([[-.529,-.876],[.539,-.876],[.871,.114],[-.86,.114]],0,0x45232a)
  part([[-.96,.061],[.94,.061],[.94,.203],[-.96,.203]],.031)
  part([[-.68,-.396],[.693,-.396],[.731,-.301],[-.716,-.301]],.013)
  part([[-.719,.15],[.761,.15],[.761,.187],[-.719,.187]],.044,warm)
}

function arch(d,id,side){
  const x=id*bay,r=3.051,bottom=9.757,spring=14.221,top=spring+r
  const cold=side===2?id===1:side===3?id!==0:side===1?id===1:false
  const shutter=(side===0&&id===-1)||(side===3&&id===1)
  const kind=cold?'shade':'glow'
  const central=side===1&&!id
  const plate=shutter?0xff9c66:cold?0xb5cced:central?0xffdaaa:id===1?0xffbc84:0xffddb2
  const at=(k,a,z)=>[x+k*sin(a),spring+k*cos(a),z]
  const uv=p=>p.map(([u,v])=>[.5+(u-x)/(2*r),(v-bottom)/(top-bottom)])
  // A recessed rectangular light and a semicircular fan share one plate.
  const p=[[x-r,bottom,-.54],[x+r,bottom,-.54],[x+r,spring,-.54],[x-r,spring,-.54]]
  d.face(p,plate,shutter?'shutter':kind,shutter?whole:uv(p))
  const fan=Array.from({length:21},(_,i)=>at(r,HALF-i*Math.PI/20,-.54))
  d.face(fan,plate,kind,uv(fan))
  const segments=20
  for(let j=0;j<segments;j++){
    const a=-HALF+j*Math.PI/segments,b=a+Math.PI/segments
    const start=at(r,a,0),end=at(r,b,0)
    d.face([start,end,[end[0],18.711,0],[start[0],18.711,0]],brick,'brick')
    d.face([at(r,a,-.552),at(r,b,-.552),end,start],0x713935,'metal')
    const h=j===9||j===10?.487:.303
    const t=j===9||j===10?.183:.136
    const a1=a+.0037,b1=b-.0037
    const light=j%3===2?0x833c39:0x723737
    d.face([at(r,a1,t),at(r,b1,t),at(r+h,b1,t),at(r+h,a1,t)],light,'copper')
    d.face([at(r+h,a1,t),at(r+h,b1,t),at(r+h,b1,0),at(r+h,a1,0)],wood,'metal')
    d.face([at(r-.076,a,-.043),at(r-.076,b,-.043),at(r,b,-.043),at(r,a,-.043)],copper,'copper')
    d.face([at(r-1.114,a,-.114),at(r-1.114,b,-.114),at(r-1.024,b,-.114),at(r-1.024,a,-.114)],pitch,'metal')
    if(j%2===0&&j>0){
      const q=at(r,a,0)
      bar(d,x,spring,q[0],q[1],-.107,.082,pitch)
    }
  }
  for(const s of [-1,1]){
    const u=x+s*r
    d.face([[u,bottom,-.566],[u,bottom,0],[u,spring,0],[u,spring,-.566]],rust,'copper')
    d.block(x+s*(r+.142),bottom,.051,.275,spring-bottom,.117,0xb58d76,'brick')
    d.block(x+s*(r+.116),spring-.131,.073,.558,.192,.291,steel,'metal')
    d.block(x+s*(r+.116),spring+.04,.139,.591,.057,.169,copper,'copper')
    d.block(x+s*(r-.069),bottom,-.092,.133,spring-bottom,.108,pitch,'metal')
  }
  if(!shutter) {
    for(let j=-3;j<=3;j++){
      const u=x+r*j/4
      d.panel(u,bottom,-.11,j%2?.059:.114,spring-bottom,black,'metal')
    }
    for(let j=1;j<=3;j++)d.panel(x,bottom+(spring-bottom)*j/4,-.128,2*r,.067,iron,'metal')
  }
  d.block(x,spring-.123,-.16,r*2+.088,.183,.321,pitch,'metal')
  d.block(x,spring+.018,.01,2*r,.044,.069,rust,'copper')
  d.block(x,bottom-.106,-.176,r*2+.412,.181,.793,steel,'metal')
  if((side===1&&id===-1)||(side===0&&id===1)||(side===2&&id===0))
    machine(d,x+.222,11.791,-.306,1.678)
  if((side===0||side===1)&&id===0)hoist(d,x,12.221,-.284)
}

function elevation(d,side) {
  const east=side===1,dist=east?12.664:12.891
  const south=side===0
  d.at(0,0,0,side*HALF,()=>d.at(0,0,dist,0,()=>{
    d.panel(0,8.383,0,23.622,1.374,brick,'brick')
    for(const i of [-1,0,1])arch(d,i,side)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*bay
      const w=j===0||j===3?1.177:1.638
      d.block(x,9.643+.039*(side%2),-.33,w,9.071,.711,brick,'brick')
      d.block(x,9.638,.028,.731,8.813,.237,0xbfb0ac,'brick')
      d.block(x,9.623,.026,.893,.489,.351,steel,'metal')
      d.block(x,17.814,.066,.871,.588,.283,0xd7a77d,'brick')
      d.block(x,18.386,.052,1.182,.217,.315,iron,'metal')
    }
    d.panel(0,18.683,0,23.622,11.317,brick,'brick')
    for(const h of [9.427,18.551,23.869,28.969]){
      d.block(0,h-.044,-.119,23.953,.204,.574,pitch,'metal')
      d.block(0,h+.143,.122,23.991,.071,.19,steel,'metal')
    }
    // A scarred ghost sign on the south wall. Two narrow apprentice
    // galleries face the station without intruding into the iron escape.
    if(south||side===2){
      d.panel(0,18.813,.029,22.691,4.991,south?0xffffff:0xdabc9e,'painted',whole)
      for(const q of [-1,0,1])arm(d,q*bay,23.953,.163,.961)
    }else{
      for(const q of [-1,0,1]){
        const u=q*bay
        if(q<0)d.panel(u,19.959,.031,7.227,2.427,0xffefcb,'company',whole)
        else{
          d.panel(u,19.414,.033,5.687,3.542,0xdc9269,'lights',whole)
          d.block(u,19.244,.019,6.128,.187,.367,iron,'metal')
          for(const s of [-1,1])d.block(u+s*2.921,19.368,.056,.142,3.673,.233,black,'metal')
        }
      }
    }
    for(const q of [-1,0,1]){
      const u=q*bay
      const tint=q%2?0xf9b78d:0xbaa4a2
      d.panel(u,24.781,.014,6.219,3.338,tint,'lights',whole)
      for(const x of [-3.192,-1.037,1.037,3.192])d.block(u+x,24.692,.049,.146,3.571,.168,iron,'metal')
      d.block(u,24.617,.071,6.808,.163,.272,steel,'metal')
      for(const x of [-3.691,3.691])d.block(u+x,24.111,.083,.387,5.011,.143,0xd4a798,'brick')
    }
    d.block(0,29.471,-.022,24.124,.557,.448,pitch,'metal')
    // Return the face of the recessed glass to the existing sockets for
    // the fire escape. Stay behind its 13 m mounting plane throughout.
    if(east)for(let j=0;j<=4;j++){
      const y=15.175+3.342*j
      d.block(-1.12,y-.187,-.068,5.729,.228,.791,pitch,'metal')
      for(const s of [-1,1])
        d.block(-1.12+s*2.418,y-.935,-.126,.356,.846,.886,steel,'metal')
    }
  }))
}

function balcony(d,side){
  const dist=side===1?12.664:12.891
  const y=9.56,reach=side===1?.974:1.217
  d.at(0,0,0,side*HALF,()=>d.at(0,y,dist,0,()=>{
    d.block(0,-.11,reach*.5,23.467,.193,reach+.046,iron,'metal')
    d.block(0,-.151,reach,23.468,.266,.125,pitch,'metal')
    d.block(0,.042,reach+.061,23.496,.042,.056,copper,'copper')
    for(const h of [.474,1.063])d.block(0,h,reach,23.361,.057,.055,h>.7?copper:iron,'copper')
    for(let j=-10;j<=10;j++){
      const x=j*1.162
      d.block(x,.041,reach,.069,1.072,.066,steel,'metal')
      if(j%2===0){
        d.rod([x,-.774,.089],[x,-.167,reach],.064,pitch,'metal',4)
        d.rod([x,-.193,.089],[x,-.174,reach],.062,iron,'metal',4)
      }
      if(j<10&&side!==2)bar(d,x,.122,x+1.162,.906,reach,.042,iron)
    }
  }))
}

function mainHall(d){
  d.block(0,8.426,0,21.52,21.574,21.52,black,'metal')
  d.block(0,29.568,0,26.412,.552,26.386,iron,'metal',1.286)
  d.block(0,30.051,0,26.591,.121,26.556,steel,'metal',1.244)
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=12.002*sx,z=12.002*sz
    d.block(x,8.451,z,1.982,21.324,1.981,0xc58b71,'brick',.624)
    d.block(x,17.811,z,2.141,.346,2.141,iron,'metal',.427)
    d.block(x,23.866,z,2.146,.261,2.146,steel,'metal',.426)
    d.block(x,28.787,z,2.181,1.217,2.181,0x945548,'brick',.489)
    d.block(x,29.813,z,2.406,.416,2.409,steel,'metal',.427)
    for(const [x,z] of [[11.763,13.204],[13.204,11.763]]){
      d.column(x*sx,8.431,z*sz,.171,21.569,iron,'metal',.171,9)
      for(const h of [9.287,14.263,18.419,23.672,28.199])
        d.column(x*sx,h,z*sz,.227,.124,copper,'copper',.227,7,0,false)
    }
  }
}

function services(d,side) {
  // Exposed live-steam mains and return bends at the south loading bay.
  d.at(0,0,0,side*HALF,()=>d.at(0,0,side===1?12.664:12.891,0,()=>{
    const x=side===1?-11.217:side===3?3.93:11.246
    for(let j=0;j<2;j++){
      const u=x+(side===1?1:-1)*j*.318,v=.422+j*.179
      const r=j?.084:.133
      const y=side===1?12.213:10.849
      d.chain([[u,y,.012],[u,y,v-.18],[u,y+.18,v],[u,27.718,v],
        [u,27.947,v-.11],[u,28.068,v-.28],[u,28.068,0]],r,j?copper:steel,'copper',8)
      for(let k=y+.577;k<27.7;k+=2.41){
        d.column(u,k,v,r*1.365,.116,iron,'metal',r*1.365,6,0,false)
        d.column(u,k+.047,v,r*1.391,.041,polish,'copper',r*1.391,6,0,false)
      }
    }
  }))
  balcony(d,side)
}

// At rooftop distances only the lit bays and the painted wall carry.
// Keep their exact spacing on the low-detail version of each face.
function distantHall(d){
  d.block(0,8.383,0,25.743,21.781,25.738,0xbc8576,'brick',.93)
  d.block(0,29.572,0,26.433,.619,26.4,steel,'metal',1.021)
  for(let side=0;side<4;side++)d.at(0,0,0,side*HALF,()=>{
    for(let i=-1;i<=1;i++){
      const x=i*bay,r=3.01,y=14.229
      const p=[[x-r,9.81,12.917],[x+r,9.81,12.917]]
      for(let k=0;k<=8;k++)p.push([x+r*cos(k*Math.PI/8),y+r*sin(k*Math.PI/8),12.917])
      const dark=side===2?i===1:side===3?i!==0:side===1?i===1:false
      d.face(p,dark?0x8e939d:0xd89976,dark?'shade':'glow',
        p.map(([u,v])=>[.5+(u-x)/(r*2),(v-9.81)/(y+r-9.81)]))
      d.panel(x,24.741,12.929,6.317,3.5,0xe69769,'lights',whole)
    }
    if(!(side%2))d.panel(0,18.813,12.962,22.671,4.991,0xdabc9e,'painted',whole)
  })
}

// The valve, pressure dial and leaking grille are all on the narrow
// original chamfer. Nothing crosses the rounded walking boundary.
function gauge(d){
  const green=0x417168,red=0xb63b2a
  d.at(12.535,0,12.535,HALF*.5,()=>{
    for(const s of [-1,1]){
      const x=s*.233
      d.column(x,.137,.079,.041,6.639,s>0?copper:green,'copper',.041,9)
      for(const y of [.14,.51,1.213,1.976,2.333,3.12,4.639,6.242]){
        d.block(x,y,.037,.136,.063,.068,iron,'metal')
        d.column(x,y-.012,.079,.056,.087,steel,'metal',.056,8)
        d.column(x,y+.044,.079,.057,.022,polish,'copper',.057,8,0,false)
      }
    }
    d.block(0,.269,.037,.288,1.748,.064,pitch,'metal',.018)
    d.column(0,.28,.105,.044,1.274,copper,'copper',.044,8)
    for(const y of [.434,.82,1.138,1.331]){
      d.rod([-.237,y,.083],[.237,y,.083],.027,green,'copper',8)
      d.column(0,y-.051,.093,.063,.102,polish,'copper',.063,7)
    }
    d.block(0,2.493,.053,.377,.487,.096,green,'copper',.014)
    d.panel(0,2.533,.102,.334,.403,0xbb653a,'bulb')
    for(let i=0;i<8;i++){
      const y=2.537+i*.051
      d.face([[-.17,y,.141],[.17,y,.141],[.17,y+.039,.103],[-.17,y+.039,.103]],pitch,'metal')
    }
    const circle=(x,y,z,r,c,f='copper',n=16)=>{
      const p=Array.from({length:n},(_,i)=>[x+r*cos(i*TAU/n),y+r*sin(i*TAU/n),z])
      d.face(p,c,f,p.map(([u,v])=>[.5+(u-x)/(2*r),.5+(v-y)/(2*r)]))
    }
    const y=1.62
    d.rod([0,y,.012],[0,y,.157],.187,iron,'metal',24,.177,true)
    circle(0,y,.159,.177,polish,'copper',28)
    circle(0,y,.162,.163,black,'metal',28)
    circle(0,y,.164,.152,0xffffff,'gauge',28)
    for(let i=0;i<8;i++)circle(.171*cos(i*TAU/8),y+.171*sin(i*TAU/8),.161,.005,iron,'metal',6)
    const hand=[[-.007,-.038],[.007,-.038],[.004,.079],[0,.132],[-.004,.079]]
    d.face(hand.map(([a,b])=>[a,y+b,.169]),0x58181c,'hand',hand)
    circle(0,y,.173,.016,black)
    circle(0,y,.176,.009,polish)
    d.rod([0,.82,.122],[0,.82,.2],.028,iron,'metal',7,.028,true)
    const at=(i,r,z)=>[r*cos(i*TAU/18),.82+r*sin(i*TAU/18),z]
    for(let j=0;j<18;j++){
      d.face([at(j,.091,.2),at(j,.118,.2),at(j+1,.118,.2),at(j+1,.091,.2)],red,'copper')
      d.face([at(j,.118,.18),at(j+1,.118,.18),at(j+1,.118,.2),at(j,.118,.2)],rust,'copper')
      if(j%3===0)bar(d,0,.82,...at(j,.102,.191).slice(0,2),.191,.017,red,'copper')
    }
    circle(0,.82,.202,.023,polish,'copper',6)
  })
}

function hallParts(ctx,d){
  const cuts=[0]
  const run=draw=>{
    d.at(X,0,Z,0,draw)
    cuts.push(d.batch('works').i.length)
  }
  run(mainHall)
  for(const side of [0,1,2,3])run(d=>elevation(d,side))
  for(const side of [0,1,3])run(d=>services(d,side))
  run(distantHall)
  run(gauge)
  const group=d.finish(ctx.scene)
  const lower=group.children[0].geometry
  const index=lower.index,full=index.array.slice()
  index.setUsage(THREE.DynamicDrawUsage)
  let last=0
  // A road reflection preserves the horizontal viewing direction. The
  // opposite elevation can safely stay out of both submissions.
  ctx.updates.push(()=>{
    const eye=ctx.camera.position,x=eye.x-X,z=eye.z-Z
    const range=x*x+z*z+(eye.y-17)**2
    let mask=1
    for(let i=0;i<4;i++){
      const off=i===0?z:i===1?x:i===2?-z:-x
      if(off<10.62)continue
      mask|=1<<(1+i)
      if(i!==2&&range<68**2)mask|=1<<(i===3?7:5+i)
    }
    if(range>94**2)mask=1<<8
    if(x>6&&z>6&&eye.y<28&&(x-12.535)**2+(z-12.535)**2<43**2)mask|=1<<9
    if(last===mask)return
    last=mask
    let count=0
    for(let i=0;i<cuts.length-1;i++)if(mask&(1<<i)){
      index.array.set(full.subarray(cuts[i],cuts[i+1]),count)
      count+=cuts[i+1]-cuts[i]
    }
    lower.setDrawRange(0,count)
    index.clearUpdateRanges()
    index.addUpdateRange(0,count)
    index.needsUpdate=true
  })
  return group
}

export function foundry(ctx){
  const clock={value:0},coat=coating(clock)
  const hall=new FoundryDraft(coat,'Monroe Iron Works')
  const g=hallParts(ctx,hall)
  const engine=new FoundryDraft(coat,'Boiler house and three chimneys')
  engine.at(X,0,Z,0,()=>crown(engine))
  const distant=engine.batch('works').i.length
  engine.at(X,0,Z,0,()=>yard(engine))
  const upper=engine.finish(ctx.scene)
  const high=upper.children[0].geometry
  high.computeBoundingBox()
  const sky=high.boundingBox.expandByScalar(.23)
  const reflection=sky.clone()
  reflection.min.y=-sky.max.y
  reflection.max.y=-sky.min.y
  const view=new THREE.Frustum(),lens=new THREE.Matrix4()
  ctx.reflectionLimits.push({mesh:upper,x:X,z:Z,range:75})
  ctx.reflectionLimits.push({mesh:g,x:X,z:Z,range:91})
  // Camera and balloon clearances are independent. Treat the parapet and
  // service landings as part of the hall but leave the sky between flues.
  function mass(x,y,z,w,h,depth,cut=0){
    ctx.nav.air(X+x,y,Z+z,w,h,depth)
    ctx.nav.tower(X+x,y,Z+z,w,h,depth,cut)
  }
  mass(0,8.37,0,27.23,21.96,27.176,.89)
  mass(-.27,8.742,.11,28.25,2.12,28.331,1.27)
  mass(0,23.511,0,17.031,.763,28.619)
  mass(0,30,0,25.59,3.927,25.59)
  mass(0,30,0,17.2,14.23,14.51)
  for(const [x,z,top,r] of flues)mass(x,30,z,2*r+1.726,top-29.22,2*r+1.726,.227)
  const mist=smoke(ctx,clock,X,Z,flues)
  castingFloor(ctx,clock,coat,mist)
  thirdShift(ctx,mist)
  ctx.updates.push((dt,t)=>{
    clock.value=t
    const camera=ctx.camera,eye=camera.position,range=(eye.x-X)**2+(eye.z-Z)**2
    // The sphere of a hundred-metre chimney reaches well down into the
    // road. Test the actual roof box and its image on the pavement.
    upper.visible=true
    if(eye.y<84&&eye.x<131.5&&camera.isPerspectiveCamera) {
      view.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      upper.visible=view.intersectsBox(sky)||(range<75**2&&eye.y<15&&view.intersectsBox(reflection))
    }
    high.setDrawRange(0,range+(eye.y-56)**2<91**2?high.index.count:distant)
  })
}
