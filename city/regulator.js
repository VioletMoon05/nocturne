import * as THREE from 'three'
import { Draft, TAU, sin, cos } from './draft.js'
import { wheel, hoop, cog, openingTime } from './movement.js'
import { clockPose as pose } from './chime.js'
import { key } from './key.js'
import { dialTexture } from './enamelClock.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'

const gold=0xe5ac67, gilded=0xffd98e, brass=0xb37549, copper=0x894c36
const jade=0x14343c, bronze=0x58303a, buff=0xffd493
const ebony=0x121326, dy=1.93

// The stepped base is cut from the same dark stone as the floor. A bevel
// and a strip of burnished brass separate each order of the plinth.
function pedestal(d) {
  for(const [y,h,w,t,c,m] of [
    [0,.061,1.89,.953,ebony,'marble'],[.061,.019,1.871,.941,brass,'metal'],
    [.08,.049,1.834,.903,0x263651,'marble'],[.129,.043,1.782,.867,ebony,'marble'],
    [.172,.013,1.769,.852,gold,'metal'],[.185,.041,1.727,.832,0x232d43,'marble'],
    [.226,.019,1.693,.786,copper,'metal'],[.244,.847,1.589,.602,0x0e1b2b,'marble'],
    [1.085,.041,1.651,.633,copper,'metal'],[1.126,.012,1.682,.651,gold,'metal'],
    [1.138,.067,1.746,.633,0x212a3c,'marble'],[1.204,.018,1.656,.613,brass,'metal'],
    [1.222,.027,1.497,.581,ebony,'metal']
  ])d.block(0,y,0,w,h,t,c,m,.049)
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const z=u*.307
      d.block(s*.665,.251,z,.181,.822,.024,0x273047,'marble',.008)
      for(let i=0;i<5;i++) {
        const x=s*(.608+i*.029)
        d.column(x,.254,z+u*.011,.012,.823,i===0||i===4?brass:0x414055,'metal',.012,5)
      }
      for(const y of [.251,1.018]) {
        d.block(s*.665,y,z+u*.009,.179,.062,.038,bronze,'metal',.009)
        d.block(s*.665,y+.014,z+u*.011,.186,.011,.043,gold,'metal',.009)
      }
    }
    for(const r of [.284,.261]) {
      const x=s*.796
      d.chain([[x,.295,-r],[x,1.05,-r],[x,1.05,r],[x,.295,r],[x,.295,-r]],
        .008,brass,'metal',4)
    }
    const pt=(a,b)=>[.797*s,a,b]
    d.chain([pt(.657,-.18),pt(.965,0),pt(.657,.18),pt(.364,0),pt(.657,-.18)],.012,brass,'metal',4)
    d.rod(pt(.526,0),pt(.788,0),.017,gold,'metal',5)
    d.rod(pt(.657,-.082),pt(.657,.082),.012,gold,'metal',5)
  }
  d.at(0,0,0,Math.PI,()=>{
    d.block(0,.271,.301,1.091,.784,.038,brass,'metal',.009)
    d.block(0,.278,.317,1.072,.766,.02,ebony,'marble',.006)
    d.block(0,.31,.324,1.01,.699,.014,0x303145,'marble',.005)
    label(d,'OBSERVATORY',0,.556,.334,.897,.197,0xffbf68)
    for(const s of [-1,1])d.block(0,.654+s*.095,.335,.728,.006,.007,brass,'metal')
  })
}

