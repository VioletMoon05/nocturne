import * as THREE from 'three'
import {ankleFrame,reach,stand} from './brace.js'
import {clamp,max,min,mix,smooth} from './form.js'

const P=Math.PI,sides=[-1,1]
const turn=new THREE.Quaternion(),relative=new THREE.Quaternion(),euler=new THREE.Euler()
const pelvis=new THREE.Quaternion(),thorax=new THREE.Quaternion(),limb=new THREE.Quaternion()
const target=new THREE.Quaternion(),point=new THREE.Vector3()
const phase=(u,a,b)=>smooth((u-a)/(b-a))
const rotation=(out,x,y,z)=>out.setFromEuler(euler.set(x,y,z))
const local=(parent,world)=>relative.copy(parent).invert().multiply(world)

// Work in the original rig's joint space. The moving frame at contact
// matters: a hand holding a case and a swinging hand start differently.
export function capture(a) {
  return a.bones.map(b=>b.quaternion.clone())
}
function joint(r,i,q,amount){
  const b=r.actor.bones[i]
  if(amount<1)b.quaternion.slerpQuaternions(r.from[i],q,amount)
  else b.quaternion.copy(q)
}

const wrist=new THREE.Vector3(),pole=new THREE.Vector3(),mark=new THREE.Vector3()
const ankle=new THREE.Vector3(),chest=new THREE.Vector3(),support=new THREE.Vector3()
const groundQ=new THREE.Quaternion(),toe=new THREE.Quaternion(),handQ=new THREE.Quaternion()
const up=new THREE.Vector3(0,1,0),across=new THREE.Vector3(1,0,0)
const wave=(u,a,b,c)=>phase(u,a,b)*(1-phase(u,b,c))

// Save the live ankle marks before locomotion hands the body over. One
// shoe bears weight while its partner takes a short, unsuccessful step.
export function plant(a,r,available){
  const {mesh}=a
  const feet=r.feet={}
  for(const side of sides){
    const {p,q}=feet[side]=ankleFrame(a,side)
    p.multiply(mesh.scale).applyQuaternion(mesh.quaternion).add(a.position)
    q.premultiply(mesh.quaternion)
  }
  const gap=feet[1].p.y-feet[-1].p.y
  r.step=Math.abs(gap)>.023?Math.sign(gap):r.side
  const x=r.step*.205*mesh.scale.x,z=(r.front?.287:-.196)*mesh.scale.z
  const w=Math.sin(r.yaw),b=Math.cos(r.yaw)
  const nx=r.sx+x*b+z*w,nz=r.sz-x*w+z*b
  const free=available(nx,nz,.128)&&available(nx+w*.154,nz+b*.154,.083)
  r.catch=free?new THREE.Vector3(nx,0,nz):feet[r.step].p
  r.close=!available(r.sx+Math.sin(r.facing)*.45,r.sz+Math.cos(r.facing)*.45,.164)
  r.tight=!!(r.awayX||r.awayZ)
}

const soles=new WeakMap()
function heel(a,side,q){
  const {mesh,rig,bones}=a,geometry=mesh.geometry
  if(!soles.has(geometry)){
    const {position}=geometry.attributes
    const {points,joints}=samples(geometry)
    const shoes={}
    for(const s of sides){
      const ids=rig.legs[s],sole=shoes[s]=[]
      const origin=bones[ids.hip].position.clone().add(bones[ids.knee].position).add(bones[ids.foot].position)
      origin.y+=.941
      for(let j=0;j<points.length;j++)if(joints[j]===ids.foot)
        sole.push(new THREE.Vector3().fromBufferAttribute(position,points[j]).sub(origin))
    }
    soles.set(geometry,shoes)
  }
  let low=-.052
  for(const p of soles.get(geometry)[side])low=min(low,support.copy(p).applyQuaternion(q).y)
  return .003-low
}

