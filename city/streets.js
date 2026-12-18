import {streetMasks} from './masks.js'
import {buildPress} from './press.js'
import {buildHawkers} from './hawkers.js'
import * as THREE from 'three'
import { Draft, BLACK, BRONZE, HALF, sin, cos } from './draft.js'
import { hangLights } from './streetImpact.js'
import { enamel, enamelInk } from './enamel.js'
import { roundel, roundelInk } from './lineRoundel.js'
import { glazingInk } from './glazing.js'
import { lineStations } from './depot.js'
import { WALK } from './navigation.js'
import { streetEnds } from './pavilions.js'

// Street furniture and the smaller storefronts use a sliding set of instances.
// The CPU only rewrites the compact list when the eye crosses a block segment.
export function repeat(ctx,name,draw,sites,distance,baseY=0) {
  if (!sites.length) return
  const d=new Draft(ctx.materials,name)
  draw(d)
  const root=new THREE.Group()
  const source=d.finish(root)
  const instances=source.children.map(child=>{
    const mesh=new THREE.InstancedMesh(child.geometry,child.material,sites.length)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.name=child.name
    mesh.frustumCulled=false
    ctx.scene.add(mesh)
    const m=child.material
    const limit=m===ctx.materials.metal ? 21 : m===ctx.materials.stone ? 39 : 91
    const rule={mesh,count:0,rangeSq:limit*limit}
    ctx.reflectionLimits.push(rule)
    return rule
  })
  const sitesM=sites.map(([x,z,angle,scale=1])=>{
    const m=new THREE.Matrix4().makeRotationY(angle)
    if(scale!==1) m.scale(new THREE.Vector3(scale,scale,scale))
    m.setPosition(x,baseY,z)
    return m
  })
  // Offline light tracing uses every physical location, independently
  // of the small, camera-dependent prefix drawn each frame.
  ctx.onStaticBatch?.(source,sitesM)
  const b=new THREE.Sphere()
  const visible=new THREE.Frustum(), proj=new THREE.Matrix4()
  const rotation=new THREE.Quaternion()
  const eye=new THREE.Vector3(1e7,1e7,1e7)
  const bounds=new THREE.Box3().setFromObject(source).getBoundingSphere(b)
  const order=[],distanceSq=new Float32Array(sites.length)
  const nearest=(a,b)=>distanceSq[a]-distanceSq[b]
  let aperture=0,aspect=0
  function select() {
    const camera=ctx.camera
    if(camera.position.distanceToSquared(eye)<.92 && Math.abs(camera.quaternion.dot(rotation))>.9994 &&
       Math.abs(camera.fov-aperture)<1.5 && aspect===camera.aspect) return
    aperture=camera.fov
    aspect=camera.aspect
    eye.copy(camera.position)
    rotation.copy(camera.quaternion)
    camera.updateMatrixWorld()
    proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    visible.setFromProjectionMatrix(proj)
    order.length=0
    for(let i=0;i<sites.length;i++) {
      const [x,z,angle,scale=1]=sites[i]
      const r=bounds.radius*scale
      const level=baseY+bounds.center.y*scale
      const range=(x-eye.x)**2+(z-eye.z)**2+(level-eye.y)**2
      if (range>distance*distance) continue
      const s=sin(angle),c=cos(angle)
      const cx=x+(c*bounds.center.x+s*bounds.center.z)*scale
      const cz=z+(c*bounds.center.z-s*bounds.center.x)*scale
      // Test both the model and its image in the ground plane. The allowance
      // covers camera travel, turn and zoom between successive selections.
      const margin=r+.103*Math.sqrt(range)+1.85
      let culled=false
      for(const p of visible.planes) {
        if (p.normal.x*cx+Math.abs(p.normal.y*level)+p.normal.z*cz+p.constant < -margin) {
          culled=true
          break
        }
      }
      if (culled) continue
      distanceSq[i]=range
      order.push(i)
    }
    // Each reflected finish uses a prefix of the very same instance buffer.
    // No extra geometry, transforms or buffer uploads on the mirror pass.
    order.sort(nearest)
    for(const rule of instances) {
      const mesh=rule.mesh
      let reflected=0
      for(let j=0;j<order.length;j++) {
        const i=order[j]
        mesh.setMatrixAt(j,sitesM[i])
        if(distanceSq[i]<rule.rangeSq)reflected++
      }
      rule.count=reflected
      mesh.count=order.length
      mesh.visible=order.length>0
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  select()
  ctx.updates.push(select)
  return {sites,sitesM,order,instances}
}

// Tapered castings with a raised spine. Work on alternating facets so
// every highlight has a strip of dark enamel alongside it. All the flutes
// are part of the instanced metal mesh, including after a car strikes it.
function chasedStem(d,n,y0,y1,r0,r1,relief){
  const h=y1-y0
  for(let i=0;i<n;i+=2){
    const a=(i+.5)*Math.PI*2/n
    const pt=(t,w=0,p=0)=>{
      const r=(r0+(r1-r0)*t)*cos(Math.PI/n)+p
      return [r*cos(a)-w*sin(a),y0+t*h,r*sin(a)+w*cos(a)]
    }
    const root=pt(0,0,.001),ridge=pt(.116,0,relief),tip=pt(1,0,.001)
    const edge=pt(.116,.015,.001),back=pt(.116,-.015,.001)
    d.face([root,ridge,edge],0xd79d61,'metal')
    d.face([root,back,ridge],0x966441,'metal')
    d.face([back,tip,ridge],0x24504b,'metal')
    d.face([ridge,tip,edge],0x996c45,'metal')
  }
}

function standard(d) {
  d.column(0,0,0,.235,.108,BLACK,'stone',.22,8)
  d.column(0,.108,0,.19,.68,0x16172a,'stone',.116,8)
  d.column(0,.789,0,.132,.071,0x643f36,'metal',.108,8)
  d.column(0,.86,0,.083,3.31,0x131825,'metal',.041,8)
  chasedStem(d,8,.939,1.42,.082,.076,.009)
  chasedStem(d,8,1.514,3.37,.075,.051,.006)
  d.column(0,4.164,0,.072,.132,BRONZE,'metal',.056,8)
  d.column(0,4.291,0,.05,.761,BLACK,'metal',.028,8)
  const curve=[]
  for(let i=0;i<=12;i++) {
    const a=i*Math.PI/12
    curve.push([0,5.042+.482*sin(a),.484-.484*cos(a)])
  }
  d.chain(curve,.03,BLACK,'metal',5)
  const scroll=[]
  for(let i=0;i<15;i++) {
    const a=i*.477
    const r=.278-.0138*i
    scroll.push([0,5.04+r*sin(a),.3-r*cos(a)])
  }
  d.chain(scroll,.019,0x342736,'metal',4)
  d.column(0,4.874,.966,.039,.171,0x292334,'metal',.031,6)
  d.column(0,4.763,.966,.207,.115,0x201725,'metal',.056,8)
  d.column(0,4.731,.966,.207,.037,0x614339,'metal',.208,8)
  d.ball(0,4.634,.966,.121,.17,.119,0xffe9a9,'lamp',8)
  lanternCage(d)
}

// Chase a narrow fluted reed into the socket and return each rib into
// the lamp bonnet. These faces belong to the same falling instanced prop.
function lanternCage(d){
  const brass=0xb77a4e,copper=0x754531,verdigris=0x32514c
  for(let i=0;i<8;i++){
    const pt=(t,y,r,z=0)=>[r*cos(t*HALF*.5),y,z+r*sin(t*HALF*.5)]
    const foot=pt(i,.139,.191),tip=pt(i,.747,.133)
    const mid=pt(i,.317,.191)
    for(const sign of [-1,1]){
      const side=pt(i+.261*sign,.341,.173)
      const face=[foot,side,tip,mid]
      d.face(sign>0?face.reverse():face,sign>0?0x724138:verdigris,'metal')
    }
    const start=pt(i,4.73,.181,.966),end=pt(i,4.441,.076,.966)
    d.rod(start,end,.009,i%2?copper:brass,'metal',4,.006)
    if(i%2===0)d.rod(pt(i,.079,.205),pt(i,.129,.205),.018,copper,'metal',5,.016,true)
  }
  for(const [y,r,h,colour] of [[.103,.213,.026,copper],[.164,.199,.019,brass],
      [.752,.144,.037,verdigris],[.849,.121,.034,brass],[.914,.098,.021,copper],
      [1.43,.085,.016,copper],[1.483,.085,.031,verdigris],[4.296,.069,.021,brass]]){
    d.column(0,y,0,r,h,colour,'metal',r*.917,8)
  }
  d.column(0,4.434,.966,.077,.031,brass,'metal',.086,8)
  d.column(0,4.379,.966,.014,.056,copper,'metal',.062,8,0,false)
  d.column(0,4.748,.966,.213,.016,brass,'metal',.211,12,0,false)
  d.column(0,4.88,.966,.066,.029,verdigris,'metal',.059,8)
  // Narrow hammered petals, rolled over the upper brass ring.
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4
    const rim=t=>[.211*cos(a+t),4.767,.966+.211*sin(a+t)]
    const back=rim(-.109),front=rim(.109)
    const point=[.065*cos(a),4.872,.966+.065*sin(a)]
    const crease=[.191*cos(a),4.798,.966+.191*sin(a)]
    d.face([back,point,crease],verdigris,'metal')
    d.face([crease,point,front],brass,'metal')
  }

}

function vent(d) {
  d.block(0,0,0,1.109,.013,.596,0x272739,'metal',.06)
  d.block(0,.013,0,1.021,.007,.49,BLACK,'dark')
  for(let j=-7;j<=7;j++) d.block(j*.065,.02,0,.028,.007,.499,0x343345,'metal')
  d.block(0,.018,0,1.039,.011,.037,0x272739,'metal')
  for(const s of [-1,1]){
    d.block(0,.012,s*.279,.969,.008,.016,0x5d4744,'metal')
    for(let j=-1;j<=1;j++){
      const x=j*.441,z=s*.265
      d.column(x,.013,z,.018,.011,0x221c28,'metal',.016,8)
      d.column(x,.023,z,.012,.007,0xa3754d,'metal',.01,6)
      d.block(x,.03,z,.016,.001,.003,0x100f1b,'metal')
    }
  }
}

function trafficSignal(d) {
  const bronze=0x9e633d,brass=0xdb9e63,iron=0x192331,ink=0x0d1220
  const strip=(x,y,z,w,h,col)=>d.block(x,y,z,w,h,.007,col,'metal')
  // Cast foot, stepped collar and exposed conduit. Both street blades are
  // double-sided, so even the reverse of the box is a close camera subject.
  d.column(0,0,0,.117,.052,BLACK,'metal',.117,10)
  d.column(0,.052,0,.103,.129,iron,'metal',.066,10)
  d.column(0,.178,0,.077,.025,BRONZE,'metal',.065,10)
  d.column(0,.201,0,.052,3.323,ink,'metal',.032,10)
  chasedStem(d,10,.253,1.009,.052,.047,.007)
  chasedStem(d,10,1.202,2.082,.046,.041,.006)
  // Brass-edged, enamelled collar at the pedestrian's hand height. The
  // diamond shields are integral to the sleeve, seen from all four walks.
  d.column(0,1.037,0,.056,.14,0x174442,'metal',.054,12)
  d.column(0,1.177,0,.062,.016,bronze,'metal',.056,12)
  d.column(0,1.193,0,.056,.009,brass,'metal',.048,12,0,false)
  for(let i=0;i<4;i++)d.at(0,1.106,0,i*HALF,()=>{
    const panel=(w,h,z,c)=>d.face([[0,-h,z],[w,0,z],[0,h,z],[-w,0,z]],c,'metal')
    panel(.029,.064,.057,brass)
    panel(.023,.053,.0585,ink)
    panel(.014,.038,.060,bronze)
    d.rod([0,0,.059],[0,0,.066],.01,0xffd395,'metal',6,.006,true)
  })
  for(const y of [.246,1.968,1.99,2.032]){
    d.column(0,y,0,.056,.008,y===1.99?brass:bronze,'metal',.053,10)
  }
  for(const y of [.227,1.019,2.09,2.155,2.91,2.971,3.51]){
    d.column(0,y,0,.065,.017,y===1.019?brass:bronze,'metal',.061,8)
  }
  d.column(0,3.525,0,.057,.094,brass,'metal',.008,6)
  d.block(0,2.253,.083,.291,.625,.294,iron,'metal',.043)
  d.block(0,2.271,.224,.265,.589,.044,0x28212a,'metal',.011)
  d.block(0,2.297,.246,.226,.536,.019,0x070810,'stone')
  for(let j=0;j<2;j++){
    const y=2.699-j*.245
    d.rod([0,y,.254],[0,y,.276],.099,bronze,'metal',14,.093,true)
    d.rod([0,y,.276],[0,y,.28],.086,BLACK,'metal',14,.086,true)
    d.ball(0,y,.283,.076,.076,.026,j?0x193438:0xe94430,j?'stone':'lamp',10)
    // Recessed screws in the bezel and a keeper beneath the lens.
    for(const s of [-1,1])for(const q of [-1,1]){
      const x=s*.087,h=y+q*.083
      d.rod([x,h,.25],[x,h,.262],.0068,bronze,'metal',5,.005,true)
    }
    d.column(0,y-.108,.266,.014,.009,bronze,'metal',.013,6)
    // Rolled rain hoods over the glass, with a shortened lower lip.
    const edge=(a,b)=>{
      const r=.11-b*.005
      return [sin(a)*r,y+cos(a)*r,.255+b*(.093+.063*cos(a))]
    }
    for(let k=-5;k<5;k++){
      const a=.365*k,b=.365*(k+1)
      const face=[edge(a,0),edge(a,1),edge(b,1),edge(b,0)]
      d.face(face,iron,'metal')
      d.face(face.reverse(),BLACK,'metal')
      d.rod(edge(a,1),edge(b,1),.0047,bronze,'metal',4)
    }
  }
  // Rolled flange and recessed service hatch with bridge clamps, sunburst
  // foundry crest, shutter louvres and a captive lock on its right edge.
  d.block(0,2.279,-.063,.227,.573,.027,0x433039,'metal',.012)
  d.block(0,2.293,-.077,.211,.548,.014,ink,'metal',.005)
  d.block(0,2.308,-.083,.183,.518,.011,0x1b2230,'metal',.005)
  for(const s of [-1,1]){
    strip(s*.099,2.307,-.086,.007,.518,bronze)
    for(const y of [2.327,2.807]){
      d.rod([s*.073,y,-.086],[s*.073,y,-.105],.0088,brass,'metal',6,.007,true)
    }
    d.column(.126,2.513+s*.184,-.047,.014,.089,bronze,'metal',.014,6)
    strip(.112,2.53+s*.184,-.067,.017,.042,bronze)
    const x=.038*s
    for(let j=0;j<3;j++)strip(x+s*.007*j,2.566+j*.014,-.095,.025+.007*j,.007,brass)
  }
  const emblem=(y,size,z,colour)=>{
    d.face([[0,y+size,z],[size*.76,y,z],[0,y-size,z],[-size*.76,y,z]],colour,'metal')
  }
  emblem(2.58,.066,-.094,bronze)
  emblem(2.58,.055,-.095,brass)
  emblem(2.58,.046,-.096,ink)
  d.rod([0,2.58,-.096],[0,2.58,-.104],.017,brass,'metal',8,.009,true)
  const latch=-.115
  d.block(latch,2.536,-.055,.033,.079,.076,0x38282b,'metal',.008)
  d.rod([latch,2.576,-.087],[latch,2.576,-.113],.013,brass,'metal',7,.013,true)
  for(let j=0;j<2;j++)for(let k=0;k<5;k++){
    const y=2.361+j*.295+k*.023,w=.059+.004*sin(k*.79)
    strip(0,y,-.09,w*2,.014,BLACK)
    d.face([[-w,y+.015,-.089],[w,y+.015,-.089],[w,y+.008,-.102],[-w,y+.008,-.102]],0x69535a,'metal')
  }
  for(const y of [2.201,2.887]){
    d.block(0,y,-.012,.134,.051,.116,iron,'metal',.021)
    d.block(0,y+.004,-.067,.108,.043,.037,0x6f4535,'metal',.011)
    for(const s of [-1,1])d.rod([s*.039,y+.022,-.084],[s*.039,y+.022,-.102],.009,brass,'metal',6,.009,true)
  }
  d.chain([[.025,2.055,-.027],[.032,2.134,-.073],[.066,2.172,-.104],[.093,2.191,-.103],[.094,2.248,-.051],[.08,2.286,-.045]],.009,BLACK,'metal',5)
  d.block(0,3.001,0,1.343,.249,.063,0x142431,'metal',.023)
  d.block(0,3.014,.036,1.282,.218,.014,0x203742,'stone')
  d.block(0,3.014,-.036,1.282,.218,.014,0x203742,'stone')
  d.block(0,3.247,0,.071,.257,1.354,0x142431,'metal',.019)
  d.block(0,3.266,0,.082,.218,1.282,0x203742,'stone')
  for(const s of [-1,1]){
    for(const y of [3.011,3.236])strip(0,y,s*.046,1.288,.007,bronze)
    d.block(s*.651,3.013,0,.016,.213,.077,bronze,'metal',.004)
    d.block(0,3.262,s*.652,.078,.225,.016,bronze,'metal',.004)
  }
}

// The painted roundels stand to one side of each tram's central door.
// A passenger sees the same stop name as the conductor's board. Direction
// arrows reverse when the sign is read from the opposite side of the curb.
function stopMarkers(ctx) {
  roundelInk(ctx)
  const d=new Draft(ctx.materials,'Line 24 • seven stops')
  const gold=0xa5754f,iron=0x101326
  for(let i=-3;i<=3;i++)for(const s of [-1,1]) {
    const lift=i===0&&s<0
    const x=lift?3.389:48*i-2.571*s,z=lift?17.238:s<0?16.773:i===0?31.121:31.227
    const final=i===3*s
    const paint=s<0?0x661d31:0x183e44
    d.at(x,WALK,z,s<0?0:Math.PI,()=>{
      if(lift) {
        // Beside the lift, hang the roundel from the corner of the shaft.
        // This leaves the player's approach clear underneath the sign.
        d.block(-1.039,2.891,-.163,.219,.956,.361,iron,'metal',.042)
        d.block(-.417,3.784,-.041,1.418,.106,.148,iron,'metal',.016)
        d.block(-.422,3.838,.039,1.361,.033,.041,gold,'metal')
        d.rod([-.998,3.143,-.069],[-.356,3.832,-.069],.047,gold,'metal',5)
        d.column(0,3.429,0,.043,.412,iron,'metal',.041,7)
        d.column(0,3.81,0,.085,.151,gold,'metal',.015,7)
      } else {
        d.column(0,0,0,.118,.247,iron,'metal',.096,8)
        d.column(0,.247,0,.097,.067,gold,'metal',.085,8)
        d.column(0,.314,0,.067,1.823,iron,'metal',.046,8)
        d.column(0,1.961,0,.093,.167,gold,'metal',.073,8)
      }
      d.block(0,2.109,0,1.086,.536,.089,gold,'metal',.031)
      d.rod([0,3.048,-.084],[0,3.048,.084],.434,iron,'metal',20,.434,true)
      if(!lift)d.column(0,3.473,0,.062,.126,gold,'metal',.016,6)
      for(const sign of [-1,1])d.at(0,0,0,sign===1?0:Math.PI,()=>{
        d.panel(0,2.134,.049,1.041,.487,iron,'metal')
        d.panel(0,2.388,.056,1.006,.211,paint,'metal')
        enamel(d,35+i,0,2.402,.062,1.004,.193,0xffd695)
        enamel(d,final?'LAST STOP':s<0?'WESTBOUND':'EASTBOUND',final?0:.066*sign,2.162,.062,.773,.171,0xe5ba71)
        if(!final) {
          const tri=[[-.478,2.245,.06],[-.365,2.183,.06],[-.365,2.307,.06]].map(([a,b,c])=>[a*sign,b,c])
          if(sign<0)tri.reverse()
          d.face(tri,0xffd694,'lamp')
        }
        roundel(d,s)
      })
    })
    if(!lift)ctx.nav.wall(x,0,z,.236,2.226,.236,true)
    else ctx.nav.wall(x-.411,3.698,z,1.419,.379,.265)
    ctx.nav.wall(x,2.216,z,1.091,1.503,.168)
  }
  const posts=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:posts,x:0,z:24,range:164})
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    posts.visible=Math.abs(eye.z-24)<127 && eye.y<48
  })
}

