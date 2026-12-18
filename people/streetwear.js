import * as THREE from 'three'
import { Form, TAU, clamp, smooth, sin, cos, max, mix, tint } from './form.js'
import { reach } from './reach.js'
import { casePanel } from './valise.js'

const ink=0x070c19,brass=0x9f6542
// The polished ferrule, wet silk and ribs belong to one object in the
// hand's coordinate system. Each panel pulls taut between its two tips.
export function parasol(f,wine,distant=false,folded=false) {
  // Lean the staff in from the wrist. Its tip settles just over the crown.
  const first=f.positions.length
  const cant=()=>{
    for(let i=first;i<f.positions.length;i+=3){
      const arm=f.positions[i+1]+.092
      f.positions[i]-=.397*arm
      f.positions[i+1]-=.057*arm
    }
  }
  const satin=wine?0x4e1028:0x101b35
  const turns=10, sides=distant?2:5, n=turns*sides
  const point=(a,t,i)=>{
    const arch=Math.sin(Math.PI*(i%sides)/sides)
    if(folded){
      // The runner slides down the shaft. Each gore gathers between
      // its ribs, leaving the ferrule at the crown and the crook fixed.
      const drop=.657*t,r=.011+(.029+.015*arch)*t+.013*sin(Math.PI*t)
      return [.218-.19*drop+r*sin(a),1.012-drop+.013*arch*t,-.214+.197*drop+r*cos(a)]
    }
    const r=.582*t*(1-.062*arch*t*t)
    return [.218+r*sin(a),1.012-.161*t*t-.107*t*t*t+.041*arch*t*t*t,-.214+r*cos(a)]
  }
  const color=(a,j,i)=>tint(ink,satin,.26+.51*sin((i%sides)*Math.PI/sides)+.17*cos(a))
  const level=distant?3:6
  f.grid(n,level,(a,j,i)=>point(a,1-j*.99/level,i),color,true,false)
  f.sweep([[0,-.126,.012],[.221,1.036,-.217]],.011,0x614333,7)
  if(distant){cant();return}
  for(let i=0;i<turns;i++){
    const a=i*TAU/turns
    const tip=point(a,1,0)
    const rib=Array.from({length:6},(_,k)=>{
      const p=point(a,.038+.192*k,0)
      p[1]-=.007
      return p
    })
    f.sweep(rib,.0039,0x995c46,4)
    f.sweep([folded?[.117,.475,-.109]:[.155,.689,-.145],rib[2]],.0043,0x6a4739,4)
    f.oval(...tip,.007,.008,.007,brass,5,3)
    for(let j=0;j<sides;j++){
      const h=a+TAU*j/n,k=a+TAU*(j+1)/n
      const u=point(h,1,j),v=point(k,1,j+1)
      f.patch([u,[u[0],u[1]+.009,u[2]],[v[0],v[1]+.009,v[2]],v],
        j===0?0x633a3d:0x251627)
    }
  }
  f.sweep([[.217,.999,-.212,.024],[.229,1.043,-.223,.012],[.245,1.118,-.239,.005]],.013,brass,7)
  f.sweep([[.008,-.017,.006],[0,-.083,.007],[-.008,-.159,.018]],.012,0x49252a,7)
  f.sweep([[.014,.022,-.004],[.018,.038,-.006]],.014,brass,8)
  const handle=[]
  for(let j=0;j<=10;j++){
    const a=Math.PI*j/10
    handle.push([-.008,-.159-.052*sin(a),.068-.05*cos(a)])
  }
  f.sweep(handle,.012,0x643022,7)
  f.oval(-.008,-.158,.118,.013,.014,.013,brass,6,4)
  cant()
  // The middle phalanges wrap around the shaft.
  for(let i=0;i<4;i++) {
    const y=-.053-i*.018
    f.sweep([[-.025,y,.011],[-.016,y,.029],[.013,y,.026],[.024,y,.008]],.009,0x412631,5)
  }
}

function parcel(f) {
  const x=.041,y=-.319,z=.017
  const paper=(a,j)=>tint(0x332028,j===1?0xc69863:0x9e6046,.4+.25*cos(a-.77))
  f.loft([[y,.118,.149,z,x],[y+.01,.124,.156,z,x],[y+.142,.124,.156,z,x],
    [y+.149,.129,.162,z,x],[y+.176,.129,.162,z,x],[y+.179,.12,.15,z,x]],paper,16)
  const band=0x35101e
  for(const s of [-1,1]){
    f.sweep([[x,y+.173,z+.128*s],[x*.31,-.076,.045*s],[.002,-.071,.006]],.0045,0x51222b,5)
    const h=z+.162*s
    f.sweep([[x,y+.169,z+.161*s],[x,y+.012,h],[x,y-.003,z]],.009,band,5)
  }
  f.sweep([[x-.124,y+.181,z],[x+.124,y+.181,z]],.009,band,5)
  for(const t of [-.03,-.01,.01,.03])f.sweep([[-.017,-.072,t],[.003,-.088,t],[.018,-.066,t]],.01,0x291828,5)
}