// The initial marks are in the street, including when the body was
// turning. The catch and release marks belong to the landing direction.
function footwork(a,r,side,u) {
  const {mesh,position:p,bones,rig}=a,scale=mesh.scale
  const {p:start,q}=r.feet[side],step=side===r.step
  const k=r.variation,front=r.front
  const stepTime=phase(u,.043,.29+.038*k)
  const carry=r.vehicle?phase(u,0,.21):0
  const peel=step?phase(u,.373,.817):phase(u,.508,.789)
  const extend=front?phase(u,step?.314:.292,.581):peel
  const lift=step?Math.sin(stepTime*P)*(r.tight?.625:1):0
  const release=Math.sin(extend*P)
  const yaw=mesh.rotation.y
  mark.copy(start)
  if(step)mark.lerp(r.catch,stepTime)
  if(carry){
    mark.x+=carry*(p.x-r.sx)
    mark.z+=carry*(p.z-r.sz)
  }
  const h=r.floor(mark.x,.12,mark.z)
  const w=mark.x-p.x,v=mark.z-p.z
  const mx=(w*Math.cos(yaw)-v*Math.sin(yaw))/scale.x
  const mz=(w*Math.sin(yaw)+v*Math.cos(yaw))/scale.z
  // After the heels leave the street one leg goes nearly straight,
  // while the folded knee rolls out. Let the two shoes settle in turn.
  const rest=front?0:phase(u,step?.697:.647,step?1.071:.998)
  const outward=step?.244+.077*k+.053*rest:.148+.053*k
  const extension=step?.531+.101*k+.014*rest:.766+.038*k+.04*rest
  const tz=front?(step?-.265:-.481):extension
  const tx=side*(front?step?.181:.152:outward)
  const pitch=front?(step?1.88:2.06)*extend:(step?-.612-.177*k:-1.226)*extend
  const opened=side*(.114+(step?.365:.244)*extend+(step?.192:.082)*rest)
  toe.setFromAxisAngle(up,opened).multiply(turn.setFromAxisAngle(across,pitch-.242*lift))
  groundQ.setFromAxisAngle(up,-yaw).multiply(q).slerp(toe,max(extend,step?stepTime:carry))
  const rise=step?.084+.04*k:.019
  const floor=mix(h,p.y,extend*extend)
  const startY=(start.y-p.y)/scale.y
  const high=heel(a,side,groundQ)+(floor-p.y)/scale.y
  const y=max(high,mix(startY,high,phase(u,0,step?.248:.124)))
  ankle.set(mix(mx,tx,extend),y+rise*lift+(step?.113:.066)*release,mix(mz,tz,extend))
  const bend=front?extend*1.21:-extend*1.57
  pole.set(side*(.101+extend*(step?.592+.562*rest:.248)+(r.tight?1.046*(1-extend):0)),-Math.sin(bend),Math.cos(bend))
  stand(a,side,ankle,groundQ,pole,phase(u,0,.084),r.from)

  if(!front)return
  // Let the knee touch first. After contact the instep trails the
  // thigh and the loose heel takes a short secondary arc of its own.
  const knee=step?phase(u,.536,.902):phase(u,.474,.845)
  const flex=wave(u,.535,step?.81:.723,1.049)
  const spread=side*(step?.142+.09*k:.062)
  // Keep the first knee near a fixed mark on the pavement. The
  // pelvis continues forward above it as that leg unfolds.
  const ahead=((r.tx-p.x)*Math.sin(yaw)+(r.tz-p.z)*Math.cos(yaw))/scale.z
  const legAngle=Math.asin(clamp(((step?.362:.411)-ahead)/.426,-.6,.983))
  const thigh=mix(legAngle,1.462+(step?0:.041),phase(u,.685,.884))
  const shin=mix(step?1.859:1.77,1.624,knee)+flex*(step?.589:.147)
  rotation(limb,thigh,.072*side,spread)
  rotation(target,shin,.073*side,spread*.941)
  const t=phase(u,step?.369:.344,step?.538:.515)
  const leg=rig.legs[side]
  bones[leg.hip].quaternion.slerp(local(bones[rig.hip].quaternion,limb),t)
  bones[leg.knee].quaternion.slerp(local(limb,target),t)
  // A high heel comes down on its toe. The broader shoe rolls
  // farther onto its outer edge as the trailing leg loses tension.
  const relax=phase(u,.684,1.074)*(a.style.woman?-.417:1)
  const pitchOut=shin+.371+.067*k-(step?.342:.193)*knee+.092*relax
  const turnOut=.217+(step?.136:.261)*knee+(step?.072:.205)*relax
  rotation(limb,pitchOut,side*turnOut,spread)
  bones[leg.foot].quaternion.slerp(local(target,limb),t)
}

