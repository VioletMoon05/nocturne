import * as THREE from 'three'
import { clamp, cos, sin, max } from './form.js'

// One transient draw for a glint, a brief filament in the air, then sparks.
// All positions are in the street. Only the flares face the viewer.
const vertexShader=`
  attribute vec3 energy;
  varying vec3 power;
  varying vec2 st;
  void main(){
    st=uv;
    power=energy;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const fragmentShader=`
  varying vec3 power;
  varying vec2 st;
  void main(){
    float d=dot(st,st);
    float light=.73*exp(-8.*d)+.27*exp(-2.52*d);
    gl_FragColor=vec4(power*light*clamp(1.-d,0.,1.),1.);
    #include <colorspace_fragment>
  }
`
export function opalLight(context,service=false) {
  const {scene,camera,ink,lights}=context
  const n=84
  const pos=new Float32Array(n*12),energy=new Float32Array(n*12)
  const uv=[],faces=[]
  for(let i=0;i<n;i++){
    const k=i*4
    uv.push(-1,-1,1,-1,1,1,-1,1)
    faces.push(k,k+1,k+2,k,k+2,k+3)
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('energy',new THREE.BufferAttribute(energy,3).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  const mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false})
  mat.forceSinglePass=true
  const mesh=new THREE.Mesh(geo,mat)
  mesh.name=service?'Patrol • service flash':'Opal • reflected light'
  mesh.visible=mesh.frustumCulled=false
  mesh.renderOrder=12
  scene.add(mesh)
  ink.roadWater?.hide(mesh)
  const warm={x:0,y:0,z:0,color:service?0xff9e53:0xffc775,radius:4.21,strength:0}
  const cool={...warm,color:0x8ee1ff,radius:2.63}
  lights.push(warm,cool)
  const vec=()=>new THREE.Vector3()
  const start=vec(),hand=vec(),end=vec(),v=vec(),u=vec(),normal=vec(),line=vec(),at=vec(),right=vec(),up=vec()
  const panel=vec(),across=vec(),originArc=vec(),a=vec(),b=vec(),reflection=vec()
  let count=0,age=1,seed=0,surface=false,hit=false,water=false,mark=null
  function put(x,y,p,r,g,b,f){
    pos[count]=p.x+u.x*x+v.x*y
    energy[count++]=r*f
    pos[count]=p.y+u.y*x+v.y*y
    energy[count++]=g*f
    pos[count]=p.z+u.z*x+v.z*y
    energy[count++]=b*f
  }
  function quad(p,r,g,b,f){
    put(-1,-1,p,r,g,b,f); put(1,-1,p,r,g,b,f)
    put(1,1,p,r,g,b,f); put(-1,1,p,r,g,b,f)
  }
  function glow(p,width,height,f){
    u.copy(right).multiplyScalar(width)
    v.copy(up).multiplyScalar(height)
    quad(p,1,.69,.37,f)
  }
  function shoot(origin,target,landed,person,electric,liquid=false,chip=null){
    start.copy(origin)
    end.copy(target)
    mark=chip
    age=0
    seed+=1.832
    water=liquid
    surface=landed&&!water
    hit=person
    line.subVectors(end,start).normalize()
    if(electric){
      panel.copy(electric)
      across.set(panel.z,0,-panel.x)
      if(across.lengthSq()<.023)across.set(1,0,0)
      else across.normalize()
      originArc.copy(target).addScaledVector(panel,.092)
    }else panel.set(0,0,0)
    if(!water)end.addScaledVector(line,mark?-.012:-.04)
    reflection.copy(end)
    Object.assign(warm,{x:start.x,y:start.y,z:start.z})
    Object.assign(cool,{x:end.x,y:end.y,z:end.z})
  }
  function splash(t){
    const k=clamp(1-t/.39),r=.037+1.037*t-.49*t*t
    // The short crown, expanding run of foam and the droplets share the
    // transient shot buffer. No hot sparks or point light on the river.
    const life=clamp(1-t/.184)
    u.copy(right).multiplyScalar(.094+.13*t)
    v.set(0,.051+.183*sin(15*t),0)
    at.copy(end).addScaledVector(v,.64)
    quad(at,.47,.78,1,1.67*life)
    for(let i=0;i<21;i++){
      const w=i*.2992
      at.copy(end)
      at.x+=r*sin(w);at.z+=r*cos(w)
      u.set(cos(w),0,-sin(w)).multiplyScalar(r*.23)
      v.set(sin(w),0,cos(w)).multiplyScalar(.031)
      quad(at,.54,.86,1,k*(.32+.24*sin(w*23+seed)))
    }
    for(let i=0;i<31;i++){
      const w=seed+i*2.432,lift=1.94+1.219*sin(i*4.52+seed)
      const speed=.92+.659*sin(i*7.179)
      at.copy(end)
      at.y+=lift*t-6.37*t*t
      if(at.y<end.y)continue
      at.x+=(sin(w)*speed+line.x*.472)*t
      at.z+=(cos(w)*speed+line.z*.472)*t
      u.copy(right).multiplyScalar(.014+.008*cos(i*4.619))
      v.set(sin(w)*speed,lift-t*12.74,cos(w)*speed).multiplyScalar(.016)
      quad(at,.47,.81,1,k*(.86+.41*sin(i)))
    }
  }
  function discharge(t){
    // Two jumping gaps find the nickel supports as the current decays.
    // Short world-space segments carry the arc out from the enamel.
    const pulse=(at,width)=>Math.exp(-((at-t)**2)/(width*width))
    const k=.98*pulse(.037,.042)+.73*pulse(.092,.028)+.67*pulse(.222,.035)+.31*pulse(.324,.024)
    if(k<.011)return
    cool.strength+=3.35*k
    u.copy(right).multiplyScalar(.381)
    v.copy(up).multiplyScalar(.278)
    quad(originArc,.39,.69,1.0,.86*k)
    u.multiplyScalar(.193);v.multiplyScalar(.202)
    quad(originArc,.84,.95,1,6.47*k)
    const phase=seed+Math.floor(t*43)*.318
    for(let j=0;j<2;j++){
      a.copy(originArc)
      const lift=(j===0?-.126:.144)+.092*sin(phase*1.91)
      const span=(j===0?1:-1)*(.227+.088*cos(phase*2.08)+.122*k)
      for(let i=1;i<=8;i++){
        const f=i/8,m=f*(1-f)*4
        b.copy(originArc).addScaledVector(across,span*f).addScaledVector(panel,m*(.093+.06*sin(i*1.37+phase)))
        b.y+=lift*f+m*(.09*sin(phase*6.37+11.7*i+j*51.1)+.026*cos(i*5.64))
        v.subVectors(b,a).multiplyScalar(.636)
        at.lerpVectors(a,b,.5)
        normal.subVectors(camera.position,at)
        u.crossVectors(v,normal).normalize().multiplyScalar(.037)
        quad(at,.36,.67,1,k*.73)
        u.multiplyScalar(.263)
        quad(at,.74,.92,1,k*4.27)
        a.copy(b)
      }
    }
  }
  function clear(){
    mesh.visible=false
    mark=null
    warm.strength=cool.strength=0
    age=1
  }
  let cold=true
  function update(dt,origin) {
    if(age>.39){
      // One empty pair of triangles warms the additive pass in the first
      // city frame. The initial position and energy buffers are all zero.
      mesh.visible=cold
      if(cold){geo.setDrawRange(0,6);cold=false}
      return
    }
    cold=false
    age+=dt
    if(age>.39){clear();return}
    count=0
    const t=age,flame=clamp(1-t/(service?.098:.127))**2
    // The trace remains on its original line. The short bloom illuminating
    // the fingers follows the hand while it rises, even on a 30 Hz display.
    hand.copy(origin||start)
    warm.x=hand.x; warm.y=hand.y; warm.z=hand.z
    warm.strength=3.96*flame
    // Detached sparks and the tracer retain their launch position. The
    // reflection stays on the moving car, never suspended in its wake.
    const lit=surface&&!hit&&t<.22&&(!mark||context.coachMarks?.follow(mark,reflection))
    if(mark&&lit){cool.x=reflection.x;cool.y=reflection.y;cool.z=reflection.z}
    cool.strength=lit?2.4*clamp(1-t/.21)**2:0
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    up.set(0,1,0).applyQuaternion(camera.quaternion)
    if(flame>.001) {
      const close=camera.position.distanceToSquared(start)<1.75
      const burst=close?.63:1
      glow(hand,.135*burst,.127*burst,2.19*flame)
      glow(hand,.283*burst,.027*burst,1.41*flame)
      glow(hand,.366*burst,.271*burst,.168*flame)
      // A split, warm corona around the opal. The blue-white centre
      // moves out of the wings before the last grains of light fade.
      const range=Math.min(.29,.61*start.distanceTo(end))
      at.copy(hand).addScaledVector(line,range*(.32+t*5.13))
      u.copy(right).multiplyScalar(.098*burst)
      v.copy(up).multiplyScalar(.112*burst)
      if(service)quad(at,1,.82,.47,flame*1.77)
      else quad(at,.34,.81,1,flame*1.77)
      if(range>.24)for(let j=0;j<7;j++){
        const a=seed+j*2.754
        normal.copy(right).multiplyScalar(sin(a)).addScaledVector(up,cos(a))
        const r=burst*(.057+.038*sin(j*17.32))
        v.copy(line).multiplyScalar(.49*range*(.72+.31*cos(a*3))).addScaledVector(normal,r)
        u.crossVectors(v,at.subVectors(camera.position,start)).normalize().multiplyScalar(.038*burst)
        at.copy(hand).addScaledVector(v,.88+t*4.1)
        quad(at,1,.491+.289*cos(a),.2,flame*(.56+.3*sin(j*6.7)))
      }
      // The fine filament lasts a fraction of a second; its width is in
      // metres, never a screen overlay drawn across a pillar.
      normal.subVectors(start,camera.position)
      v.subVectors(end,start).multiplyScalar(.493)
      u.crossVectors(v,normal).normalize().multiplyScalar(.016)
      quad(at.lerpVectors(start,end,.5),1,.819,.533,flame*clamp(1-t/.052)*(service?.46:.94))
    }
    if(lit){
      const k=clamp(1-t/.22)**2
      glow(reflection,.37,.32,k*.32)
      glow(reflection,.083,.073,k*2.67)
    }
    const countSpark=surface&&!hit?26:7
    for(let i=0;i<countSpark;i++){
      const far=i>=7
      const w=seed+i*23.3,vel=(far?3.18:1.63)*(1+.47*cos(w*18.2))
      const life=(far?.301:.21)+.083*sin(i*19.2)
      if(life<t)continue
      const travel=t*(1-.76*t)
      v.set(sin(w),.43+.932*cos(w*3.8),cos(w)).addScaledVector(line,far?-.78:1)
      v.multiplyScalar(vel)
      at.copy(far?end:start).addScaledVector(v,travel)
      at.y-=t*t*4.32
      v.y-=t*8.64
      if(at.y<.02)continue
      v.multiplyScalar(.019)
      normal.subVectors(at,camera.position)
      u.crossVectors(v,normal).normalize().multiplyScalar(far?.013:.006)
      quad(at,1,.81-.42*cos(i*13.2),.32,clamp(1-t/life)*1.427)
    }
    if(panel.lengthSq())discharge(t)
    if(water)splash(t)
    geo.setDrawRange(0,count/2)
    geo.attributes.position.needsUpdate=geo.attributes.energy.needsUpdate=true
    mesh.visible=count>0
  }
  return {update,shoot,clear,dispose(){
    clear()
    scene.remove(mesh)
    geo.dispose()
    mat.dispose()
    for(const l of [warm,cool]){const i=lights.indexOf(l);if(i>=0)lights.splice(i,1)}
  }}
}