// A complete brass collar and a relief sun on the rear bearing remain
// visible from the approach and from the eastern leg of the balloon flight.
function bezel(d) {
  const y=dy
  for(const [depth,r,t,c] of [
    [.161,.624,.426,bronze],[.18,.638,.068,copper],[.193,.642,.021,gold],
    [.221,.621,.044,ebony],[.237,.607,.029,brass],[.242,.573,.011,ebony],
    [.251,.556,.017,copper],
  ]) wheel(d,0,y,depth,r,t,c,'metal',84)
  d.at(0,0,0,Math.PI,()=>{
    wheel(d,0,y,.27,.591,.029,0x151a2a,'metal',72)
    hoop(d,0,y,.276,.584,.021,brass,'metal',72)
    hoop(d,0,y,.276,.535,.004,gold,'metal',72)
    for(let k=0;k<32;k++) {
      const a=k*TAU/32,r=k%4===0?.461:k%2===0?.378:.289
      const point=(u,b)=>[sin(b)*u,y+cos(b)*u,.281]
      d.face([point(.142,a-.109),point(.142,a+.109),point(r,a)],k%2===0?gold:brass,'metal')
    }
    wheel(d,0,y,.288,.149,.04,brass)
    wheel(d,0,y,.292,.128,.04,ebony)
    d.ball(0,y,.294,.085,.085,.038,gold,'metal',14)
  })
  for(const [z,r,w,c] of [
    [.222,.632,.011,gilded],[.238,.606,.011,gold],[.241,.595,.009,copper],
    [.245,.584,.007,gold],[.252,.568,.009,brass],[.254,.562,.009,gold]
  ])hoop(d,0,y,z,r,w,c,'metal',96)
  const p=(a,r,z)=>[r*sin(a),y+r*cos(a),z]
  // Pierced minute crown. The gaps between the spokes remain transparent
  // from either side instead of hiding a flat disk behind the small points.
  for(let i=0;i<60;i++){
    const a=TAU*i/60
    if(i%5===0){
      const b=i%15===0?.767:.732
      d.rod(p(a,.592,.081),p(a,b,.081),.023,gold,'metal',5,.007)
      d.rod(p(a,.629,.081),p(a,.664,.081),.029,copper,'metal',7,.029)
      d.ball(...p(a,b-.027,.081),.014,.014,.014,gilded,'metal',7)
      wheel(d,...p(a,.614,.236),.011,.019,brass,'metal',8)
      wheel(d,...p(a,.614,.24),.005,.009,buff,'lamp',7)
    } else {
      d.rod(p(a,.617,.082),p(a,.675,.082),.006,copper,'metal',4,.004)
      wheel(d,...p(a,.579,.25),.006,.013,gold,'metal',5)
    }
  }
  for(const [z,r,w,c] of [[.074,.674,.009,gold],[.078,.682,.006,copper]]) {
    const points=Array.from({length:97},(_,i)=>p(TAU*i/96,r,z))
    d.chain(points,w,c,'metal',5)
  }
  for(const [y,h,r,c,rt] of [
    [2.566,.065,.068,brass,.046],[2.631,.059,.038,gold,.022],[2.69,.029,.047,copper,.051],
    [2.719,.014,.056,gold,.054],[2.733,.081,.034,brass,.012],[2.814,.057,.021,gold,.0001]
  ])d.column(0,y,.076,r,h,c,'metal',rt,8)
  d.ball(0,2.761,.076,.036,.057,.036,0x318887,'metal',8)
  for(const s of [-1,1]) {
    for(const [z,w,c] of [[.041,.055,copper],[.093,.022,gold],[.127,.008,brass]]) {
      const steps=24
      const pp=[]
      for(let i=0;i<=steps;i++) {
        const t=i/steps,a=t*5.33
        pp.push([s*(.59+.129*(1-t*.79)*sin(a)),1.357-.128*(1-t*.59)*cos(a),z])
      }
      d.chain(pp,w,c,'metal',6)
    }
    d.rod([s*.48,1.226,.04],[s*.327,1.515,.04],.043,brass,'metal',8,.022)
    d.rod([s*.48,1.226,.08],[s*.327,1.515,.08],.014,gold,'metal',6,.008)
  }
}

function dial(ctx,clock,d) {
  const r=.556
  const plate=ctx.ink(0xffffff,{map:dialTexture(),vertexColors:true,emissive:.81})
  // Upload the engraved face in idle time, before the first close-up.
  if(plate.map&&ctx.renderer?.initTexture) {
    globalThis.requestIdleCallback?.(()=>ctx.renderer.initTexture(plate.map),{timeout:4000})
  }
  const a=new Draft({plate},'Master clock • hand-lettered enamel')
  const points=[],uv=[]
  for(let k=0;k<96;k++) {
    const h=k*TAU/96,x=cos(h),y=sin(h)
    points.push([r*x,dy+r*y,.255])
    uv.push([.5+.5*x,.5+.5*y])
  }
  a.face(points,0xffffff,'plate',uv)
  a.finish(clock)
  wheel(d,0,dy,.322,.041,.083,brass,'metal',18)
  wheel(d,0,dy,.327,.034,.011,ebony,'metal',18)
  d.ball(0,dy,.327,.025,.025,.017,gold,'metal',10)
  const hands=[.317,.468,.503].map((length,k)=>{
    const h=new Draft(ctx.materials,['Master clock • hour','Master clock • minute','Master clock • sweep'][k])
    const dark=k===2?0x9c1024:0x16101a
    const r=k===0?.024:k===1?.014:.0041
    const p=(x,y,z=0)=>[r*x,length*y,z]
    const points=[p(-.54,-.305),p(-.82,.161),p(-.47,.601),p(-1.61,.747),p(0,1)]
    for(let i=0;i<points.length-1;i++){
      const v=points[i],w=points[i+1]
      const u=[-v[0],v[1],0],t=[-w[0],w[1],0]
      h.face(i===3?[v,u,w]:[v,u,t,w],dark,'metal')
      h.rod(v,w,.0023,k===2?dark:brass,'metal',4)
      h.rod(u,t,.0023,k===2?dark:brass,'metal',4)
    }
    wheel(h,0,-.297*length,.002,r*1.1+.008,.007,dark,'metal',12)
    wheel(h,0,-.297*length,.005,r*.7+.003,.004,gold,'metal',12)
    if(k!==2){
      h.rod(p(0,.154,.005),p(0,.59,.005),.0029,brass,'metal',4,.0015)
      h.face([p(-.71,.747,.005),p(0,.669,.005),p(.71,.747,.005),p(0,.879,.005)],gilded,'metal')
    }
    const hand=h.finish(clock)
    hand.position.set(0,dy,.266+k*.017)
    return hand
  })
  return (elapsed,tick,light,wide)=>{
    const tone=.854-.612*wide
    plate.color.setRGB(tone+.49*light,tone*(1-.18*wide)+.318*light,tone*(.966-.41*wide)+.109*light)
    hands[0].rotation.z=-TAU*(elapsed+openingTime)/43200
    hands[1].rotation.z=-TAU*(elapsed+openingTime)/3600
    hands[2].rotation.z=-TAU*tick/60
  }
}