// The inside hand catches the coat. Its partner reaches behind the
// hips, opens the palm and takes weight before the shoulder rolls down.
// In a forward stumble the hands arrive at different times and the
// elbows fold outward about the two contacts.
function postArm(a,r,side,u){
  const {bones,rig}=a,s=r.side,k=r.variation
  const front=r.front,outer=side===s,held=side>0&&a.style.item==='case'
  const angle=phase(u,.086,.322+.046*k)
  const jolt=wave(u,.021,.142,.357)
  const escape=phase(u,.357,.702)
  const follow=wave(u,.535,.731,1.071)
  const width=a.style.woman?.195:.24
  const settle=phase(u,.713,1.116)
  const weight=phase(u,.031,outer?.193:.218)
  if(!outer&&!front&&!held){
    // Knuckles slide down the lapel as the elbow loses its support.
    wrist.set(side*mix(width+.064*jolt,.128+.052*settle,angle),
      -.229+.369*angle+.074*follow-.159*settle,.166+.081*jolt+.061*angle+.064*follow-.022*settle)
    pole.set(side*(.45+.238*settle),-1,-.337-.434*settle)
    rotation(handQ,-.671-.857*angle,.054*side,-side*(.183+1.14*angle))
  }else{
    const back=!front
    const spread=held?.161:back?.239:outer?.116:.033
    wrist.set(side*(width+.042+.109*jolt+spread*angle),-.26+.091*jolt+angle*(back?.092:.245),
      .113+.12*jolt+(back?-.237:outer?.358:.426)*angle)
    if(r.close&&front){
      wrist.z*=.29
      wrist.y+=.199*angle
      wrist.x=mix(wrist.x,side*.154,phase(u,.035,.16))
    }
    pole.set(side*.529,-.946,-.281)
    rotation(handQ,held?0:-.648-.251*jolt,.114*side,.097*side)
    const load=back?phase(u,.327,.671):outer?phase(u,.318,.631):phase(u,.389,.688)
    const x=side*(held?.46:back?.508+.071*k:outer?.407:.267+.038*k)
    const z=back?-.113-.073*k:outer?.602+.092*k:.711+.088*k
    const track=back?.622:.663
    const h=held?.117:.045
    const supportY=mix(h+.168,h,phase(u,.425,track))
    // A street-space mark stays behind the wrist as the trunk continues
    // past it. Convert to chest space only after resolving the roll.
    const yaw=a.mesh.rotation.y,w=Math.sin(yaw),b=Math.cos(yaw)
    const dx=r.tx-a.position.x,dz=r.tz-a.position.z
    mark.set(x+(dx*b-dz*w)/a.mesh.scale.x,supportY,z+(dx*w+dz*b)/a.mesh.scale.z)
    const wx=r.tx+x*b*a.mesh.scale.x+z*w*a.mesh.scale.z
    const wz=r.tz-x*w*a.mesh.scale.x+z*b*a.mesh.scale.z
    const floor=r.floor(wx,.12,wz)
    if(r.station||floor>-.08&&floor<.49)mark.y+=(floor-a.position.y)/a.mesh.scale.y
    groundQ.copy(thorax).invert()
    wrist.lerp(mark.sub(chest).applyQuaternion(groundQ),load)
    mark.set(side*(back?1.03:.871),back?-.017:.076,-.797)
    pole.lerp(mark.applyQuaternion(groundQ),load)
    rotation(target,0,held?.116:side*(back?-.563:-1.45),side*1.571)
    if(held)target.slerp(turn.identity(),1-phase(u,.134,.538))
    handQ.slerp(target.premultiply(groundQ),held?1:escape)
  }
  reach(a,side,wrist,pole,handQ,weight,r.from)
  const arm=rig.arms[side]
  if(arm.fingers!==undefined){
    const close=held?.895:.044+.391*jolt+.117*settle
    joint(r,arm.fingers,rotation(turn,0,0,-side*close),weight)
    joint(r,arm.curl,rotation(turn,0,0,-side*close*1.14),weight)
    joint(r,arm.thumb,rotation(turn,.522*close,-.13*side*close,-.3*side*close),weight)
  }
}

// The chest answers immediately. Head, hands and feet are late by
// different amounts. Acceleration builds through the knees and breaks
// at the seat or leading knee, well before the shoulder hits the street.
function collapse(a,r,u){
  const {rig,bones}=a,hip=bones[rig.hip],s=r.side,k=r.variation
  const front=r.front,sign=front?1:-1
  const shock=wave(u,0,.111,.302)
  const catchStep=wave(u,.066,.314,.601)
  const tuck=wave(u,.137,.341,.766)
  const give=phase(u,.092,.46)
  const drop=front?phase(u,.447,.878):phase(u,.316,.801)
  const hit=wave(u,.753,.861,1.017)
  const roll=phase(u,.539,1.082)
  const recoil=wave(u,.031,.158,.34)
  const brace=phase(u,.251,.811)
  const forward=front?phase(u,.147,.78):phase(u,.4,.873)
  const twist=s*(.263*shock+.314*catchStep+.217*brace)
  const curl=-s*sign*(.098*give+(.191+.177*k)*roll)
  const seat=front?(a.style.woman?.21:.086)*roll:0
  const pitch=sign*(1.566*drop+.044*shock+.174*give*(1-drop))+seat
  const lean=-s*(.062*shock+.086*tuck+.107*brace-.073*roll)
  const settle=wave(u,.834,.951,1.109)
  const bow=sign*(1.573*forward+(r.tight?-.131:.226)*shock+.095*hit-.031*settle)+(front?.219:.237)*tuck+.27*seat
  rotation(pelvis,pitch,curl*.536+.124*twist,lean*.493)
  joint(r,rig.hip,pelvis,phase(u,0,.114))
  rotation(thorax,bow,curl+twist*(1-roll),lean)
  joint(r,rig.chest,local(pelvis,thorax),phase(u,0,.081))
  joint(r,rig.head,rotation(turn,-sign*.166*recoil+.31*tuck-sign*.143*hit+(front?.089:-.142)*roll,
    -s*(.194*shock+.222*tuck+roll*(front?1.164:.57)),s*(.124*recoil-.069*roll)),phase(u,.013,.143))
  const hem=front?.281*give-.161*roll:-.179*give+.147*roll
  joint(r,rig.skirt,rotation(turn,hem,-.078*twist,-s*.104*catchStep),phase(u,0,.217))
  const buckle=clamp((u-.245)/.408)
  const fall=front?.318*buckle*buckle+.354*phase(u,.573,.872):.645*buckle*buckle
  const level=mix(r.origin.y,.941,phase(u,.199,.566))-.043*shock-.072*give-fall+.011*settle+.226*seat
  hip.position.set(r.origin.x*(1-give)+s*(.046*catchStep+.052*brace-.039*roll),level,
    r.origin.z*(1-give)+sign*((r.tight?-.019:.037)*shock-.027*catchStep))
  pelvis.copy(hip.quaternion)
  thorax.multiplyQuaternions(pelvis,bones[rig.chest].quaternion)
  chest.copy(bones[rig.chest].position).applyQuaternion(pelvis).add(hip.position)
  for(const side of sides){
    footwork(a,r,side,u)
    postArm(a,r,side,u)
  }
  hip.position.y=0
}

