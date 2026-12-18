import * as THREE from 'three'
import { abs, cos, max, sin, smooth, tint, TAU } from './form.js'

const gold=0xc68e49,braid=0x805435,enamel=0x131a29,saddle=0x4b231c
const brass=a=>tint(braid,0xf8ce84,.38+.31*cos(a))
const glove=a=>tint(0x170e1b,0x734533,.31+.19*sin(a))

function locks(f,x,s){
  const z=s*.136
  // A raised lid joint runs between the clasp and the carrying handle.
  // Return the buckle at both cheek plates, where it remains visible
  // from across the pavement even when the case is in motion.
  for(const side of [-1,1]){
    const p=(dz,h,t=.098)=>[x+side*t,h,z+dz*side]
    const face=(w,b,h,d,col)=>f.patch([p(w,b,d),p(-w,b,d),p(-w,b+h,d),p(w,b+h,d)],col)
    face(.0189,.572,.079,.0978,0x4e2a23)
    face(.0176,.583,.049,.0988,0xa26738)
    face(.0139,.587,.041,.0997,0x291825)
    face(.0098,.589,.039,.1006,0x754934)
    f.sweep([p(-.016,.607,.102),p(.016,.607,.102)],.0039,brass,6)
    f.sweep([p(0,.607,.103),p(0,.625,.102)],.0029,gold,5)
    f.oval(...p(0,.641,.1),.0032,.0039,.0039,brass,5,3)
    // Stamped corner returns. The feet wrap under the case instead of
    // terminating on the side face of the leather.
    const foot=(v,h,t)=>[x+t*side,h,(.141+v)*s]
    f.patch([foot(.018,.382,.088),foot(.065,.382,.08),foot(.066,.43,.085),
      foot(.045,.422,.089),foot(.018,.397,.092)],brass(1.31),side*s>0)
    f.oval(...foot(.053,.411,.089),.0036,.0042,.0042,gold,6,3)
  }
  const plate=(y,w,h,r,col)=>f.loft([[y,w,r,z,x],[y+h,w,r,z,x]],col,8)
  plate(.692,.034,.005,.021,0x5d3825)
  plate(.697,.031,.003,.017,brass)
  plate(.7,.017,.004,.012,0x372126)
  f.oval(x,.704,z,.012,.004,.009,gold,7,4)
  for(const k of [-1,1])f.oval(x+k*.051,.693,z,.015,.005,.011,brass,7,4)
  f.loft([[.686,.024,.016,.079*s,x],[.691,.024,.017,.079*s,x],
    [.701,.013,.013,.079*s,x]],brass,8)
}

