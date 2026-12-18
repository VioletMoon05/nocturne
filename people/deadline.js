import * as THREE from 'three'
import { Form, cos, sin, TAU, smooth } from './form.js'
import { reach } from './reach.js'
import { winding } from './call.js'

const vec=()=>new THREE.Vector3()
const cycle=27.12
const beat=(t,a,b,r=.62,f=r)=>smooth(1+(t-a)/r)*smooth(1+(b-t)/f)
const ink=0x0a1020,glass=0x172031,lip=0x323347,gold=0xc18b4b
const brass=0x7b4932,cream=0xe1bf89,sides=[-1,1]

function mount(house,root,name,geometry,material) {
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name='Herald • '+name
  root.add(mesh)
  house.release.push(()=>{geometry.dispose();mesh.removeFromParent()})
  return mesh
}

// A single sheet folded down the middle. Cut both sides from the same
// impression as the desk proofs, but keep circulation copies independent
// so that motion changes neither the atlas nor the static architecture.
export function proof(house,reader,imprint) {
  const rows=8,cols=14,count=(rows+1)*(cols+1)
  const shape=new THREE.BufferGeometry()
  const point=new THREE.BufferAttribute(new Float32Array(count*6),3).setUsage(THREE.DynamicDrawUsage)
  const colors=[],uv=[],index=[]
  for(const side of sides)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
    const u=i/cols,v=j/rows,ix=i+j*(cols+1)+(side>0?count:0)
    const value=(i===7?.811:i===6?.921:i===8?1.067:1)*(.841+.159*v)*(side>0?1:.771)
    colors.push(.62*value,.52*value,.46*value)
    uv.push(((side>0?11.5:547.5)+513*(side>0?u:1-u))/2048,1-(696.5-685*v)/2048)
    if(i===cols||j===rows)continue
    const ax=ix+1,ay=ix+cols+1,far=ay+1
    if(side>0)index.push(ix,ax,ay,ay,ax,far)
    else index.push(ix,ay,ax,ay,far,ax)
  }
  shape.setAttribute('position',point)
  shape.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  shape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  shape.setIndex(index)
  shape.boundingSphere=new THREE.Sphere(vec(),.367)
  const sheet=mount(house,reader.mesh,'first proof',shape,imprint??house.cloth)
  const hand=vec(),offset=vec(),rot=new THREE.Euler()
  let formed=false
  reader.afterPose=(a,time)=>{
    const t=(time+(a.exchange?11.31:0))%cycle,{bones,rig}=a
    const aside=beat(t,6.107,8.255,.472,1.02)+beat(t,18.775,23.285,1.12,1.46)
    const whisper=beat(t,19.314,21.311,.311,.374)
    const nod=beat(t,22.418,22.86,.221,.375)
    const pinch=beat(t,3.09,3.45,.311,.628)+beat(t,15.18,15.67,.477,.761)
    const chest=bones[rig.chest],head=bones[rig.head]
    // At Argent the reader glances up from the Herald to the quote board
    // above eye level. In the pressroom it's the editor on the right.
    chest.rotation.set(.082-(a.exchange?.148:.04)*aside,.026+(a.exchange?.091:.309)*aside,.021*cos(t*1.668))
    head.rotation.set(.586-(a.exchange?.832:.596)*aside+.059*cos(t*1.79)+.137*nod,
      .118*sin(t*2.333)+(a.exchange?.19:.842)*aside,-.034+.077*whisper)
    a.speech=whisper*(.625+.217*cos(time*12.715)+.126*sin(time*25.562))
    const height=a.style.seat?a.style.seat+.471:1.317
    sheet.position.set(.012*cos(t*1.883)+.079*aside,height-.055*aside+.012*cos(time*1.165)+.051*pinch,.362+.052*aside)
    sheet.rotation.set(-.529-.598*aside+.061*cos(time*1.573),.171*aside-.032*sin(t),.031*sin(time*1.123)+.057*pinch)
    const curl=.049+.022*pinch-.022*aside+.004*sin(t*2.016)
    if(!formed||house.camera.position.distanceToSquared(a.position)<16*16){
      formed=true
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const x=i*2/cols-1,y=j*2/rows-1,w=Math.abs(x)
        const dy=.008*w*x*sin(1.144*time)+.005*x*y
        const z=-curl*w*(.716+.257*w)+.014*y*y+.012*x*y*cos(time*1.76)+.003*y*sin(t+9*x)
        const n=i+j*(cols+1)
        point.setXYZ(n,.193*x,.257*y+dy,z-.00045)
        point.setXYZ(n+count,.193*x,.257*y+dy,z+.00045)
      }
      point.needsUpdate=true
      shape.computeVertexNormals()
    }
    for(const s of sides){
      const slot=(s<0?0:cols)+(cols+1)*3
      hand.fromBufferAttribute(point,slot).applyQuaternion(sheet.quaternion).add(sheet.position)
      const pitch=-1.617+.32*aside,yaw=-s*.207,roll=.09*s
      offset.set(.002*s,-.106,.012).applyEuler(rot.set(pitch,yaw,roll,'YXZ'))
      hand.sub(offset)
      reach(a,s,[hand.x,hand.y,hand.z],[.571*s,-1,-.327],[pitch,yaw,roll],1,.615)
    }
  }
  return sheet
}