// A brush is recoverable. The near shoe takes a short step, the other
// comes under the hips and the hands ease back into the live walk pose.
function stumble(a,r,f,u){
  const {rig,bones,steps,mesh,position:p}=a,hip=bones[rig.hip],s=r.side
  const power=mix(.351,1,phase(r.power,.18,.706))
  const shock=wave(u,0,.143,.376)*power
  const lean=phase(u,.043,.414)*(1-phase(u,.529,1.135))*power
  const weight=phase(u,0,.078)
  const who=r.front?1:-1
  if(f<1){
    for(let i=0;i<bones.length;i++)bones[i].quaternion.slerp(r.from[i],1-f)
    hip.position.lerp(r.origin,1-f)
  }
  hip.position.y-=.231*lean+.057*shock
  hip.position.x+=s*(.059*lean-.027*shock)
  hip.position.z+=who*(.058*shock-.042*lean)
  hip.rotation.x+=.186*lean
  hip.rotation.y-=.137*s*lean
  hip.rotation.z-=.092*s*lean
  const spine=bones[rig.chest],head=bones[rig.head]
  spine.rotation.x+=.354*lean+who*.239*shock
  spine.rotation.y+=s*(.249*lean+.087*shock)
  spine.rotation.z-=s*.097*lean
  head.rotation.x+=.08*shock-.38*lean
  head.rotation.y-=s*.291*lean
  bones[rig.skirt].rotation.x-=.137*lean
  const yaw=mesh.rotation.y,dx=Math.cos(yaw),dz=Math.sin(yaw)
  const carry=r.vehicle?phase(Math.hypot(p.x-r.sx,p.z-r.sz),.047,.537):0
  const w=Math.sin(r.yaw),b=Math.cos(r.yaw)
  for(const side of sides){
    const step=side===r.step
    const land=step?phase(u,0,.401):phase(u,.317,.743)
    const shift=step?phase(u,.624,1.014):phase(u,.913,1.232)
    const contact=r.feet[side],station=steps?.[side]
    if(station){
      // Put each catch step on the street, not under a translating hip.
      // Let a moving wing carry the first footprint only once the leg
      // runs out of reach. The last small step returns to the gait marks.
      const lock=1-land
      const arc=Math.sin(land*P),close=Math.sin(shift*P)
      const time=step?.498:.786
      const t=1-(1-time/.826)**r.glide
      const lateral=side*(.173+.072*power)*mesh.scale.x
      const forward=who*(step?.172:-.131)*mesh.scale.z
      const mx=mix(r.sx,r.tx,t)-p.x,mz=mix(r.sz,r.tz,t)-p.z
      const relax=min(1,.214/max(.001,Math.hypot(mx,mz)))
      const nearX=contact.p.x-p.x+(p.x-r.sx)*carry
      const nearZ=contact.p.z-p.z+(p.z-r.sz)*carry
      const x=mix(nearX,mx*relax+lateral*b+forward*w,land)
      const z=mix(nearZ,mz*relax-lateral*w+forward*b,land)
      const angle=r.yaw-yaw+side*(.169+.107*power)
      toe.setFromAxisAngle(up,angle).multiply(turn.setFromAxisAngle(across,(step?-.257:.374)*arc))
      groundQ.setFromAxisAngle(up,-yaw).multiply(contact.q).slerp(toe,1-lock)
        .slerp(station.rotation,shift)
      const floor=r.floor(x+p.x,.12,z+p.z)
      const h=heel(a,side,groundQ)+(floor-p.y)/mesh.scale.y
      const lift=max(0,(contact.p.y-p.y)/mesh.scale.y-h)*lock
      ankle.set((x*dx-z*dz)/mesh.scale.x,h+lift,(x*dz+z*dx)/mesh.scale.z)
        .lerp(station.end,shift)
      ankle.y+=power*(arc*(step?.143:.087)+.058*close+.062*Math.sin(carry*P)*(1-land))
      stand(a,side,ankle,groundQ,pole.set(side*.243,0,1),weight,r.from)
    }
    if(side>0&&(a.style.item||a.promenade?.parcel))continue
    const high=side===s
    const height=high?.106+.094*lean:-.052
    wrist.set(side*(high?.315:.411),height,(high?.318:.22)+.087*lean)
    pole.set(side*.814,-1,-.364)
    rotation(handQ,high?-2.077:-1.076,side*.25,side*.135)
    const guard=wave(u,high?.018:.059,high?.282:.378,high?.989:1.113)
    reach(a,side,wrist,pole,handQ,guard*(.53+.47*power))
  }
  hip.position.y=0
}

