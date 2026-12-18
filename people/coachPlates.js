import * as THREE from 'three'
import { section } from './coachRange.js'
import { coachFinish } from './coachFinish.js'

const first=[37,204,73,8]

// The first garage examples keep their original NC, M, OV and RP
// numbers. The strides are coprime to their respective plate capacities.
export function numberFleet(fleet,cars,livery) {
  const next=first.slice()
  function issue(v) {
    const id=next[v]
    next[v]=v===1?(id+137)%1000:(id+37)%100
    return id
  }
  for(const c of fleet)c.register?.(issue(c.variant))
  for(const c of cars)if(!c.bus)c.registration=issue(livery(c))
}

// The registered car owns one byte per vertex. The much larger positions,
// normals, index and paint stay shared, including both open door ranges.
export function titledBody(shape,paint,cache) {
  const g=section(shape,0,shape.drawRange.count)
  const mark=new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count),1)
  g.setAttribute('nMark',mark)
  // The fleet disposes every view, including those held in reserve.
  cache.set(g,{sheet:g})
  return new THREE.Mesh(g,paint)
}

export function register(id=first[this.variant]) {
  if(this.registration===id)return
  this.registration=id
  const g=this.body.geometry
  const a=g.attributes.nMark
  for(const [i,j,code] of g.userData.stamps) {
    const number=code>=3072?Math.floor(id/100):code>=2048?Math.floor(id/10)%10:id%10
    a.array.fill(code&(1<<number)?0:1,i,j)
  }
  a.needsUpdate=true
}

// An instance carries only a serial. The shared cuts are indexed by the
// digit place above bit 9 and a ten-bit set of permitted digits below it.
export function markBatch(g,capacity) {
  if(!g.userData.stamps)return
  if(!g.attributes.nMark) {
    const marks=new Uint16Array(g.attributes.position.count)
    for(const [i,j,code] of g.userData.stamps)marks.fill(code,i,j)
    g.setAttribute('nMark',new THREE.BufferAttribute(marks,1))
  }
  const serials=new THREE.InstancedBufferAttribute(new Uint16Array(capacity),1)
  serials.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('nCode',serials)
  return serials
}

// Hide an inactive stroke by collapsing only its own triangle strip.
// No texture or extra pass. Shared features such as the coach's door
// leaves and the night bus have no number attribute and use zero.
export function plateFinish(paint) {
  if(paint.defaultAttributeValues?.nMark)return paint
  paint.defaultAttributeValues={...paint.defaultAttributeValues,nMark:[0],nCode:[0],nCut:[0,0,0]}
  const finish=paint.onBeforeCompile
  paint.customProgramCacheKey=()=> 'nocturne:coach-registration'
  paint.onBeforeCompile=shader=>{
    finish(shader)
    if(paint.defines?.INK_BODY)coachFinish(shader)
    shader.vertexShader=/* glsl */ `
      attribute float nMark;
      #ifdef USE_INSTANCING
        attribute float nCode;
      #endif
    `+shader.vertexShader.replace('#include <begin_vertex>',/* glsl */ `
      #include <begin_vertex>
      if(nMark>.5) {
        #ifdef USE_INSTANCING
          int code=int(nMark);
          int digit=int(nCode);
          if(code>=3072)digit/=100;
          else if(code>=2048)digit/=10;
          if((code & (1 << (digit%10)))==0)transformed=vec3(0.);
        #else
          transformed=vec3(0.);
        #endif
      }
    `)
  }
  return paint
}
