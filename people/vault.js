import * as THREE from 'three'
import { clamp, mix, sin, cos, smooth } from './form.js'
import { hand, step } from './gesture.js'
import { shoeProfile } from './gait.js'

const {sqrt,abs,max}=Math
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion()
const x=V(),y=V(),z=V(),down=V().set(0,-1,0)
const rot=Q(),inverse=Q(),swing=Q(),euler=new THREE.Euler(),basis=new THREE.Matrix4()
const contact=V(),aim=V(),normal=V(),pole=V(),scratch=V()
const line=V(),thighAxis=V(),shinAxis=V(),shoe=Q(),source=Q()

const ramp=(t,a,b)=>smooth((t-a)/(b-a))
const arc=(t,a,b,c,d)=>ramp(t,a,b)*ramp(t,d,c)
function local(b,w,pitch=0,yaw=0,roll=0,order='YXZ') {
  b.node.quaternion.slerp(rot.setFromEuler(euler.set(pitch,yaw,roll,order)),w)
  step(b)
}
function absolute(b,w,r) {
  inverse.copy(b.up.abs).invert().multiply(r)
  b.node.quaternion.slerp(inverse,w)
  step(b)
}

// Continuous guide curves in the runner's frame. Ease the turn at each
// extremum without pausing at the intervening stations of the swing.
function track(rows) {
  const slope=rows.map((row,i)=>row.map((_,k)=>{
    if(!i||i===rows.length-1||!k)return 0
    const last=rows[i-1],next=rows[i+1]
    const a=(row[k]-last[k])/(row[0]-last[0]),b=(next[k]-row[k])/(next[0]-row[0])
    return a*b>0?2*a*b/(a+b):0
  }))
  const sample=new Float64Array(rows[0].length)
  return t=>{
    let i=0
    while(i<rows.length-2&&t>rows[i+1][0])i++
    const a=rows[i],b=rows[i+1],span=b[0]-a[0],u=clamp((t-a[0])/span)
    for(let k=1;k<a.length;k++)
      sample[k]=mix(a[k],b[k],smooth(u))+span*u*(1-u)*((1-u)*slope[i][k]-u*slope[i+1][k])
    return sample
  }
}

// The pushing foot folds behind the knee. It comes through first on
// landing while the other heel is still high outside the handrest.
// Columns are phase, outward, height, fore/aft, pitch, roll and toe-out.
const fold=track([
  [0,-.109,.118,.126,.01,0,0],
  [.215,-.111,.22,-.283,.91,.086,-.09],
  [.311,.002,.621,-.472,1.1,.324,-.19],
  [.394,.172,.965,-.403,.945,.639,-.417],
  [.482,.288,1.218,-.317,.781,.927,-.502],
  [.547,.317,1.284,-.216,.497,.832,-.299],
  [.615,.297,1.147,-.061,.284,.592,.016],
  [.706,.012,.464,.152,.115,.241,.085],
  [.783,-.113,.112,.231,-.093,.008,.112],
  [1,-.111,.219,-.442,.727,0,.056]
])
const sweep=track([
  [0,.131,.369,-.341,.967,.016,.028],
  [.128,.159,.264,-.036,.56,.126,.049],
  [.217,.302,.53,.078,.364,.388,.124],
  [.309,.512,1.016,-.027,.263,.71,.153],
  [.387,.721,1.282,-.017,.161,1.042,.215],
  [.468,.855,1.319,-.031,.227,1.245,.371],
  [.546,.857,1.286,-.099,.354,1.32,.374],
  [.619,.791,1.274,-.114,.441,1.195,.231],
  [.699,.671,1.217,-.155,.581,.893,.117],
  [.781,.428,.809,-.264,.823,.527,.069],
  [.868,.169,.468,-.458,1.052,.147,.028],
  [.942,.108,.311,-.137,.667,.041,.035],
  [1,.083,.191,.312,-.14,.011,.013]
])