// Silhouettes differ at the shoulders, heels, brims and hems. Keep a
// small set of extreme vertices per joint, measured once on the actual
// wardrobe. During the fall only these contacts need to be skinned on CPU.
const patches=new WeakMap()
function samples(geometry){
  if(patches.has(geometry))return patches.get(geometry)
  const {position,skinIndex,skinWeight}=geometry.attributes
  const faces=[],directions=[]
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)
    if(x||y||z){
      directions.push(x,y,z)
      if(x&&y&&z)directions.push(2*x,y,z,x,2*y,z,x,y,2*z)
    }
  const n=directions.length/3
  // Cropped garments retain sole samples for stride. Only triangles
  // in use can stop a fall. The leading skin weight can be zero.
  const used=geometry.index&&new Uint8Array(position.count)
  if(used)for(const i of geometry.index.array)used[i]=1
  const index=skinIndex.array,weight=skinWeight.array
  const dominant=new Uint16Array(position.count)
  for(let i=0;i<position.count;i++){
    if(used&&!used[i])continue
    let a=i*4,b=a+1
    if(weight[a]<weight[b]){a++;b--}
    for(let j=i*4+2;j<i*4+4;j++){
      if(weight[j]>weight[a]){b=a;a=j}
      else if(weight[j]>weight[b])b=j
    }
    // Include both the rigid panels and the softer seams between joints.
    dominant[i]=index[a]
    const share=weight[a]
    const other=share>.975?0:index[b]+1
    const bone=(index[a]*64+other)*3+(share>.847?2:share>.628?1:0)
    const f=faces[bone]??(faces[bone]={values:new Float32Array(n).fill(-Infinity),ids:new Uint32Array(n)})
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    for(let k=0,j=0;k<n;k++,j+=3){
      const w=x*directions[j]+y*directions[j+1]+z*directions[j+2]
      if(w>f.values[k]){f.values[k]=w;f.ids[k]=i}
    }
  }
  const ids=new Set()
  for(const f of faces)if(f)for(const i of f.ids)ids.add(i)
  const points=Uint32Array.from(ids)
  const patch={points,joints:Uint16Array.from(points,i=>dominant[i])}
  patches.set(geometry,patch)
  return patch
}
// Actor meshes are attached to their skeleton. Combining the bone
// transforms once per pose avoids four matrix products for each small
// sample. Read the same four bone weights that drive the rendered skin.
const matrix=new THREE.Matrix4()
function measure(a,r,patch,settling,contacts){
  const {mesh,bones}=a,{geometry,skeleton}=mesh
  const {position,skinIndex,skinWeight}=geometry.attributes
  const pos=position.array,index=skinIndex.array,weight=skinWeight.array
  const m=r.palette??=new Float32Array(16*bones.length)
  for(let i=0;i<bones.length;i++)
    matrix.multiplyMatrices(bones[i].matrixWorld,skeleton.boneInverses[i])
      .multiply(mesh.bindMatrix).toArray(m,16*i)
  if(contacts)for(const k of contacts.parts)k.low=1
  let core=.103
  const {points,joints}=patch
  for(let n=0;n<points.length;n++){
    const i=points[n]
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
    let wx=0,wy=0,wz=0
    for(let j=i*4;j<i*4+4;j++){
      const w=weight[j]
      if(!w)continue
      const k=index[j]*16
      wx+=w*(m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12])
      wy+=w*(m[k+1]*x+m[k+5]*y+m[k+9]*z+m[k+13])
      wz+=w*(m[k+2]*x+m[k+6]*y+m[k+10]*z+m[k+14])
    }
    if(wy+core>.503&&!contacts)continue
    const floor=r.floor(wx,.12,wz)
    if(!r.station&&(floor>.49||floor<-.08))continue
    const d=wy-floor
    const part=contacts&&contacts[joints[n]]
    // A heavy coat or skirt can touch below the hip. Let the fabric
    // support the pelvis, while the knee still limits the leg rotation.
    const handle=part&&(!part.leg||y<.604)?part:null
    if(!settling||!handle||part.leg&&y>.413)core=max(core,.0045-d)
    if(handle&&d<handle.low){handle.low=d;handle.at.set(wx,wy,wz)}
  }
  return core
}
// Once a shoulder takes weight, gravity settles each loose sleeve and
// shoe independently. Measure the actual skin under the limb and tip the
// whole chain about the shoulder or thigh. This keeps a thick lapel or a
// rolled hip from suspending a hand or a heel a few inches above the kerb.
const axis=new THREE.Vector3(),jointOrigin=new THREE.Vector3()
function settle(a,r,patch,weight,distal=false){
  const {rig,bones,mesh}=a
  if(!r.ends){
    const primary=r.handles=[],tips=r.tips=[]
    r.ends=primary.parts=[]
    tips.parts=[]
    function chain(group,pivot,ids,limit=.414){
      const arm={pivot:bones[pivot],at:new THREE.Vector3(),low:1,limit}
      group.parts.push(arm)
      for(const id of ids)if(id!==undefined)group[id]=arm
      return arm
    }
    chain(primary,rig.head,[rig.head])
    for(const side of sides){
      const l=rig.legs[side],b=rig.arms[side]
      chain(primary,l.hip,[l.hip,l.knee,l.foot],r.front?.17:.414).leg=true
      if(r.front)chain(tips,l.knee,[l.foot],side===r.step?.152:.11)
      const reaches=r.front||side===r.side
      const fingers=[b.hand,b.fingers,b.curl,b.thumb]
      chain(primary,b.upper,[b.lower,b.hinge,...fingers],reaches?.384:.287)
      if(reaches)chain(tips,b.lower,fingers,.289).palm=bones[b.hand]
    }
  }
  const contacts=distal?r.tips:r.handles
  let core=measure(a,r,patch,true,contacts)
  if(!distal&&weight>.01){
    // A brim or a tall collar can touch before the shoulder. Absorb
    // their height through the spine, without lifting the whole back.
    const error=r.ends[0].low+core-.012
    if(Math.abs(error)>.001){
      const spine=bones[rig.chest],hip=bones[rig.hip]
      axis.copy(across).applyQuaternion(turn.copy(hip.quaternion).invert())
      const angle=(r.front?1:-1)*clamp(error*2.204,-.215,.194)*smooth(Math.abs(error)/.012)*weight
      target.copy(spine.quaternion)
      spine.quaternion.premultiply(turn.setFromAxisAngle(axis,angle))
      target.premultiply(turn.copy(spine.quaternion).invert())
      for(const side of sides)bones[rig.arms[side].upper].quaternion.premultiply(target)
      mesh.updateMatrixWorld(true)
      core=measure(a,r,patch,true,contacts)
    }
  }
  for(const {pivot,at,low,limit,palm} of contacts.parts){
    if(low>=1)continue
    jointOrigin.setFromMatrixPosition(pivot.matrixWorld)
    // Maintain the resting palm angle while the elbow yields.
    if(palm)point.setFromMatrixPosition(palm.matrixWorld).sub(jointOrigin)
    else point.subVectors(at,jointOrigin)
    const horizontal=Math.hypot(point.x,point.z)
    const head=pivot===bones[rig.head]
    if(horizontal<(head?.026:.082))continue
    const target=point.y-(low+core-.009)
    const change=Math.atan2(point.y,horizontal)-Math.asin(clamp(target/point.length(),-.999,.999))
    axis.set(point.z,0,-point.x).normalize()
    pivot.parent.getWorldQuaternion(turn).invert()
    axis.applyQuaternion(turn)
    if(palm)handQ.copy(pivot.quaternion)
    pivot.quaternion.premultiply(turn.setFromAxisAngle(axis,weight*(head?clamp(change,-.195,.256):clamp(change,-.261,limit))))
    if(palm)palm.quaternion.premultiply(turn.copy(pivot.quaternion).invert().multiply(handQ))
  }
  if(distal)sleeves(a)
  mesh.updateMatrixWorld(true)
}
function sleeves({rig,bones}){
  for(const side of sides){
    const arm=rig.arms[side]
    if(arm.hinge!==undefined)bones[arm.hinge].quaternion.identity().slerp(bones[arm.lower].quaternion,.5)
  }
}
function land(a,r){
  const {rig,bones,mesh}=a,hip=bones[rig.hip]
  sleeves(a)
  mesh.updateMatrixWorld(true)
  const patch=samples(mesh.geometry)
  if(a.defeated&&r.age>.711*r.duration){
    const time=r.age/r.duration
    settle(a,r,patch,phase(time,.711,1.041))
    if(time>.799)settle(a,r,patch,phase(time,.799,1.112),true)
  }
  const lift=measure(a,r,patch,false,r.handles)
  r.height=lift+r.loft
  hip.position.y=r.height/mesh.scale.y
}