function carriage(ctx,clock,d) {
  d.block(0,.246,.297,1.158,.842,.014,0x141321,'dark')
  for(let k=0;k<13;k++) d.block((k-6)*.089,.347,.309,.012,.686,.014,0x664039,'metal')
  for(const x of [-.534,.534]) {
    d.block(x,.263,.328,.062,.809,.065,brass,'metal')
    d.block(x,.277,.36,.043,.777,.024,jade,'metal')
  }
  for(const y of [.289,1.04]){
    d.block(0,y-.026,.329,1.126,.051,.065,brass,'metal')
    d.block(0,y-.018,.359,1.117,.032,.024,jade,'metal')
  }
  for(const s of [-1,1]){
    for(const y of [.295,1.042]){
      wheel(d,.531*s,y,.383,.019,.024,gold,'metal',8)
      wheel(d,.531*s,y,.385,.008,.006,0x49192d,'metal',6)
    }
  }
  d.panel(0,.316,.381,1.01,.706,0x3e5576,'flint')
  const group=new THREE.Group()
  group.name='Master clock • jewelled movement'
  group.position.set(0,.673,.343)
  group.scale.setScalar(.176)
  clock.add(group)
  const wheels={group,train:[]}
  const center=cog(ctx,wheels,36,0,0)
  for(const s of [-1,1]) {
    const pinion=cog(ctx,wheels,24,1.68*s,0,center)
    cog(ctx,wheels,18,1.68*s,1.176*s,pinion)
  }
  cog(ctx,wheels,22,0,1.624,center)
  cog(ctx,wheels,22,0,-1.624,center)
  label(d,'MIDNIGHT',0,1.124,.329,.635,.115,gilded)
  const jewel=0x96192a
  wheel(d,.675,1.218,.325,.146,.113,copper,'metal',36)
  wheel(d,.675,1.218,.331,.137,.014,gold,'metal',36)
  wheel(d,.675,1.218,.337,.119,.014,ebony,'metal',30)
  for(let k=0;k<12;k++){
    const a=k*TAU/12
    const point=(r,b)=>[.675+r*sin(b),1.218+r*cos(b),.342]
    d.face([point(.019,a-.5),point(.019,a+.5),point(k%3?.077:.112,a)],gold,'metal')
  }
  d.ball(.675,1.218,.342,.028,.028,.015,jewel,'metal',8)
  return (elapsed,turn)=>{
    const t=elapsed+turn*30/TAU
    for(const k of wheels.train)k.rotor.rotation.z=k.phase+k.direction*t
  }
}

export function* regulator(ctx) {
  const clock=new THREE.Group()
  clock.name='The Observatory • master clock'
  clock.position.set(pose.x,pose.y,pose.z)
  clock.rotation.y=pose.angle
  ctx.scene.add(clock)
  const flint=ctx.ink(0xffffff,{vertexColors:true,rim:.14,metal:.12,transparent:true,depthWrite:false,opacity:.098})
  const shell=new Draft({...ctx.materials,flint},'Master clock • case')
  pedestal(shell)
  bezel(shell)
  const read=dial(ctx,clock,shell)
  yield .5
  const drive=carriage(ctx,clock,shell)
  const turn=key(ctx,clock,shell)
  shell.finish(clock)
  const s=sin(pose.angle),c=cos(pose.angle)
  const point=(u,y,z)=>[pose.x+u*c+z*s,pose.y+y,pose.z+z*c-u*s]
  for(const u of [-.579,0,.579]){
    const [x,y,z]=point(u,0,0)
    ctx.nav.wall(x,y,z,.926,u===0?2.834:2.433,.926,true)
  }
  lamp(ctx,...point(0,1.883,.383),0xffb457,2.116,.084,3.381,.63)
  lamp(ctx,...point(-.474,1.307,.516),0xff9f48,.549,.113,1.363,.64)
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    clock.visible=eye.distanceToSquared(clock.position)<93**2
    if(!clock.visible)return
    const t=ctx.midnight?.active?ctx.midnight.time:0
    const beat=t*76/240
    const flash=beat<1||beat>=13?0:Math.max(0,1-(beat%1)*5)**2
    const wide=THREE.MathUtils.smoothstep(eye.distanceTo(clock.position),3.1,8.4)
    turn(t)
    read(ctx.clock.elapsed,ctx.clock.tick,flash*(1-.78*wide),wide)
    drive(ctx.clock.elapsed,ctx.clock.keyPhase)
  })
}