function wireGrid(ctx) {
  const d=new Draft(ctx.materials,'Broadway • copper and catenary')
  for(const z of [20.7,27.3]) {
    // The short span across the hotel has lighter contact wire. Join
    // the gauges under the suspension clips, at the same trolley height.
    d.rod([-193,5.52,z],[-12,5.52,z],.021,BLACK,'dark',5)
    d.rod([-12,5.52,z],[12,5.52,z],.012,BLACK,'dark',5)
    d.rod([12,5.52,z],[193,5.52,z],.021,BLACK,'dark',5)
    for(let i=-8;i<=7;i++) {
      const a=i*24+12,b=a+24
      d.chain([[a,6.24,z],[a+6,5.981,z],[a+12,5.919,z],[a+18,5.981,z],[b,6.24,z]],.012,BLACK,'dark',4)
      for(const [offset,y] of [[0,6.24],[6,5.981],[12,5.919],[18,5.981]]) {
        d.rod([a+offset,5.523,z],[a+offset,y,z],.008,BLACK,'dark',4)
      }
    }
  }
  for(let i=-8;i<8;i++) {
    const x=i*24+12
    d.chain([[x,7.204,12.99],[x,6.24,20.7],[x,6.24,27.3],[x,7.204,35.01]],.016,BLACK,'dark',4)
    for(const z of [20.7,27.3]) {
      d.rod([x,6.128,z],[x,6.266,z],.051,0x3b3242,'stone',6)
      d.block(x,6.196,z,.172,.054,.166,0x211b24,'stone')
    }
  }
  // Bare overhead copper is thinner than one sample in the reflection.
  ctx.reflectionLimits.push({mesh:d.finish(ctx.scene)})
}