// Freeze only the articulated axes needed by the walking solver. Their
// projection follows the real wrist/elbow bends and foot separation. No
// bone updates, geometry scans or temporary vectors during a foot query.
function traceBody(a,r){
  const {rig,bones,mesh}=a
  mesh.updateMatrixWorld(true)
  const caseInHand=a.style.item==='case'
  const axes=r.axes??(r.axes=new Float32Array((caseInHand?17:15)*8))
  const size=mesh.scale.y
  let n=0
  function axis(from,to,radius,part,y=0,z=0,fy=0,fz=0){
    const u=bones[from].matrixWorld.elements
    const v=bones[to].matrixWorld.elements
    axes[n++]=u[12]+fy*u[4]+fz*u[8]
    axes[n++]=u[14]+fy*u[6]+fz*u[10]
    axes[n++]=u[13]+fy*u[5]+fz*u[9]
    axes[n++]=v[12]+y*v[4]+z*v[8]
    axes[n++]=v[14]+y*v[6]+z*v[10]
    axes[n++]=v[13]+y*v[5]+z*v[9]
    axes[n++]=radius*size;axes[n++]=part
  }
  axis(rig.hip,rig.chest,.179,0)
  axis(rig.chest,rig.head,.201,0,-.036)
  axis(rig.head,rig.head,.128,1,.153,.007)
  for(const side of sides){
    const b=rig.arms[side],l=rig.legs[side]
    axis(b.upper,b.lower,.089,2)
    axis(b.lower,b.hand,.069,2)
    axis(b.hand,b.hand,.058,2,-.123,.009)
    axis(l.hip,l.knee,.119,3)
    axis(l.knee,l.foot,.084,3)
    axis(l.foot,l.foot,.066,3,-.035,.149)
  }
  // The rigid case stays with the wrist. Two short edges follow the
  // handles and base without padding the whole arm or widening a path.
  if(caseInHand){
    const grip=rig.arms[1].hand
    axis(grip,grip,.101,2,-.234,.168,-.234,-.168)
    axis(grip,grip,.101,2,-.409,.168,-.409,-.168)
  }
}
const parts=['torso','head','arm','leg']
// r is the search radius outside the silhouette. The signed surface
// gap excludes r. Centerline coordinates and surface y are in world
// metres; height is clearance above the pavement along that centerline.
export function footProbe(fallen,x,z,r,out,y=.12){
  let best=r,found=null,nearX,nearY,nearZ,normalX,normalZ,radius,part
  for(let n=0;n<fallen.length;n++){
    const body=fallen[n],a=body.actor,axes=body.axes
    if(!axes||!a.active||!a.down||!body.still||Math.abs(a.position.y-y)>1.22)continue
    if(Math.abs(x-a.position.x)>r+1.47||Math.abs(z-a.position.z)>r+1.47)continue
    for(let i=0;i<axes.length;i+=8){
      const ax=axes[i],az=axes[i+1],ay=axes[i+2],w=axes[i+6]
      if(best+w<=0)continue
      const dx=axes[i+3]-ax,dz=axes[i+4]-az
      const len=dx*dx+dz*dz
      const t=len>.000001?clamp(((x-ax)*dx+(z-az)*dz)/len):.5
      const u=ax+dx*t,v=az+dz*t,du=x-u,dv=z-v
      const d2=du*du+dv*dv
      if(d2>(best+w)**2)continue
      const d=Math.sqrt(d2)
      best=d-w
      nearX=u;nearZ=v;nearY=mix(ay,axes[i+5],t)
      if(d>.00001){normalX=du/d;normalZ=dv/d}
      else if(len>.000001){
        const l=Math.sqrt(len)
        normalX=dz/l;normalZ=-dx/l
      }else{normalX=1;normalZ=0}
      found=body;radius=w;part=axes[i+7]
    }
  }
  if(!found)return false
  if(out){
    const level=found.floor(nearX,.12,nearZ)
    out.x=nearX;out.z=nearZ
    out.dx=normalX;out.dz=normalZ
    out.radius=radius;out.gap=best
    out.part=parts[part];out.actor=found.actor
    out.height=clamp(nearY-level+radius,.059,.542)
    out.y=level+out.height
  }
  return true
}

