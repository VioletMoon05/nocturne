import * as THREE from 'three'
import { smooth, clamp, mix, sin, cos } from './form.js'
import { bend, face, hand, step } from './gesture.js'

const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const sides=[-1,1]
const phase=(t,a,b)=>smooth((t-a)/(b-a))
const pulse=(t,a,b,c)=>phase(t,a,b)*(1-phase(t,b,c))
const mark=v(),axis=v(),pole=v(),upper=v(),lower=v(),guide=v(),aim=v(),back=v()
const rot=q(),angles=new THREE.Euler()

// Contact is sampled after the fitted pose. The cast consumes these marks
// at the start of the next frame, before the walk solver owns the rig again.
const supportPairs=[
  ['Hips','Back',.351],['Head','Neck',.218],
  ['ThighR','ShinR',.176],['ThighL','ShinL',.176],
  ['ShinR','ShoeR',.148],['ShinL','ShoeL',.148],
  ['ForeR','HandR',.123],['ForeL','HandL',.123]
]
function shadeContacts(frame,b,shift){
  for(const patch of frame.shades){
    const a=b[patch.a].at,c=b[patch.b].at
    const h=(a.y+c.y)*.5+shift
    patch.k=smooth((.417-h)/.256)
    if(!patch.k)continue
    patch.x=.5*(a.x+c.x)
    patch.z=.5*(a.z+c.z)
    patch.turn=Math.atan2(c.x-a.x,c.z-a.z)
    patch.depth=.5*Math.hypot(c.x-a.x,c.z-a.z)+patch.width*.712
  }
}

// The portrait coat, cuffs and hat extend beyond the control rig. Evaluate
// the skinned vertical coordinate on a subset of the *fitted* vertices
// during the fall. Only the y row of each joint's bind transform is needed.
function support(f,frame){
  const {position,skinIndex,skinWeight}=f.parent.geometry.attributes
  const rows=frame.rows,all=frame.all
  for(let i=0;i<all.length;i++){
    const b=all[i],{x,y,z,w}=b.abs,k=i*4
    const a=rows[k]=2*(x*y+w*z),c=rows[k+1]=1-2*(x*x+z*z),d=rows[k+2]=2*(y*z-w*x)
    rows[k+3]=b.at.y-a*b.rest.x-c*b.rest.y-d*b.rest.z
  }
  const p=position.array,joints=skinIndex.array,w=skinWeight.array
  const scale=skinWeight.normalized?1/(w.BYTES_PER_ELEMENT===1?255:65535):1
  let lowest=Infinity
  for(let i=0;i<position.count;i+=7){
    const x=p[i*3],y=p[i*3+1],z=p[i*3+2]
    let h=0
    for(let j=i*4;j<i*4+4;j++){
      if(!w[j])continue
      const k=4*joints[j]
      h+=w[j]*(x*rows[k]+y*rows[k+1]+z*rows[k+2]+rows[k+3])
    }
    lowest=Math.min(lowest,h)
  }
  return lowest*scale
}