// The city desk uses a heavy oval desk set with a gravity switch.
// Its dial and ten openings lie on a sloped casting toward the caller.
function set(house,editor) {
  const f=new Form(),x=-.171,z=.53
  const row=(y,w,d,t=0)=>[y,w,d,z+t,x]
  f.loft([row(1.041,.125,.132),row(1.048,.133,.142),row(1.056,.13,.139),
    row(1.063,.131,.134),row(1.082,.123,.127),row(1.104,.106,.102),
    row(1.124,.079,.064,.042),row(1.145,.061,.037,.048)],ink,18)
  f.loft([row(1.054,.131,.138),row(1.056,.132,.14),row(1.059,.131,.137)],brass,18)
  f.loft([row(1.138,.057,.033,.048),row(1.173,.065,.036,.048),
    row(1.19,.078,.034,.048)],glass,14)
  for(const side of sides)for(const k of sides){
    const u=x+.061*side
    f.sweep([[u,1.167,z+.048+.019*k,.009],[u,1.191,z+.048+.024*k,.008],
      [u,1.218,z+.048+.032*k,.0058],[u,1.225,z+.048+.031*k,.004]],.008,gold)
  }
  const dial=(r,a,w)=>[x+r*cos(a),1.119+.462*r*sin(a)+.887*w,.461+.887*r*sin(a)-.462*w]
  const disk=(r,a,w,depth,radius,c,n=14)=>f.sweep([dial(r,a,w),dial(r,a,w+depth)],radius,c,n)
  disk(0,0,-.038,.042,.0675,glass,20)
  disk(0,0,.004,.003,.0679,gold,20)
  disk(0,0,.007,.004,.0652,ink,20)
  disk(0,0,.011,.003,.0615,brass,20)
  disk(0,0,.014,.001,.029,gold)
  disk(0,0,.015,.001,.025,cream)
  disk(0,0,.016,.001,.005,lip)
  for(let k=0;k<10;k++){
    const a=.17+TAU*k/11
    disk(.048,a,.014,.001,.0107,gold,9)
    disk(.048,a,.015,.001,.0097,ink,9)
    disk(.048,a,.016,.001,.0056,cream,8)
  }
  f.sweep([dial(.064,-.342,.009),dial(.062,-.342,.027),dial(.049,-.342,.029)],.0038,gold,6)
  // Pad with a leather backing, thin ruling and a burnt-red margin.
  const strip=(x,z,w,d,y,c)=>f.patch([[x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z]],c)
  strip(.021,.329,.228,.278,1.0415,brass)
  strip(.031,.335,.211,.257,1.044,cream)
  strip(.057,.336,.0016,.256,1.045,0xa83c37)
  for(let j=0;j<16;j++){
    const z=.347+.0149*j
    strip(.035,z,.201,.0012,1.045,0xa28062)
    if(j>5)for(let k=0;k<(j%3===1?2:3);k++){
      strip(.061+k*.058,z+.002,.044+.01*cos(j*9+k),.0037,1.0458,brass)
    }
  }
  const enamel=house.ink(0xffffff,{vertexColors:true,metal:.54,rim:.66,lit:.96,side:THREE.DoubleSide})
  mount(house,editor.mesh,'city desk',f.surface(),enamel)
  const h=new Form()
  h.sweep([[0,-.127,.021,.016],[0,-.097,-.014,.018],[0,-.065,-.02,.022],
    [0,.064,-.02,.02],[0,.095,-.013,.017],[0,.126,.023,.015]],.018,ink,12)
  h.sweep([[.012,-.075,-.035],[.012,.073,-.035]],.0017,lip,5)
  for(const s of sides){
    const y=.116*s,r=s>0?.042:.046
    h.oval(0,y,.005,.036,.038,.034,glass,12)
    h.sweep([[0,y,.012,.031],[0,y,.026,.032],[0,y,.043,r],[0,y,.054,r],
      [0,y,.061,r-.009]],r,ink,14)
    h.sweep([[0,y,.046],[0,y,.048]],r+.001,brass,14)
    h.sweep([[0,y,.06],[0,y,.063]],r-.012,glass,12)
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      h.sweep([[.018*cos(a),y+.018*sin(a),.062],[.018*cos(a),y+.018*sin(a),.064]],.0036,ink,5)
    }
  }
  const p=new Form()
  p.sweep([[0,0,0,.0013],[.009,.013,-.012,.0054],[.079,.106,-.123,.0056]],.005,0x6b2121,8)
  p.sweep([[.077,.103,-.12],[.084,.113,-.131]],.006,gold,8)
  p.sweep([[.084,.113,-.131],[.091,.122,-.141]],.006,lip,8)
  return {
    receiver:mount(house,editor.mesh,'night line',h.surface(),enamel),
    pen:mount(house,editor.mesh,'reporter’s pencil',p.surface(),house.cloth),
    cord:winding(house,{detail:editor.mesh},vec().set(-.286,1.082,.482))
  }
}