// A folded extra with a curved spine, two ink columns, a dark masthead
// and a turned-down corner. The innermost sheets make a narrow shadow.
export function edition(f) {
  const face=(x,y,d=0)=>[x-.013,y-.103,.034-1.26*x*x+d]
  for(const s of [-1,1]) {
    for(let i=0;i<7;i++){
      const x=-.077+i*.022
      const at=(a,b)=>face(a,b,s>0?.006:-.008)
      f.patch([at(x,-.087),at(x+.022,-.087),at(x+.022,.219),at(x,.219)],s<0?0x997968:0xbc9d72)
    }
  }
  function line(x,y,w,h,c) {
    f.patch([face(x,y,.011),face(x+w,y,.011),face(x+w,y+h,.011),face(x,y+h,.011)],c)
  }
  line(-.067,.181,.134,.019,0x301e22)
  line(-.067,.166,.134,.004,0x6f181e)
  line(-.067,.114,.069,.043,0x755042)
  for(let i=0;i<3;i++)for(let k=0;k<24;k++){
    if(i<2&&k>18)continue
    line(-.067+.046*i,-.064+.0093*k,.034+.006*cos(i*3+k*2),.002,0x402c31)
  }
  for(let k=0;k<3;k++){
    const z=.018-k*.006
    f.sweep([[.063,-.19,z],[.063,.116,z]],.0023,k===1?0x43272a:0xe0c095,4)
  }
  f.sweep([[-.09,-.191,.025],[-.09,.118,.025]],.0097,0xdabe95,7)
  f.patch([face(.035,.219,.019),face(.076,.174,.019),face(.033,.171,.019)],0xd4b583)
}

function hawker(a,time) {
  const {bones,rig,seed}=a
  const buyer=a.news,head=bones[rig.head],chest=bones[rig.chest]
  const face=buyer.wait*(buyer.atStart?0:1)
  const pulse=.36+.64*smooth((.041+Math.sin(.567*time+seed))*2)
  const t=buyer.sign
  const offer=face*smooth((t-.46)/.863)*smooth((4.617-t)/.674)
  const blink=.05*cos(t*7.9)
  head.rotation.y+=mix(.496*sin(.841*time+seed),-.383,face)
  head.rotation.x+=mix(.148*pulse,.017+offer*(.073+blink),face)
  chest.rotation.y+=mix(.097*cos(.862*time+seed),-.157,face)
  chest.rotation.x+=.069*offer
  a.speech=offer*(.63+.247*sin(t*17.65))
  const left=rig.arms[1],right=rig.arms[-1]
  const up=bones[left.upper],low=bones[left.lower],hand=bones[left.hand]
  up.rotation.set(-.128-.386*offer,.012,.119)
  low.rotation.set(-1.905+.407*offer,-.431-.101*offer,-.222)
  inverse.multiplyQuaternions(bones[rig.hip].quaternion,chest.quaternion)
  inverse.multiply(up.quaternion).multiply(low.quaternion)
  hand.quaternion.copy(inverse.invert())
  hand.rotateX(-1.806+.093*sin(time*1.58+seed)-.162*offer)
  hand.rotateZ(.201-.082*pulse)
  if(left.fingers!==undefined) {
    bones[left.fingers].rotation.z=-.76
    bones[left.curl].rotation.z=-1.168
    bones[left.thumb].rotation.set(.51,-.16,-.42)
  }
  turn(bones[right.upper],-.19-.317*offer,.073,-.21,.95)
  turn(bones[right.lower],-1.426-.434*offer,.462,.119,.95)
  turn(bones[right.hand],-.067+.041*pulse,.033,.074,.95)
}