// The grip is horizontal through a closed fist. The case and the oil
// lamp hang from the same pivot, always below the palm as the wrist turns.
export function luggage(f,x,item) {
  const signal=item==='lamp'
  f.loft([[.746,.022,.038,.003,x],[.76,.032,.042,.002,x],[.796,.034,.045,.001,x],
    [.837,.028,.032,0,x],[.861,.028,.027,0,x]],glove,12)
  const s=signal?-1:1
  for(let i=0;i<4;i++){
    const z=.033-.021*i
    f.sweep([[x+.013*s,.797,z,.011],[x+.023*s,.775,z,.011],[x+.021*s,.751,z-.001,.011],
      [x,.742,z,.0106],[x-.017*s,.754,z,.009],[x-.014*s,.768,z,.0062]],.01,glove,7)
  }
  f.sweep([[x-.019*s,.811,.024,.015],[x-.028*s,.785,.034,.014],
    [x-.029*s,.757,.021,.012],[x-.018*s,.751,.013,.007]],.013,glove,8)
  for(const i of [-1,1]) {
    f.sweep([[x,.765,0],[x,.764,.054*i],[x,.758,.071*i],[x,.744,.079*i],
      [x,signal?.637:.686,.079*i]],signal?.006:.011,signal?brass:saddle,7)
  }
  if(signal) {
    const metal=(a,j)=>tint(enamel,gold,.14+.51*max(0,cos(a+.26))**7)
    f.loft([[.436,.086,.086,0,x],[.449,.092,.092,0,x],[.472,.073,.073,0,x],
      [.48,.071,.071,0,x]],metal,14)
    f.loft([[.477,.057,.057,0,x],[.507,.068,.068,0,x],[.56,.064,.064,0,x],
      [.583,.054,.054,0,x]],(a,j)=>tint(0xf78936,0xfff3ab,.38+.41*sin(j)),16)
    f.loft([[.581,.075,.075,0,x],[.598,.081,.081,0,x],[.623,.051,.051,0,x],
      [.647,.045,.045,0,x],[.655,.05,.05,0,x],[.672,.008,.008,0,x]],metal,14)
    for(const y of [.448,.594,.65]) {
      const r=y<.48?.094:y<.62?.083:.051
      f.loft([[y,r,r,0,x],[y+.005,r,r,0,x]],brass,16,null,false)
    }
    for(let k=0;k<4;k++) {
      const a=k*TAU/4
      f.stroke([[x+.077*sin(a),.451,.077*cos(a)],[x+.081*sin(a),.525,.081*cos(a)],
        [x+.08*sin(a),.612,.08*cos(a)],[x+.062*sin(a),.641,.062*cos(a)]],.0064,brass,6)
    }
    return
  }
  // Pressed leather valise, rounded corners, two saddlery bands.
  const piping=[]
  for(let j=0;j<5;j++) {
    const y=[.365,.372,.397,.674,.691][j]
    const r=[.85,.95,1,.986,.817][j]
    piping.push([y,r])
  }
  const edge=(a,y,r)=>{
    const round=v=>Math.sign(v)*Math.pow(abs(v),.28)
    return [x+.09*r*round(sin(a)),y,.227*r*round(cos(a))]
  }
  f.grid(32,4,(a,j)=>edge(a,...piping[j]),(a,j)=>tint(0x311521,0xa35a32,
    (j===4?.77:.41)+.099*cos(a)-.036*j+.133*max(0,cos(a*4))**7),true,true)
  f.sweep([[x,.691,-.178],[x,.692,.178]],.0031,0x321e23,6)
  for(const s of [-1,1]) {
    const z=s*.136
    f.sweep([[x-.091,.386,z,.011,.004],[x-.093,.665,z,.011,.004],
      [x-.077,.692,z,.011,.004],[x+.078,.692,z,.011,.004],
      [x+.093,.668,z,.011,.004],[x+.093,.381,z,.011,.004]],
      .01,a=>tint(0x1b1020,0x603420,.12+.62*abs(sin(a))**4),8,true,[0,0,1])
    locks(f,x,s)
  }
  for(const j of [1,3]) {
    const rim=[]
    for(let i=0;i<=32;i++)rim.push(edge(i*TAU/32,...piping[j]))
    f.stroke(rim,.0042,0x7d4331,5)
  }
}

export function carry(actor,time,shoulder,elbow,wrist) {
  const wave=actor.signal??0
  const lamp=actor.style.item==='lamp'
  const rise=lamp?.15+.85*wave:0
  const weight=sin(time*1.92+actor.seed)
  shoulder.rotation.set(.02-1.14*rise+.024*weight,.09*rise,lamp?-.231-.16*rise:.186)
  elbow.rotation.set(-.127-.96*rise,0,lamp?.129:-.102)
  wrist.quaternion.multiplyQuaternions(shoulder.quaternion,elbow.quaternion).invert()
  wrist.rotateX(.036*weight+.12*sin(time*4)*wave)
}

export function terminals(cast,traffic,glow) {
  const guards=[]
  const world=new THREE.Vector3()
  for(const side of [-1,1]){
    const z=side>0?29.524:18.476
    const guard=cast.add({role:'usher',street:true,terminal:true,variant:3,item:'lamp',hat:true},
      side*180.194,.381,z,side<0?1.097:-2.045)
    const lamp=glow(guard.position.x,1.17,z,0xffae51,.83,0)
    guards.push({guard,lamp,side})
    const a=side<0?32.457:14.515,b=side<0?14.515:32.457
    cast.add({role:'gent',street:true,terminal:true,variant:4,hat:true,overcoat:true,item:'case'},
      side*177.149,.12,a,side<0?1.854:-1.288)
    cast.add({role:'gown',street:true,terminal:true,variant:side<0?3:4,blonde:side>0,size:.964},
      side*177.149,.12,b,side<0?1.27:-1.86)
  }
  function update(eye) {
    for(const {guard,lamp,side} of guards) {
      if(!guard.mesh.visible || guard.position.distanceToSquared(eye)>56**2) {
        lamp.opacity=0
        continue
      }
      let incoming=0
      for(const car of traffic.trams.cars) {
        if(car.dir!==side)continue
        const d=(guard.position.x-car.position.x)*side
        incoming=max(incoming,smooth((37-d)/17)*smooth((d+6)/12))
      }
      guard.signal=incoming
      const grip=guard.bones[guard.rig.arms[-1].hand]
      grip.localToWorld(world.set(0,-.316,0))
      lamp.x=world.x
      lamp.y=world.y
      lamp.z=world.z
      lamp.opacity=.523+.208*incoming
    }
  }
  return {update}
}