function leg(f,frame,s,t,k){
  const {b}=f,key=s>0?'L':'R',hip=b['Thigh'+key],knee=b['Shin'+key],ankle=b['Shoe'+key]
  const {front,side,feet}=frame
  const toe=phase(t,.365,.91),sink=phase(t,.152,.745)
  const lift=phase(t,.08,s===side?.382:.524)
  const split=s===side
  step(hip)
  mark.set((split?.197:.147)*s,front?.104+.054*toe:.104,
    front?-.245:split?.123:.019).lerp(feet[s],1-lift)
  if(split)mark.y+=sin(Math.PI*lift)*.071
  if(!front)mark.z+=.039*toe
  mark.applyQuaternion(f.body.abs).add(f.body.at)
  axis.subVectors(mark,hip.at)
  const a=knee.local.length(),c=ankle.local.length()
  const d=clamp(axis.length(),.065,a+c-.0001)
  axis.normalize()
  pole.set(s*(.117+.27*sink),front?-.62*toe:.88*toe,1).applyQuaternion(f.body.abs)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const mid=(a*a+d*d-c*c)/(2*d)
  upper.copy(axis).multiplyScalar(mid).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-mid*mid)))
  lower.copy(axis).multiplyScalar(d).sub(upper).normalize()
  upper.normalize()
  if(front){
    // The knee stops on the street. As the hips continue past it the
    // shin stays behind and the toe folds under the boot.
    const lock=phase(t,.414,.747)
    const h=clamp((hip.at.y-.101)/a,.04,.999)
    guide.set(.075*s,-h,-Math.sqrt(1-h*h)).normalize().applyQuaternion(f.body.abs)
    upper.lerp(guide,lock).normalize()
    guide.set(.116*s,-.088,-1).normalize().applyQuaternion(f.body.abs)
    lower.lerp(guide,lock).normalize()
  }
  function swing(bone,rest,actual){
    guide.copy(rest).normalize().applyQuaternion(f.body.abs)
    rot.setFromUnitVectors(guide,actual).multiply(f.body.abs)
    face(bone,rot)
  }
  swing(hip,knee.local,upper)
  swing(knee,ankle.local,lower)
  const pitch=front?2.32*phase(t,.219,.694):-1.081*toe
  rot.setFromEuler(angles.set(pitch,s*(.116+.18*toe),s*.126*toe,'YXZ')).premultiply(f.body.abs)
  face(ankle,rot)
  bend(b['Toe'+key],-.128*toe)
  const drape=front?1.548:-1.591
  rot.setFromEuler(angles.set(drape*k,.054*s*k,s*.096*k)).premultiply(f.body.abs)
  face(b['Tail'+key],rot)
  face(b['Quarter'+key],rot.slerp(hip.abs,.73))
}

function reach(f,arm,x,y,z,ax,ay,az,bx,by,bz,ex,ey,ez,curl){
  const basis=f.body.abs
  mark.set(x,y,z).applyQuaternion(basis).add(f.body.at)
  // A falling wrist can briefly outrun the shoulder. Keep a small amount
  // of flex in reserve so the elbow never snaps out of a straight lock.
  step(arm.upper)
  axis.subVectors(mark,arm.upper.at)
  const d=axis.length(),soft=.059,limit=arm.u+arm.f
  if(d>limit-soft){
    const length=limit-soft*Math.exp((limit-soft-d)/soft)
    mark.copy(arm.upper.at).addScaledVector(axis,length/d)
  }
  aim.set(ax,ay,az).normalize().applyQuaternion(basis)
  back.set(bx,by,bz).normalize().applyQuaternion(basis)
  pole.set(ex,ey,ez).applyQuaternion(basis)
  hand(arm,mark,aim,back,pole,curl)
}

function fall(f,frame,t){
  const {b}=f,{side,front}=frame
  const recoil=pulse(t,0,.136,.409)
  const sink=phase(t,.113,.795),roll=phase(t,.345,.94)
  const contact=pulse(t,.851,.983,1.152),after=phase(t,.84,1.294)
  const shoulder=phase(t,.334,.956),drag=phase(t,.679,1.178)
  const sign=front?1:-1
  const h=mix(.904,front?.154:.139,sink)-.034*recoil+.026*contact
  const z=sign*((front?.294:.368)*sink+(front?.244:.189)*roll)+.014
  b.Hips.node.position.set(side*(.025+.089*sink),h,z)
  bend(b.Hips,sign*(1.464*roll+.061*drag),side*.13*roll,-side*.083*sink)
  const pitch=sign*(.144*recoil+.416*(sink-shoulder)-.134*contact)
  bend(b.Waist,pitch*.56+.092*recoil+sign*.086*after,side*.111*recoil,-side*.057*sink)
  bend(b.Chest,pitch*.44+.024*drag,side*(.064*sink+.104*recoil),side*.09*after)
  bend(b.Back,.033*drag,0,side*.044*sink)
  bend(b.Neck,.089*recoil+.106*(sink-drag),side*.318*drag,0)
  bend(b.Head,-.113*recoil+.081*after,side*(front?.979:.617)*drag,side*.046*after)
  for(const s of sides){
    leg(f,frame,s,t,roll)
    const a=s===1?f.l:f.r,lead=s===side
    const catchTime=phase(t,lead?.275:.346,lead?.758:.865)
    const release=phase(t,lead?.717:.816,lead?1.106:1.261)
    bend(a.clavicle,-.069*recoil,0,s*.063*(sink-after))
    const x=mix(s*.32,(lead?.51:.34)*s+side*.105,catchTime)
    const y=mix(.933+.227*recoil,.047,catchTime)
    if(front){
      const z=mix(.172,lead?1.101:.951,catchTime)+.237*release
      reach(f,a,x,y,z,s*.475,-.113,1,0,1,.04,s,-.21-.38*release,-.5,.434-.258*catchTime)
    }else{
      const z=mix(.122,lead?-.696:-.532,catchTime)+.069*release
      reach(f,a,x,y,z,s*.285,-.107,1,.171*s,1,.12,s,-.37+.017*release,-.345,.322-.157*release)
    }
  }
}