function rise(f,s,tilt) {
  const i=clamp((tilt+.3)*50,0,74.99),n=Math.floor(i)
  return mix(f.foot[s][n],f.foot[s][n+1],i-n)*.00001
}
function segment(b,axis,length,w,f) {
  y.copy(axis).normalize().negate()
  z.crossVectors(x,y).normalize()
  rot.setFromRotationMatrix(basis.makeBasis(x,y,z))
  rot.multiply(swing.setFromUnitVectors(scratch.copy(length).normalize(),down))
  if(w<1){
    // Blend only the twist about the bone. Blending the leg joint
    // angles independently would pull the planted shoe off its mark.
    scratch.copy(length).normalize().applyQuaternion(f.body.abs)
    swing.setFromUnitVectors(scratch,y.negate()).multiply(f.body.abs)
    rot.slerp(swing,1-w)
  }
  absolute(b,1,rot)
}

// Solve the knee against measured boot and femur lengths. Both bones
// share the same flexion axis, even as the shin folds across the body.
function leg(hero,f,j,s,w,bank) {
  const {b}=f,{t,side}=j,k=s<0?'R':'L',push=s===side
  const thigh=b['Thigh'+k],calf=b['Shin'+k],ankle=b['Shoe'+k]
  step(thigh)
  let [,u,h,v,tilt,roll,yaw]=push?fold(t):sweep(t)
  h+=j.y*ramp(t,.394,.214)+j.to*ramp(t,.631,.782)
  if(push) {
    const before=t<.5
    const lock=before?ramp(t,.28,.207):ramp(t,.711,.808)
    const rock=before?.009+.946*ramp(t,.105,.227):-.084+.819*ramp(t,.793,.989)
    const mark=before?j.plant:j.strike
    const rollTo=shoeProfile(hero,s,hero.steps.support[s],rock)
    const dx=mark.x-j.x+sin(mark.yaw)*rollTo,dz=mark.z-j.z+cos(mark.yaw)*rollTo
    u=mix(u,side*(dz*j.a-dx*j.b),lock)
    v=mix(v,dx*j.a+dz*j.b-j.d,lock)
    h=mix(h,(before?j.y:j.to)+rise(f,s,rock)+.001,lock)
    tilt=mix(tilt,rock,lock)
    roll*=1-lock
    // atan2 on the rail heading can wrap where the planted shoe has
    // an unbounded heading. Release the ankle through the short arc.
    const offset=mark.yaw-j.yaw
    yaw=mix(yaw,.161-side*Math.atan2(sin(offset),cos(offset)),lock)
  }
  const turn=j.turn*arc(t,.164,.364,push?.643:.764,push?.808:.928)
  const angle=j.yaw+turn
  const a=sin(angle),c=cos(angle)
  contact.set(j.x+j.a*j.d-c*side*u+a*v,h-f.parent.position.y,j.z+j.b*j.d+a*side*u+c*v)
  pole.set(-side*(push?.533*bank:.116+.104*bank),(push?-.096:.513)*bank,1)
    .applyAxisAngle(THREE.Object3D.DEFAULT_UP,angle)
  if(w<1) {
    const blend=push&&t<.5?(j.plant.held?1:ramp(t,0,.132)):w
    contact.lerp(ankle.at,1-blend)
    if(push&&!j.plant.held&&t<.132)contact.y+=.054*sin(Math.PI*blend)
    pole.lerp(scratch.set(.061*s,0,1).applyQuaternion(f.body.abs),1-w)
    source.copy(ankle.abs)
  }
  line.subVectors(contact,thigh.at)
  const first=calf.local.length(),last=ankle.local.length()
  if(push&&t>.661&&t<.815){
    // Pre-flex into the landing. At full extension even a small
    // change in reach would snap the knee straight for a single frame.
    const bend=.523+.89*ramp(t,.77,.662)
    const span=first*first+last*last+2*first*last*cos(bend)
    const drop=sqrt(max(.08,span-line.x*line.x-line.z*line.z))
    const extra=drop+line.y
    if(extra<.039)line.y+=(.039*Math.exp((extra-.039)/.039)-extra)*arc(t,.661,.702,.78,.815)
  }
  const r=clamp(line.length(),.09,first+last-.0006),along=(first*first-last*last+r*r)/(2*r)
  line.normalize()
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  x.crossVectors(pole,line).normalize()
  thighAxis.copy(line).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,first*first-along*along)))
  shinAxis.copy(line).multiplyScalar(r).sub(thighAxis)
  segment(thigh,thighAxis,calf.local,w,f)
  segment(calf,shinAxis,ankle.local,w,f)
  shoe.setFromEuler(euler.set(tilt,angle-side*yaw,-side*roll,'YZX'))
  // Let a raised boot hang with the shin until it rolls into the landing.
  const relaxed=push?arc(t,.223,.395,.62,.736):arc(t,.258,.387,.791,.926)
  rot.setFromEuler(euler.set(push?.104:.195,-s*.131,s*.057,'YXZ')).premultiply(calf.abs)
  shoe.slerp(rot,.876*relaxed)
  if(w<1)shoe.slerp(source,1-w)
  absolute(ankle,1,shoe)
  local(b['Toe'+k],w)
  const lift=-thighAxis.x*side*j.b+thighAxis.z*side*j.a
  const forward=thighAxis.z*j.b+thighAxis.x*j.a
  const pass=arc(t,.189,.389,.592,.913)
  const rush=arc(t,.263,.489,.676,.887)
  local(b['Quarter'+k],w,-.136-1.899*forward+.243*pass,.073*s,-side*(lift*.94+(push?.582:.038)*rush))
  const flare=arc(t,.655,.792,.831,.977)
  local(b['Tail'+k],w,.118+.319*pass+.212*rush+.208*flare,s*.131*pass,
    side*bank*.41-side*(push?.31:.17)*rush+s*.19*flare)
  if(t>.284&&t<.713)return 0
  const up=scratch.set(0,1,0).applyQuaternion(inverse.copy(ankle.abs).invert())
  const sole=rise(f,s,Math.atan2(-up.z,up.y))*sqrt(max(0,1-up.x*up.x))
  const height=sole+.059*abs(up.x)-.014*s*up.x
  return (t<.5?j.y:j.to)+height-ankle.at.y-f.parent.position.y
}

