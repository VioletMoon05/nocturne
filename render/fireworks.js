import * as THREE from 'three'
import { writeLights } from './celebration.js'
import { flightVertex,flightPixel,glareVertex,glarePixel,dustVertex,dustPixel } from './fireflight.js'
import { smokeVertex,smokePixel } from './firesmoke.js'

// A shared interleaved buffer contains only the stars that are alive.
// Its attributes are reused by the spark and ribbon draws. All movement,
// including the curved path in the wake of each light, is in the shader.
function stream(group,uniforms,data,names,lifetime,steps=0) {
  const stride=names.length*4
  const times=data.map(a=>a[3])
  const ends=data.map(a=>a[3]+(lifetime||a[13]))
  const eventTimes=times.concat(ends).sort((a,b)=>a-b)
  const longest=lifetime||Math.max(...data.map(a=>a[13]))
  let capacity=0,left=0
  for(let i=0;i<times.length;i++){
    while(times[left]<times[i]-longest)left++
    capacity=Math.max(capacity,i-left+1)
  }
  const buffer=new THREE.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride)
  buffer.setUsage(THREE.DynamicDrawUsage)
  const shapes=[]
  let last=-1, next=-1
  function draw(label,order,vertexShader,fragmentShader,segments=0,blend=THREE.AdditiveBlending) {
    const geometry=new THREE.InstancedBufferGeometry()
    const pos=[], index=[]
    for(let i=0;i<=(segments||1);i++){
      const x=segments?i/segments:i*2-1
      pos.push(x,-1,0,x,1,0)
      const a=i*2
      if(i>0)index.push(a-2,a-1,a,a,a-1,a+1)
    }
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    geometry.setIndex(index)
    for(let i=0;i<names.length;i++)
      geometry.setAttribute(names[i],new THREE.InterleavedBufferAttribute(buffer,4,4*i))
    geometry.instanceCount=0
    const mat=new THREE.ShaderMaterial({
      vertexShader,fragmentShader,uniforms,defines:segments?{TAIL:1}:{},
      blending:blend,transparent:true,side:THREE.DoubleSide,depthWrite:false,
      forceSinglePass:true,toneMapped:false
    })
    const m=new THREE.Mesh(geometry,mat)
    m.name='Midnight • '+label
    m.frustumCulled=false
    m.renderOrder=order
    group.add(m)
    shapes.push(m)
  }
  function lower(arr,t) {
    let a=0,b=arr.length
    while(a<b) {
      const i=(a+b)>>>1
      if(arr[i]<=t)a=i+1
      else b=i
    }
    return a
  }
  function update(time) {
    if(time>=last&&time<next)return
    const start=lower(times,time-longest)
    const end=lower(times,time)
    let count=0
    for(let i=start;i<end;i++) {
      if(ends[i]<=time)continue
      buffer.array.set(data[i],count++*stride)
    }
    if(count) {
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,count*stride)
      buffer.needsUpdate=true
    }
    for(const m of shapes) {
      m.geometry.instanceCount=count
      m.visible=count>0
    }
    last=time
    next=eventTimes[lower(eventTimes,time)]??Infinity
  }
  if(steps) {
    draw('gold leaf',6,flightVertex,flightPixel,steps)
    draw('stars',7,flightVertex,flightPixel)
  }
  return {draw,update}
}

export function createFireworks({scene,atmosphere}) {
  const root=new THREE.Group()
  root.name='Midnight • fireworks'
  root.visible=false
  root.renderOrder=-3
  scene.add(root)
  const lights=atmosphere.celebration.showPos.value
  const hues=atmosphere.celebration.showTint.value
  const uniforms={
    showTime:{value:0},curtain:{value:0},clouds:{value:atmosphere.noise},
    showPos:{value:lights},showTint:{value:hues}
  }
  const {stars,mist,flashes,dust}=writeLights()
  const trails=stream(root,uniforms,stars,['origin','motion','tint','duration','detail'],0,24)
  const bloom=stream(root,uniforms,flashes,['origin','props','tint'],2.79)
  bloom.draw('halo',8,glareVertex,glarePixel)
  const clouds=stream(root,uniforms,mist,['origin','props'],7.)
  clouds.draw('smoke',4,smokeVertex,smokePixel,0,THREE.NormalBlending)
  const motes=stream(root,uniforms,dust,['origin','tint','motion'],1.31)
  motes.draw('glitter',9,dustVertex,dustPixel)
  const smooth=THREE.MathUtils.smoothstep
  const indices=[0,0,0],weight=[0,0,0]

  function update(clock) {
    const t=clock.time
    const curtain=clock.active?1-smooth(t,clock.duration-.96,clock.duration):0
    uniforms.showTime.value=t
    uniforms.curtain.value=curtain
    root.visible=clock.active&&t>=5.8
    weight.fill(0)
    if(root.visible) {
      trails.update(t)
      bloom.update(t)
      clouds.update(t)
      motes.update(t)
      for(let i=0;i<flashes.length;i++) {
        const a=flashes[i],age=t-a[3]
        if(age<0)break
        if(age>4.7)continue
        const f=a[5]*curtain*(.05+.95*smooth(age,0,.046))*
            (.92*Math.exp(-age*4.51)+.64*Math.exp(-age*.862))
        if(f<=weight[2])continue
        let k=2
        while(k>0&&weight[k-1]<f) {
          weight[k]=weight[k-1]
          indices[k]=indices[k-1]
          k--
        }
        weight[k]=f
        indices[k]=i
      }
    }
    let total=0,x=0,y=0,z=0
    clock.glow.setRGB(0,0,0)
    for(let i=0;i<3;i++) {
      const a=flashes[indices[i]],f=weight[i]
      lights[i].set(a[0],a[1],a[2],f)
      hues[i].setRGB(a[8],a[9],a[10])
      total+=f
      x+=a[0]*f;y+=a[1]*f;z+=a[2]*f
      clock.glow.r+=f*a[8]
      clock.glow.g+=f*a[9]
      clock.glow.b+=f*a[10]
    }
    if(total>.00001){
      clock.glow.multiplyScalar(1/total)
      clock.origin.set(x/total,y/total,z/total)
    }
    clock.energy=Math.min(1,1.18*total)
    atmosphere.celebration.showFlow.value.set(t,
      smooth(t,1.791,5.37)*curtain*(1-smooth(t,clock.duration-2.344,clock.duration)),
      clock.energy)
  }
  return {update,uniforms,root}
}