export function preserveLanding(a,r){
  r.still={pose:capture(a),p:a.bones[a.rig.hip].position.clone(),surface:a.mesh.geometry}
  traceBody(a,r)
}

export function onGround(a) {
  const r=a.distress
  if(r.still&&(r.externalLanding||r.still.surface===a.mesh.geometry)){
    a.bones[a.rig.hip].position.copy(r.still.p)
    for(let i=0;i<a.bones.length;i++)a.bones[i].quaternion.copy(r.still.pose[i])
    return
  }
  const t=r.age/r.duration
  const f=phase(t,0,.197)
  if(a.defeated)collapse(a,r,t)
  else stumble(a,r,f,t)
  land(a,r)
  if(a.defeated&&t>1.15&&!r.loft)preserveLanding(a,r)
}

// The box or open parasol continues on its own arc after the fingers
// release. Choose a free landing beside the owner, keeping the shaft out
// of the body and the canopy away from poles and parked cars.
const spin=new THREE.Quaternion(),arc=new THREE.Quaternion()
const sideAxis=new THREE.Vector3(0,1,0),dropAxis=new THREE.Vector3(1,0,0)
export function dropItem(r,available) {
  const a=r.actor
  const hand=a.bones[a.rig.arms[1].hand]
  const prop=hand.children.find(m=>m.isMesh)
  if(!prop||!a.mesh.parent)return
  const parent=prop.parent,rest=prop.position.clone(),attitude=prop.quaternion.clone()
  const size=prop.scale.clone()
  prop.updateWorldMatrix(true,false)
  a.mesh.parent.attach(prop)
  const umbrella=a.promenade?.parcel==='umbrella'
  const start=prop.position.clone(),initial=prop.quaternion.clone(),aim=initial.clone(),end=start.clone()
  const geom=prop.geometry.attributes.position,points=[]
  for(let i=0;i<geom.count;i+=3)points.push(new THREE.Vector3().fromBufferAttribute(geom,i).multiply(prop.scale))
  let best=-Infinity
  const tilt=umbrella?1.292:a.edition?-Math.PI*.5:.029
  arc.setFromAxisAngle(dropAxis,tilt)
  for(const side of [1,-1])for(const sweep of [1.15,.55,1.68,2.18,2.821]){
    const yaw=r.yaw+side*sweep
    const angle=r.yaw+side*(sweep>1.95?2.13:1.164)
    const x=r.tx+Math.sin(angle)*(umbrella?.648:.551)
    const z=r.tz+Math.cos(angle)*(umbrella?.648:.551)
    const bx=x+.614*Math.sin(yaw)-.214*Math.cos(yaw)
    const bz=z+.614*Math.cos(yaw)+.214*Math.sin(yaw)
    const room=available(x,z,.114)
    const space=!umbrella||available(bx,bz,.527)
    const y=r.floor(x,.12,z)
    const score=(room?4:0)+(space?3:0)-Math.hypot(start.x-x,start.z-z)
      -.35*Math.abs(sweep-1.23)-4*Math.abs(y-r.floor(bx,.12,bz))
    if(score<=best)continue
    best=score
    aim.setFromAxisAngle(sideAxis,yaw).multiply(arc)
    end.set(x,y,z)
  }
  r.item={prop,parent,rest,attitude,size,start,initial,aim,end,points}
}
export function tumble(r) {
  const item=r.item
  if(!item||item.settled)return
  const {prop,start,initial,aim,end,points}=item
  const t=clamp((r.age-.063)/.652)
  const bounce=Math.sin(P*phase(r.age,.695,1.034))
  spin.slerpQuaternions(initial,aim,phase(t,0,.965))
  prop.quaternion.copy(spin.multiply(rotation(arc,bounce*.146,0,bounce*.17*r.side)))
  prop.position.lerpVectors(start,end,1-(1-t)**2)
  prop.position.y=mix(start.y,end.y,t*t)
  let level=-Infinity
  for(const p of points){
    point.copy(p).applyQuaternion(prop.quaternion)
    if(point.y+level>.49)continue
    const y=r.floor(prop.position.x+point.x,.12,prop.position.z+point.z)
    if(y<.49)level=max(level,y-point.y+.005)
  }
  prop.position.y=max(prop.position.y,level)+.056*bounce
  if(r.age>1.038){item.settled=true;points.length=0}
}
export function gather(r) {
  if(!r.item)return
  const {parent,prop,rest,attitude,size}=r.item
  parent.add(prop)
  prop.position.copy(rest)
  prop.quaternion.copy(attitude)
  prop.scale.copy(size)
  r.item=null
}