// Blend from the runner's actual arm swing. Interpolating the hand goal
// alone can leave the elbow on the wrong side of the incoming stride.
const chain=['clavicle','upper','elbow','fore','twist','wrist','index','finger','thumb']
const original=chain.map(Q)
function restArm(arm,key,fade=false) {
  for(let i=0;i<chain.length;i++){
    const joint=arm[chain[i]]
    if(!joint)continue
    if(fade)joint.node.quaternion.slerp(original[i],1-key)
    else original[i].copy(joint.node.quaternion)
    step(joint)
  }
}

// Fix the palm on the chamfer, then peel away one finger joint at a time.
function support(f,j,arm) {
  const {ax:a,az:b,side:s}=j
  const d=j.d-j.lip
  const w=arc(d,-1.211,-.461,.174,.885)
  if(!w)return
  contact.set(j.hx+.081*a,j.top+.0302-f.parent.position.y,j.hz+.081*b)
  aim.set(a+.041*s*b,-.188-.968*ramp(d,.174,.478),b-.041*s*a).normalize()
  normal.set(.083*b*s,1,-.083*a*s)
  pole.set(.824*s,-.073,-.663).applyQuaternion(f.body.abs)
  if(w<1){
    contact.lerp(arm.index.at,1-w)
    let high=d>0?.187:.152+.105*ramp(w,.456,.833)
    // A shorter approach puts the incoming hand beside the post sooner.
    // Draw the knuckles back until the fingers clear the raised cap.
    if(d<0&&j.span<1.348) {
      const short=ramp(j.span,1.348,1.312)
      const reach=(arm.index.at.x-j.hx)*a+(arm.index.at.z-j.hz)*b
      const tuck=.114*short*ramp(reach,-.517,-.233)*ramp(w,.879,.411)
      contact.x-=a*tuck
      contact.z-=b*tuck
      high+=.087*short*ramp(w,.711,.933)
    }
    contact.y+=high*sin(Math.PI*w)
    aim.lerp(scratch.copy(arm.index.local).normalize().applyQuaternion(arm.wrist.abs),1-w)
    if(f.feature.back)scratch.copy(f.feature.back)
    else scratch.set(1,.13,.24)
    scratch.x*=s
    normal.lerp(scratch.applyQuaternion(arm.wrist.abs),1-w)
    pole.lerp(scratch.subVectors(arm.fore.at,arm.upper.at).normalize(),1-w)
  }
  hand(arm,contact,aim,normal,pole,.331+.552*w**7,true,-.133*s*w)
  if(arm.thumb)local(arm.thumb,w,.153,-.188*s,-.419*s)
}