function surrender(f,frame,t){
  const {b}=f,sign=frame.side
  const lift=phase(t,.02,.64),exhale=phase(t,.532,1.272),breath=.016*sin(t*4.51)
  bend(b.Waist,.095*exhale+breath,-.07*sign,0)
  bend(b.Chest,.057*exhale,-.086*sign,0)
  bend(b.Back,0,0,0)
  bend(b.Neck,.033*exhale,0,0)
  bend(b.Head,.143*exhale-.069*lift,-.218*sign,.03*sign)
  for(const a of [f.l,f.r]){
    const s=a.s,k=phase(t,s>0?.109:.027,s>0?.68:.57)
    bend(a.clavicle,-.167*k,-s*.035,s*.19*k)
    const h=1.046+.608*k-.058*exhale+.029*s+breath
    reach(f,a,s*(.294+.063*k),h,.252+.12*sin(k*Math.PI)-.086*k,
      -.052*s,k,.87-.753*k,s*(1-k),0,-1,s,-.877,-.344,.067)
  }
}

function capture(f,incoming,city,vehicleClear){
  const inv=q().copy(f.body.abs).invert(),source=v().copy(incoming).applyQuaternion(inv)
  const side=source.x>.08?-1:1
  let front=source.z<-.196,yaw=0
  const p=f.parent.position
  // Prefer falling away from the impact, but leave space for the head
  // and the shoulder. A wall or parked car can force a sideways spill.
  function clearance(sign,angle){
    const a=sin(angle),b=cos(angle)
    for(const z of [.38,.71,1.12,1.42])for(const x of [-.146,.146]){
      const dx=x+.092*side
      mark.set(dx*b+z*sign*a,.31,z*sign*b-dx*a).applyQuaternion(f.body.abs).add(p)
      if(!city.cameraClear(mark.x,mark.y,mark.z,.118)||vehicleClear&&!vehicleClear(mark))return z
    }
    return 1.59
  }
  let best=0
  search:for(const angle of [0,.54,-.54,1.18,-1.18,1.57]){
    for(const preferred of [true,false]){
      const facing=preferred?source.z<-.196:source.z>=-.196
      const d=clearance(facing?1:-1,angle*side)
      if(d<=best)continue
      best=d
      yaw=angle*side
      front=facing
      if(d>1.42)break search
    }
  }
  const feet={},all=Object.values(f.b)
  for(const s of sides){
    const ankle=f.b[s>0?'ShoeL':'ShoeR']
    feet[s]=v().copy(ankle.at).sub(f.body.at).applyQuaternion(inv)
  }
  return {side,front,yaw,feet,all,rows:new Float32Array(all.length*4),played:false,
    shades:supportPairs.map(([a,b,width])=>({a,b,width,k:0})),
    hip:f.b.Hips.node.position.clone(),pose:all.map(j=>j.node.quaternion.clone())}
}