export function accessories(root) {
  const cache=new Map()
  let newsprint,gathered,cases
  function wear(a,which,id){
    if(!root||!a.bones||!which)return
    if(which==='case'){
      if(typeof document!=='undefined')(cases??=casePanel(root)).attach(a,id)
      return
    }
    const wine=which==='umbrella'&&id%3===1
    const key=which+wine
    if(!cache.has(key)){
      const f=new Form()
      if(which==='umbrella')parasol(f,wine)
      else if(which==='press')edition(f)
      else parcel(f)
      cache.set(key,f.surface())
    }
    const grip=a.bones[a.rig.arms[1].hand]
    const paper=which==='press'
    if(paper&&!newsprint)newsprint=root.ink(0xffffff,{
      vertexColors:true,emissive:.37,lit:.49,rim:.19,side:THREE.DoubleSide})
    const m=new THREE.Mesh(cache.get(key),paper?newsprint:root.cloth)
    m.name=paper?'The evening edition':which==='umbrella'?'Carriage umbrella':'Milliner’s box'
    if(which==='umbrella'||which==='press'){
      // Wrist and fingertips curl forward with the sleeve. The shaft
      // counter-rotates about the palm so it still balances overhead.
      m.rotation.x=1.806
      m.position.set(0,.077,-.008).applyQuaternion(m.quaternion)
      m.position.add(new THREE.Vector3(paper?-.066:-.018,-.087,.004))
    }
    grip.add(m)
    if(which==='umbrella'){
      // Walkers share the open shape. Only a walker actually passing
      // through a door needs a private moving set of ribs.
      const open=m.geometry
      let moving,crease=0
      a.foldUmbrella=t=>{
        if(crease===t||m.parent!==grip)return
        crease=t
        if(t===0){m.geometry=open;return}
        if(!gathered){
          const f=new Form()
          parasol(f,false,false,true)
          gathered=f.positions
        }
        if(!moving){
          moving=open.clone()
          cache.set(m,moving)
          for(const k of ['position','normal'])moving.attributes[k].setUsage(THREE.DynamicDrawUsage)
        }
        m.geometry=moving
        const p=moving.attributes.position,base=open.attributes.position.array
        for(let i=0;i<base.length;i++)p.array[i]=mix(base[i],gathered[i],t)
        p.needsUpdate=true
        moving.computeVertexNormals()
      }
    }
  }
  function dispose(){for(const m of cache.values())m.dispose();cache.clear();cases?.dispose()}
  return {wear,dispose}
}

export function shelter(q){
  return q.shelter?clamp((q.shelter+2.424-q.z)/1.763):0
}