const elbow=V(),fore=V()
function balance(f,t,arm,w) {
  const s=arm.s
  const reach=arc(t,.081,.309,.403,.761)
  const drive=arc(t,.323,.574,.814,.991)
  step(arm.upper)
  elbow.set(s*(.219+.309*reach),-.575-.094*reach,-.516-.413*reach+.814*drive)
    .normalize().applyQuaternion(f.body.abs)
  fore.set(s*(.024-.379*drive),-.283+.086*reach+.836*drive,.899-.415*drive)
    .normalize().applyQuaternion(f.body.abs)
  contact.copy(arm.upper.at).addScaledVector(elbow,arm.u).addScaledVector(fore,arm.f)
  aim.copy(fore)
  normal.set(s,.061,.087).applyQuaternion(f.body.abs)
  if(w<1){
    contact.lerp(arm.wrist.at,1-w)
    aim.lerp(scratch.copy(arm.index.local).normalize().applyQuaternion(arm.wrist.abs),1-w)
    normal.lerp(scratch.set(.897*s,.052,.167).applyQuaternion(f.body.abs),1-w)
  }
  hand(arm,contact,aim,normal,elbow,.721-.302*reach,false,-.192*s)
}

// Hip height, sideways load, forward angle, bank and shoulder turn.
const load=track([
  [0,.886,.01,.191,.035,-.021],
  [.131,.748,.063,.351,.141,-.137],
  [.213,.889,.047,.296,.31,-.267],
  [.302,1.1,.016,.218,.621,-.226],
  [.414,1.319,-.032,.119,.903,.018],
  [.483,1.354,-.062,.091,.972,.217],
  [.56,1.316,-.077,.128,.922,.446],
  [.643,1.226,-.054,.197,.781,.449],
  [.747,.958,.049,.29,.426,.223],
  [.784,.872,.069,.32,.262,.144],
  [.854,.747,.075,.402,.119,.021],
  [.922,.815,.033,.27,.052,-.046],
  [1,.891,.007,.176,.009,-.063]
])

export function vaultPose(hero,j) {
  const f=hero.figure,{b}=f,{t,side:s}=j
  const w=arc(t,0,.148,.853,1)
  const [,rise,shift,pitch,bank,twist]=load(t)
  const floor=j.y*ramp(t,.395,.228)+j.to*ramp(t,.653,.774)
  const turn=j.turn*arc(t,.151,.332,.625,.815)
  const reach=arc(t,.066,.269,.368,.671),drive=arc(t,.319,.562,.736,.906)
  const absorb=arc(t,.734,.838,.863,.977)
  b.Hips.node.position.lerp(contact.set(s*shift,rise+floor-hero.position.y,.017-.032*drive-.058*absorb),w)
  local(b.Hips,w,pitch,turn,-s*bank,'YZX')
  local(b.Waist,w,.09+.174*reach+.037*drive+s*turn*bank,s*twist*.404-turn*(1-bank),s*.087*bank)
  local(b.Chest,w,.049+.091*reach+.06*drive,s*.493*twist,-s*.061*bank)
  local(b.Back,w,.016+.041*drive,s*.091*twist,s*.066*bank)
  // Sight the handrest, then turn to the landing before the legs
  // unfold. Let the neck absorb the impact after heel strike.
  const spot=arc(t,.015,.115,.191,.327),land=arc(t,.345,.508,.617,.788)
  const dip=arc(t,.804,.878,.891,.987)
  hero.attendX=s*(2.17*spot-1.32*land)
  hero.attendY=-2.37*(spot+land)
  hero.effort=reach+.59*dip
  local(b.Neck,w,-.134-.074*reach+.068*spot+.052*dip,-s*.328*twist,s*.341*bank)
  local(b.Head,w,-.072-.066*reach+.098*spot+.087*land+.059*dip,
    s*(.187*spot-.378*twist-.114*land),s*.263*bank)
  const held=s>0?f.l:f.r,free=s>0?f.r:f.l
  local(held.clavicle,w,.023,s*(.133*reach-.115*drive),-s*.133*bank)
  local(free.clavicle,w,0,s*(.098*reach+.241*drive),s*.039)
  restArm(held)
  support(f,j,held)
  restArm(held,arc(j.d-j.lip,-1.211,-.738,.443,.885),true)
  restArm(free)
  balance(f,t,free,w)
  restArm(free,w,true)
  const lift=max(0,leg(hero,f,j,s,w,bank),leg(hero,f,j,-s,w,bank))
  if(lift)b.Hips.node.position.y+=lift
}