// Reuse the street's feathered contact pad. The extra instance draw is
// absent in ordinary play. Each lobe sits on its own pavement or road.
export function floorContact(house,active) {
  const basic=house?.scene?.getObjectByName('Footlights • contact shadows')
  if(!basic)return ()=>{}
  const matrix=new THREE.Matrix4()
  let carpet
  house.release.push(()=>{
    if(carpet){house.scene.remove(carpet);carpet.dispose()}
  })
  return function update(eye){
    let count=0
    if(!eye){if(carpet)carpet.visible=false;return}
    for(const r of active){
      const a=r.actor,p=a.position,t=r.age/r.duration
      if(!a.down||t<.371||p.distanceToSquared(eye)>38**2)continue
      if(!carpet){
        carpet=new THREE.InstancedMesh(basic.geometry,basic.material,112)
        carpet.name='Street • soft contact'
        carpet.frustumCulled=false
        carpet.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        house.scene.add(carpet)
      }
      const yaw=a.mesh.rotation.y
      const f=phase(t,.371,.858)
      function pad(x,z,w,d){
        if(count>=112)return
        matrix.makeRotationY(yaw).scale(point.set(w*f,1,d*f))
        matrix.setPosition(x,r.floor(x,.12,z)+.002,z)
        carpet.setMatrixAt(count++,matrix)
      }
      if(a.defeated){
        const u=.482*Math.sin(yaw),v=.482*Math.cos(yaw)
        pad(p.x,p.z,.773,1.597)
        pad(p.x+u,p.z+v,.663,1.44)
        pad(p.x-u,p.z-v,.663,1.44)
        // Introduce each contact under the moving joint as it settles.
        // Avoid a late, simultaneous pop of all five shadows at rest.
        if(r.ends)for(const k of r.ends){
          const head=k===r.ends[0]
          const size=phase(t,.741,1.072)*(1-smooth((k.low+r.height-.044)/.127))
          if(size>.03)pad(k.at.x,k.at.z,(head?.481:k.leg?.338:.297)*size,(head?.681:.478)*size)
        }
      }
      if(r.item&&r.age>.655){
        const {x,z}=r.item.prop.position
        pad(x,z,.483,.644)
      }
    }
    if(carpet){
      carpet.count=count
      carpet.visible=!!count
      if(count)carpet.instanceMatrix.needsUpdate=true
    }
  }
}