const inverse=new THREE.Quaternion()
const turn=(bone,x,y,z,t)=>{
  const q=bone.rotation
  q.set(mix(q.x,x,t),mix(q.y,y,t),mix(q.z,z,t))
}
export function passing(a,time) {
  if(a.news)return hawker(a,time)
  const q=a.promenade
  if(!q)return
  const {bones,rig}=a
  const head=bones[rig.head],chest=bones[rig.chest]
  const walk=TAU*a.walk,seed=a.seed
  head.rotation.y+=a.look
  head.rotation.x+=a.nod
  chest.rotation.y+=.192*a.look
  if(q.parcel==='umbrella'||q.parcel==='parcel'){
    const umbrella=q.parcel==='umbrella'
    const arm=rig.arms[1],up=bones[arm.upper],low=bones[arm.lower],hand=bones[arm.hand]
    const weight=.017*sin(seed+time*2.09),swing=sin(walk)*a.stride
    let lower=0
    if(umbrella) {
      const sequence=shelter(q)
      lower=smooth((sequence-.284)/.716)
      a.foldUmbrella?.(smooth(sequence/.613))
      const brim=sin(sequence*Math.PI)
      up.rotation.set(.111+weight+.036*swing-.227*brim,.061,.122+.119*lower+.217*brim+.022*sin(seed+time))
      low.rotation.set(-1.958+1.362*lower-.027*swing,-.134,-.096)
      head.rotation.x+=.163*brim
    }else{
      up.rotation.set(.048+.093*swing,.028,.257+weight)
      low.rotation.set(-.184+.027*swing,-.036,-.135)
    }
    inverse.multiplyQuaternions(bones[rig.hip].quaternion,chest.quaternion)
    inverse.multiply(up.quaternion).multiply(low.quaternion)
    hand.quaternion.copy(inverse.invert())
    // Share the canopy only while the companion is actually alongside.
    // Rotate in body space before restoring the handle angle.
    if(umbrella&&q.partner){
      const x=q.partner.x-q.x,z=q.partner.z-q.z
      const side=x*cos(a.mesh.rotation.y)-z*sin(a.mesh.rotation.y)
      const lean=smooth((1.64-x*x-z*z)/1.06)
      hand.rotateZ(-.39*clamp(side,-.79,.79)*lean)
    }
    hand.rotateX(umbrella?weight+.012*swing:-.099*swing)
    hand.rotateZ(.027*cos(walk*.5+seed))
    if(umbrella){
      if(lower)hand.rotateY(.537*lower)
      hand.rotateX(-1.806+2.378*lower)
    }
    if(arm.fingers!==undefined) {
      bones[arm.fingers].rotation.z=umbrella?-.94:-.871
      bones[arm.curl].rotation.z=-1.429
      bones[arm.thumb].rotation.set(.562,-.16,-.425)
    }
  }
  if(q.partner&&a.speech>.003){
    const s=q.partner.id>q.id?-1:1
    const arm=rig.arms[s]
    const rise=q.parcel==='umbrella'&&s===1?0:a.speech*.813
    turn(bones[arm.upper],-.153,.098*s,.257*s,rise)
    turn(bones[arm.lower],-1.285,-.176*s,-.152*s,rise)
    turn(bones[arm.hand],.067,.311*s,.232*s,rise)
    chest.rotation.z+=.046*s*rise
  }
  const wait=q.wait
  if(wait>.001){
    const k=q.sign
    if(q.job==='veranda'&&!q.atStart){
      const watch=wait*smooth((k-.073)/.932)
      const wave=watch*smooth((k-.73)/.612)*smooth((3.021-k)/.77)
      chest.rotation.x-=.241*watch
      head.rotation.x-=.657*watch
      head.rotation.y*=1-watch
      reach(a,-1,[-.336,1.721,.245],[-.963,-.11,.193],
        [-2.99,.228,.513*sin(k*8.437)],wave,.047)
    }
    if(q.job==='ticker'){
      const price=wait*smooth((k-.17)/.93)
      head.rotation.x-=.49*price
      head.rotation.y+=.41*price*sin(k*1.329)
      chest.rotation.x-=.081*price
    }
    if(q.job==='counter'||q.job==='broker'&&!q.atStart){
      const window=q.job==='broker'||q.till===3
      if(window){
        const speak=wait*smooth((k-.446)/.46)*smooth((3.34-k)/.8)
        const hand=wait*smooth((k-2.66)/.73)*smooth((5.03-k)/.63)
        const tap=.007*sin(3.41*k)
        const nod=smooth(1-Math.abs(k-5.99)/.42)
        head.rotation.x+=wait*(.123+.098*nod)+hand*.212
        chest.rotation.x+=.169*hand
        a.speech=speak*(.54+.37*cos(17.14*k))
        const scale=a.mesh.scale.y
        reach(a,-1,[-.085,1.09/scale+tap,.56/scale],[-.728,-1,-.17],[-1.25,-.061,.036],hand,.198)
      }else{
        const lean=wait*sin(1.517*q.seed)
        chest.rotation.z+=.068*lean
        head.rotation.y+=.239*lean
        head.rotation.x-=.111*wait
      }
    }
    if(q.job==='coffee'||q.job==='review'||q.job==='showroom'||q.job==='appointment'||
      q.job==='guild'||q.job==='clock'||q.job==='departures'||q.job==='platform'||q.job==='last tram') {
      const clock=wait*smooth((k-.73)/.61)*smooth((3.3-k)/.72)
      const arm=rig.arms[-1]
      turn(bones[arm.upper],-.43,.249,-.323,clock)
      turn(bones[arm.lower],-1.786,1.013,.037,clock)
      turn(bones[arm.hand],-.218,.237,-.132,clock)
      head.rotation.x+=.423*clock
      head.rotation.y-=.167*clock
      chest.rotation.x+=.077*clock
    }
    if(q.job==='press'&&!q.atStart) {
      const read=wait*smooth((k-.8)/.72)*smooth((6.63-k)/.886)
      const answer=read*smooth((k-3.478)/.674)*smooth((6.17-k)/.819)
      const arm=rig.arms[-1]
      turn(bones[arm.upper],-.625,.087,-.117,answer)
      turn(bones[arm.lower],-1.691,.253,.064,answer)
      turn(bones[arm.hand],-.47,.14,.119,answer)
      head.rotation.x+=.145*read+.039*answer*sin(k*6.5)
      chest.rotation.x+=.042*read
      a.speech=.684*answer
    }
    if(q.job==='taxi'&&!q.atStart||q.job==='port'&&!q.atStart) {
      const ask=smooth((k-.584)/.576)*smooth((3.229-k)/.683)
      const wave=wait*max(ask*(q.job==='taxi'?.56:1),q.hail||0)
      const arm=rig.arms[-1]
      turn(bones[arm.upper],-1.65,.138,-.478,wave)
      turn(bones[arm.lower],-1.074+.094*cos(k*8),.17,.284,wave)
      turn(bones[arm.hand],-.068,.11,.187*sin(k*8.92),wave)
      head.rotation.x-=.094*wave
    }
  }
  if(q.alarmed>.013&&!a.distress){
    // Draw the free hand up to the lapel, still letting the other arm
    // carry a parcel. The hand backs away again as the gaze moves on.
    const shock=q.alarmed
    chest.rotation.x+=.078*shock
    chest.rotation.z-=.043*shock
    if(q.tag%3===0&&q.parcel!=='case'){
      const y=1.302+.031*sin(seed+time*2.13)+.041*shock
      reach(a,-1,[-.105,y,.204],[-.49,-1,-.034],[-2.14,-.31,.692],shock*.976,.42)
    }
  }
}