export function* buildStreets(ctx) {
  enamelInk(ctx)
  glazingInk(ctx)
  const blades=new Draft(ctx.materials,'Enamel street blades')
  const standards=[],grates=[],signals=[],heads=[]
  for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++) {
    const x=i*48,z=j*48
    for (const s of [-1,1]) for(const u of [-1,1]) {
      // Turn this corner's standard onto Vander. The post now lights the
      // Exchange and leaves the view across Montrose to Nacre clear.
      const vander=i===2&&j===-2&&u===1&&s===-1
      const alongX=vander||((i+j+(s===1?1:0)+(u===1?1:0))&1)===0 || (Math.abs(i)<3 && (j===0&&s===1 || j===1&&s===-1))
      const a=alongX ? (s>0 ? 0 : Math.PI) : u*HALF
      const X=x+(alongX ? 12.1:16.04)*u,Z=z+(alongX ? 16.04:12.1)*s
      if(Math.max(Math.abs(X),Math.abs(Z))<178) {
        standards.push([X,Z,a])
        ctx.nav.wall(X,0,Z,.365,5.41,.365,true)
        const lx=X+.966*sin(a),lz=Z+.966*cos(a)
        const flare=ctx.glow(lx,4.754,lz,0xffb561,3.26,.57)
        const source={x:lx,y:4.754,z:lz,color:0xffb561,radius:6.68,strength:1.63}
        ctx.lights.push(source)
        heads.push({flare,source})
      }
      const ventX=x+7.64*u,ventZ=z+16.55*s
      if(Math.max(Math.abs(ventX),Math.abs(ventZ))<182) grates.push([ventX,ventZ,0])
      if(s>0 && Math.max(Math.abs(x+15.19*u),Math.abs(z+15.21))<177) {
        signals.push([x+15.19*u,z+15.21,0])
        for(const a of [0,Math.PI]) blades.at(x+15.19*u,WALK,z+15.21,a,()=>{
          enamel(blades,8+j,0,3.019,.054,1.241,.201,0xd4be94)
          blades.at(0,0,0,HALF,()=>enamel(blades,16+i+(u<0?-1:0),0,3.276,.054,1.229,.193,0xddd899))
        })
        ctx.nav.wall(x+15.19*u,0,z+15.21,.166,3.25,.166,true)
        ctx.nav.wall(x+15.19*u,3.116,z+15.21,1.348,.253,.109)
        ctx.nav.wall(x+15.19*u,3.367,z+15.21,.109,.269,1.362)
      }
    }
  }
  const lamps=repeat(ctx,'Curled standards',standard,standards,154,WALK)
  repeat(ctx,'Steam grates',vent,grates,59,WALK)
  const crossings=repeat(ctx,'Pedestrian lanterns',trafficSignal,signals,94,WALK)
  const letters=blades.finish(ctx.scene)
  hangLights(ctx,lamps,crossings,heads,letters)
  ctx.reflectionLimits.push({mesh:letters})
  ctx.updates.push(()=>{letters.visible=ctx.camera.position.y<33})
  wireGrid(ctx)
  stopMarkers(ctx)
  streetEnds(ctx,repeat)
  yield .16
  for(const progress of lineStations(ctx))yield .16+.42*progress
  yield .58
  if(ctx.art)buildPress(ctx)
  yield .75
  if(ctx.art){
    buildHawkers(ctx)
    yield .91
    streetMasks(ctx)
  }
}