function reporter(house,editor) {
  const {receiver,pen,cord}=set(house,editor)
  const rest=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,-Math.PI/2))
  const close=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.898,Math.PI/2,-.052))
  const hook=vec().set(-.171,1.196,.578)
  const ear=vec(),knob=vec(),palm=vec(),offset=vec()
  const rot=new THREE.Euler(),twist=new THREE.Quaternion(),turnGrip=new THREE.Quaternion()
  const thumbLine=vec().set(.434,-.532,.727).normalize(),handle=vec()
  const sounds=[[5.425,'ring'],[6.986,'receiver'],[17.114,'replace']]
  let last=-1
  editor.calling=true
  editor.afterPose=(a,time)=>{
    const t=time%cycle
    const {bones,rig}=a
    const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
    const dist=house.camera.position.distanceToSquared(a.position)
    if(last>=0&&t-last>0&&t-last<.24&&dist<13**2) {
      for(const [at,cue] of sounds)if(last<at&&t>=at)
        house.sound?.play?.(cue,a.position.x-.171,1.324,a.position.z+.53)
    }
    last=t
    const ring=beat(t,5.924,6.761,.349,.69)
    const lift=beat(t,8.018,16.094,1.085,1.068)
    const hold=beat(t,6.88,17.268,.884,.756)
    const note=beat(t,10.648,14.362,.959,.756)
    const repeat=beat(t,21.426,22.799,.287,.373)
    const tell=beat(t,8.317,9.857,.223,.419)+beat(t,14.56,15.614,.342,.33)
    const glance=beat(t,18.885,23.491,1.329,1.294)
    const nod=beat(t,21.185,21.482,.24,.327)
    const idle=beat(t,7.907,16.171,.79,.536)-note
    const paused=Math.max(glance,idle,.79*ring)
    chest.rotation.set(.211-.174*paused,-.162*hold-.319*glance,.023*sin(t*2.343))
    head.rotation.set(.591-.578*paused+.103*nod+.084*tell*cos(time*3.72),
      .036-.41*ring-.849*glance+.083*sin(1.348*t),.091*lift-.028*paused)
    if(a.greeting>0){
      const r=a.greeting
      const hello=smooth((1.81-r)/.48)*smooth(r/.53)
      head.rotation.y+=.649*hello*(a.attention-head.rotation.y-chest.rotation.y)
      head.rotation.x+=hello*(.012-.661*head.rotation.x)+.166*smooth(1-Math.abs(r-.857)/.48)
    }
    a.speech=(tell+.857*repeat)*(.49+.276*sin(time*14.913)+.169*cos(time*26.203))

    // A pencil stops for the bell, follows the new line, and lifts again
    // to call the reader over. Its nib never moves below the writing pad.
    const row=Math.floor(t*5/cycle)%3
    const pass=(t*10/cycle)%1
    const press=beat(pass,.134,.812,.118,.164)
    const x=.068+.136*smooth(pass)+.006*sin(time*25.553)
    const z=.476-.031*row+.005*cos(time*29.6)
    const eraser=beat(t,22.137,22.757,.4,.436)
    pen.position.set(x+.015*paused-.086*eraser,1.046+.011*(1-press)+.142*paused+.079*eraser,z-.111*paused)
    pen.rotation.set(-.16*paused,.148*paused,-.027*cos(t*11)-.549*eraser)
    const p=pen.position
    reach(a,1,[p.x+.083,p.y+.079,p.z-.119],
      [.642,-1,-.091],[-1.216,-.393,-.064],1,.9)

    receiver.quaternion.copy(rest).slerp(close,lift)
    ear.set(-.094,.11,.003).applyQuaternion(head.quaternion).add(head.position)
      .applyQuaternion(chest.quaternion).add(chest.position)
      .applyQuaternion(hip.quaternion).add(hip.position)
    knob.set(0,.116,.062).applyQuaternion(receiver.quaternion)
    receiver.position.copy(hook).lerp(ear.sub(knob),lift)
    const turn=4*lift*(1-lift)
    receiver.position.x-=.101*turn
    receiver.position.y+=.119*turn
    receiver.position.z-=.042*turn
    palm.set(0,0,-.021).applyQuaternion(receiver.quaternion).add(receiver.position)
    reach(a,-1,[-.241+.058*glance,1.177+.047*glance,.18+.014*sin(time)],
      [-.549,-1,-.087],[-.971,.372,-.102],1,.474)
    const pitch=-1.594-1.136*lift,yaw=.102+1.998*lift,roll=.079-.066*lift
    // Find the crease between the thumb and the returning fingers.
    // Rotate the cuff to fit the handle before solving for the elbow.
    turnGrip.setFromEuler(rot.set(pitch,yaw,roll,'YXZ'))
    handle.copy(thumbLine).applyQuaternion(turnGrip)
    knob.set(0,1,0).applyQuaternion(receiver.quaternion)
    turnGrip.premultiply(twist.setFromUnitVectors(handle,knob))
    offset.set(.00102,-.07152,-.04232).applyQuaternion(turnGrip)
    rot.setFromQuaternion(turnGrip,'YXZ')
    palm.sub(offset)
    reach(a,-1,[palm.x,palm.y,palm.z],[-.622,-1,.173],[rot.x,rot.y,rot.z],hold,.938)
    if(hold>.001) {
      const arm=rig.arms[-1],hand=bones[arm.hand].quaternion
      const spin=.72*Math.atan2(hand.y*Math.sign(hand.w),Math.abs(hand.w))*hold
      twist.set(0,sin(spin),0,cos(spin))
      bones[arm.lower].quaternion.multiply(twist)
      hand.premultiply(twist.invert())
    }
    if(dist<24**2)cord(receiver,t)
  }
}

export function pressDesk(cast,worker) {
  const house=cast.house
  const office=house.scene.getObjectByName('Herald • the late edition')
  if(!office)return
  const reader=worker('gown',4,-91.1,.12,5.84,0,351,{})
  const editor=worker('supper',2,-89.1,.12,5.84,0,353,{})
  proof(house,reader,office.userData.imprint)
  reporter(house,editor)
}