export function playerFate(hero,state,{city,sound},vehicleClear) {
  let frame=null,offset=0
  hero.collapseFocus=v()
  function reset(){frame=null;offset=hero.collapse=0}
  hero.fateShade=(shadows,count,mat)=>{
    if(!frame)return count
    for(const s of frame.shades){
      if(count>=shadows.instanceMatrix.count)break
      const k=s.k*hero.collapse
      if(k<.065)continue
      const h=city.floor(s.x,hero.position.y,s.z)
      if(Math.abs(h-hero.position.y)>.174)continue
      mat.makeRotationY(s.turn).scale(mark.set(s.width*k/.52,1,s.depth*k/.39))
      mat.setPosition(s.x,h-.006,s.z)
      shadows.setMatrixAt(count++,mat)
    }
    return count
  }
  // In the seat the rig is shared with the fitted driver mesh. Keep the
  // hands on the wheel and the hips on the upholstery. Only let the head
  // settle, with enough clearance for the brim in the low coupé.
  function seated(){
    const b=hero.figure?.b
    if(!b)return
    const t=state.outcomeTime,drop=phase(t,.094,.694),settle=phase(t,.326,.974)
    b.Neck.node.rotateX(.182*drop)
    b.Neck.node.rotateZ(.083*settle)
    b.Head.node.rotateX(.324*drop-.059*settle)
    b.Head.node.rotateZ(.134*settle)
    b.Head.node.rotateY(-.128*drop)
  }
  function pose(incoming,quiet){
    const f=hero.figure
    if(!state.outcome){
      if(!f)return
      const k=state.hurt*pulse(quiet,0,.071,.389)
      const local=mark.copy(incoming).applyQuaternion(rot.copy(f.body.abs).invert())
      if(!state.aiming){
        f.b.Chest.node.rotateX(-.109*local.z*k)
        f.b.Chest.node.rotateZ(.133*local.x*k)
      }
      f.b.Neck.node.rotateX(.119*k)
      f.b.Head.node.rotateY(-.142*local.x*k)
      return
    }
    if(!f){
      // Visible while the portrait file is still streaming or unavailable.
      const {bones,rig}=hero,k=phase(state.outcomeTime,.09,.942)
      if(state.outcome==='down'){
        hero.collapse=k
        hero.collapseFocus.copy(hero.position)
        hero.collapseFocus.y+=mix(1.28,.17,k)
        bones[rig.hip].rotation.x=-1.55*k
        bones[rig.hip].position.y=mix(.936,.157,k)
      }else for(const s of sides){
        const arm=rig.arms[s]
        bones[arm.upper].rotation.z=s*1.23*k
        bones[arm.lower].rotation.z=s*1.369*k
      }
      return
    }
    if(!frame){
      frame=capture(f,incoming,city,vehicleClear)
      offset=state.outcomeTime
    }
    const t=state.outcomeTime-offset,down=state.outcome==='down'
    const weight=phase(t,0,down?.206:.272)
    if(down){
      fall(f,frame,t)
      if(frame.yaw)bend(f.b.Root,0,frame.yaw*phase(t,.194,.87))
    }
    else surrender(f,frame,t)
    if(weight<1)f.b.Hips.node.position.lerp(frame.hip,1-weight)
    for(let i=0;i<frame.all.length;i++){
      const j=frame.all[i]
      if(weight<1)j.node.quaternion.slerp(frame.pose[i],1-weight)
      step(j)
    }
    if(down){
      const dy=.003-support(f,frame)
      const shift=dy>0?dy:dy*phase(t,.617,.784)
      f.b.Hips.node.position.y+=shift
      hero.collapse=phase(t,.153,.94)
      hero.collapseFocus.lerpVectors(f.b.Hips.at,f.b.Back.at,.61)
      hero.collapseFocus.y+=hero.position.y+shift
      shadeContacts(frame,f.b,shift)
      if(!frame.played&&t>.703){
        frame.played=true
        const p=hero.position
        sound?.play?.('coatFall',p.x,p.y+.21,p.z)
      }
    }
  }
  return {pose,seated,start:reset,reset}
}
