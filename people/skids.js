import * as THREE from 'three'
import { abs, clamp, cos, sin, smooth } from './form.js'

// Wheel-centred rubber deposits. The two rear tyres of a car slipping
// sideways follow their own arcs, even after the driver has come to rest.
const capacity=384
const vertexShader=`
  attribute vec3 skid;
  uniform float age;
  varying vec2 road;
  varying vec2 tyre;
  void main() {
    road=position.xz;
    tyre=vec2(skid.x,skid.y*(1.-smoothstep(3.,14.,age-skid.z)));
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const fragmentShader=`
  uniform sampler2D marks;
  varying vec2 road;
  varying vec2 tyre;
  void main(){
    float x=tyre.x;
    vec3 grain=texture2D(marks,road*.477).rgb;
    float fade=clamp(3.17*grain.y-.7+grain.x*.36,.27,1.);
    float edge=1.-smoothstep(.57,.998,abs(x)+(grain.y-.5)*.3);
    float grooves=(1.-smoothstep(.073,.173,abs(abs(x)-.393)))*(1.-smoothstep(.13,.49,fwidth(x)));
    gl_FragColor=vec4(.0048,.006,.0092,edge*tyre.y*fade*(1.-.57*grooves));
    #include <colorspace_fragment>
  }
`
export function tyrePrints({scene,ink},fleet) {
  const water=ink.roadWater
  if(!water?.uniforms.marks)return null
  const geo=new THREE.BufferGeometry()
  const data=new Float32Array(capacity*24)
  const stream=new THREE.InterleavedBuffer(data,6).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position',new THREE.InterleavedBufferAttribute(stream,3,0))
  geo.setAttribute('skid',new THREE.InterleavedBufferAttribute(stream,3,3))
  const indices=[]
  for(let j=0;j<capacity*4;j+=4)indices.push(j,j+1,j+2,j+2,j+1,j+3)
  geo.setIndex(indices)
  const age={value:0}
  const mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms:{age,marks:water.uniforms.marks},
    side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,
    polygonOffsetUnits:-1,polygonOffsetFactor:-1})
  mat.forceSinglePass=true
  const mesh=new THREE.Mesh(geo,mat)
  mesh.name='Tyre marks in the rain'
  mesh.frustumCulled=mesh.visible=false
  scene.add(mesh)
  water.hide(mesh)
  let head=0,used=0,last=-15,history=new WeakMap()
  function point(at,x,y,z,u,w,t) {
    data[at]=x
    data[at+1]=y+.0024
    data[at+2]=z
    data[at+3]=u
    data[at+4]=w
    data[at+5]=t
  }
  function write(v,wheel,x,z,strength){
    const now=age.value,h=wheel.road
    const d=Math.hypot(x-v.x,z-v.z)
    if(d<.119&&now-v.t<.083)return
    if(d>.021&&d<2.62&&now-v.t<.181&&abs(h-v.h)<.082){
      const width=.103
      const nx=(z-v.z)*width/d,nz=(v.x-x)*width/d
      const keep=v.nx*nx+v.nz*nz>.0019
      const ax=keep?v.nx:nx,az=keep?v.nz:nz
      const i=head*24
      point(i,   v.x-ax,v.h,v.z-az,-1,v.w,v.t)
      point(i+6, v.x+ax,v.h,v.z+az, 1,v.w,v.t)
      point(i+12,x-nx,h,z-nz,-1,strength,now)
      point(i+18,x+nx,h,z+nz, 1,strength,now)
      head=(head+1)%capacity
      if(used<capacity)used++
      v.nx=nx;v.nz=nz
      last=now
    }else{
      v.nx=v.nz=0
    }
    v.t=now;v.x=x;v.z=z;v.h=h;v.w=strength
  }
  function update(dt,driver) {
    if(!dt)return
    age.value+=dt
    const before=head
    for(const car of fleet.cars) {
      if(car!==driver&&!car.coast||!(car.slide>.113))continue
      const speed=Math.hypot(car.vx,car.vz)+1.57*abs(car.spin)
      if(speed<.54)continue
      const amount=.673*smooth((car.slide-.058)*1.31)*clamp((speed-.54)*.473)
      const a=sin(car.yaw),b=cos(car.yaw),p=car.position
      for(const wheel of car.wheels) {
        const x=p.x+wheel.s*.811*b+wheel.h*a,z=p.z-wheel.s*.811*a+wheel.h*b
        if(!history.has(wheel))history.set(wheel,{x,z,h:wheel.road,nx:0,nz:0,w:0,t:age.value})
        write(history.get(wheel),wheel,x,z,amount*(wheel.h>0?.694:1))
      }
    }
    if(head!==before){
      stream.clearUpdateRanges()
      if(head>before)stream.addUpdateRange(before*24,(head-before)*24)
      else{
        stream.addUpdateRange(before*24,(capacity-before)*24)
        if(head)stream.addUpdateRange(0,head*24)
      }
      stream.needsUpdate=true
      geo.setDrawRange(0,used*6)
    }
    mesh.visible=age.value-last<14
  }
  function clear() {
    history=new WeakMap()
    head=used=0;last=-15
    mesh.visible=false
  }
  function dispose() {
    scene.remove(mesh)
    geo.dispose()
    mat.dispose()
  }
  return {update,clear,dispose}
}
