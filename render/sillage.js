import * as THREE from 'three'
import { SWELL,height } from './swell.js'
import { waterLevel } from '../city/river.js'

// Separate free droplets from the pressure wave. Once thrown, every drop
// carries its own momentum, even after the pilot cuts the engine or turns.
function bowSpray(scene,tide) {
  const limit=1344
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  const source=new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4)
  const velocity=new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4)
  source.setUsage(THREE.DynamicDrawUsage)
  velocity.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('birth',source)
  g.setAttribute('velocity',velocity)
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,
    uniforms:{tide},
    vertexShader:/* glsl */ `
      attribute vec4 birth;
      attribute vec4 velocity;
      uniform float tide;
      varying vec2 q;
      varying vec4 tint;
      void main(){
        float a=tide-birth.w;
        q=position.xy;
        float vy=velocity.y;
        float end=vy*.20387+.046;
        if(a<.0||a>end||velocity.w==.0) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        vec3 p=birth.xyz+velocity.xyz*a;
        p.y-=4.905*a*a;
        vec3 speed=velocity.xyz-vec3(.0,9.81*a,.0);
        vec3 cam=normalize(cameraPosition-p);
        vec3 side=normalize(cross(speed,cam));
        vec3 along=cross(cam,side);
        float age=a/end;
        float radius=velocity.w*(1.-.41*age);
        float tail=1.11+.064*length(speed);
        p+=radius*(q.x*side+q.y*tail*along);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        float gold=smoothstep(.69,.946,fract(velocity.z*18.91+birth.x*.913));
        vec3 light=mix(vec3(.341,.507,.682),vec3(1.71,.834,.35),gold);
        float sparkle=1.-smoothstep(.037,1.,abs(.41-age)*5.3);
        tint=vec4(light*(.718+1.32*sparkle),(.89-.34*age)*
          (1.-smoothstep(.711,.991,age))*smoothstep(.0,.09,age));
      }`,
    fragmentShader:/* glsl */ `
      varying vec2 q;
      varying vec4 tint;
      void main(){
        float d=abs(q.x)+q.y*q.y;
        float blade=1.-smoothstep(.11,.924,d);
        gl_FragColor=vec4(tint.rgb,tint.a*blade);
      }`
  })
  const spray=new THREE.Mesh(g,m)
  spray.name='Rivergate • flying spray'
  spray.frustumCulled=false
  spray.renderOrder=9
  spray.visible=false
  scene.add(spray)
  let cursor=0,seed=103945,start=0,last=-10,carry=0
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function reset() {
    cursor=carry=start=0
    g.instanceCount=0
    velocity.array.fill(0)
    velocity.needsUpdate=true
    last=-10
    spray.visible=false
  }
  function update(boat,dt,t) {
    const power=THREE.MathUtils.smoothstep(Math.abs(boat.speed),.9,13.9)
    if(power<.001) {
      spray.visible=t-last<.53
      return
    }
    const gap=t-last>.56
    last=t
    const duration=gap?.38:dt
    const speed=boat.speed
    carry+=duration*(250+2140*power)*Math.sqrt(power)
    const amount=Math.min(limit,Math.floor(carry))
    carry-=amount
    if(!amount)return
    const s=Math.sin(boat.yaw),c=Math.cos(boat.yaw)
    const sideBias=.251*(boat.steer||0)
    for(let i=0;i<amount;i++) {
      const sign=rand()<.5?-1:1
      const age=rand()*duration
      const crest=rand()
      const z=speed<0?-3.2:2.48-4.19*Math.pow(crest,1.364)
      const x=sign*(.68+.39*THREE.MathUtils.smoothstep(crest,0,.74)+.079*rand())
      const a=z-age*speed
      const px=boat.position.x+c*x+s*a
      const pz=boat.position.z-s*x+c*a
      const strength=power*(1.-sign*sideBias)
      const h=height(px,pz,t-age)+.052+.037*strength
      const outward=sign*(.84+rand()*2.64+.18*(2.-z))*strength
      const rise=(.47+1.27*rand()+.748*rand()**4)*Math.sqrt(strength)
      const forward=speed*(.19+.246*rand())
      const radius=(.0038+.0151*rand()**3)*(.51+.59*power)
      source.setXYZW(cursor,px,h,pz,t-age)
      velocity.setXYZW(cursor,c*outward+s*forward,rise,-s*outward+c*forward,radius)
      cursor=(cursor+1)%limit
      start=Math.min(limit,start+1)
    }
    source.needsUpdate=velocity.needsUpdate=true
    g.instanceCount=start
    spray.visible=true
  }
  return {update,reset,dispose(){spray.removeFromParent();g.dispose();m.dispose()}}
}

// A pair of ribbons and a propeller wash laid down at fixed travelled
// distances, rather than fixed frame counts. Old turns remain on the river.
function propeller(scene,uniforms) {
  const length=72,lanes=3,columns=7
  const stride=lanes*columns
  const g=new THREE.BufferGeometry()
  const p=new THREE.BufferAttribute(new Float32Array(length*stride*3),3)
  const value=new THREE.BufferAttribute(new Float32Array(length*stride*3),3)
  p.setUsage(THREE.DynamicDrawUsage)
  value.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('position',p)
  g.setAttribute('tints',value)
  const indices=[]
  for(let i=0;i<length-1;i++)for(let j=0;j<stride;j++) {
    if(j%columns===columns-1)continue
    const a=i*stride+j,b=a+stride
    indices.push(a,b,b+1,a,b+1,a+1)
  }
  g.setIndex(indices)
  g.setDrawRange(0,0)
  const m=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,depthWrite:false,transparent:true,toneMapped:false,
    uniforms:{tide:uniforms.tide,fleck:uniforms.fleck},
    vertexShader:SWELL+/* glsl */ `
      attribute vec3 tints;
      varying vec3 wet;
      varying vec2 ground;
      void main() {
        vec3 p=position;
        p.y+=wave(p.xz).x;
        wet=tints;
        ground=p.xz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      uniform float tide;
      uniform sampler2D fleck;
      varying vec3 wet;
      varying vec2 ground;
      void main() {
        vec2 q=ground*vec2(.018,.031)+vec2(.0011,-.0028)*tide;
        vec3 a=texture2D(fleck,q).rgb-.5;
        vec3 b=texture2D(fleck,q*1.91+vec2(.004,-.002)*tide).rgb-.5;
        // A scar of churned water with fine dancing edges. Use the boat's
        // actual travelled distance for the repeating ribs, so the bubbles
        // keep their places as a turn propagates down the wake.
        vec3 speck=texture2D(fleck,q*vec2(5.28,3.73)+vec2(.006,-.008)*tide).rgb-.5;
        float side=abs(wet.x+.391*a.r+.179*b.b+.093*speck.x);
        float central=1.-smoothstep(.0,.946,side);
        float ribs=.5+.5*sin(wet.z*6.21-side*5.8+tide*4.01+2.17*a.g+1.446*b.b);
        float textureWash=.537*a.g+.312*b.r+.557*speck.b;
        float white=smoothstep(.522,.841,central*.832+textureWash+.186*ribs);
        float sparkle=smoothstep(.106,.32,speck.r+.207*b.g+.168*a.r);
        float shine=clamp(.117+.238*ribs+a.b*.641+.396*sparkle,.0,1.);
        vec3 foam=mix(vec3(.031,.077,.123),vec3(.516,.642,.661),white*shine);
        foam+=vec3(.464,.242,.084)*sparkle*shine*white;
        float alpha=.596*white+.277*central+.114*sparkle;
        gl_FragColor=vec4(foam,wet.y*alpha*(1.-smoothstep(.683,.986,abs(wet.x))));
      }
    `
  })
  const ribbon=new THREE.Mesh(g,m)
  ribbon.renderOrder=6
  ribbon.name='Rivergate • wake'
  ribbon.frustumCulled=false
  ribbon.visible=false
  scene.add(ribbon)
  const history=Array.from({length},()=>({x:0,z:0,s:0,c:0,time:0,d:0,energy:0}))
  let n=0,cursor=0,distance=0
  function reset(){ n=cursor=distance=0;ribbon.visible=false }
  function update(boat,t) {
    const s=Math.sin(boat.yaw),c=Math.cos(boat.yaw)
    const x=boat.position.x-s*3.13,z=boat.position.z-c*3.13
    const power=THREE.MathUtils.smoothstep(boat.speed,.3,12)
    const head=history[cursor]
    const step=n?Math.hypot(x-head.x,z-head.z):0
    if(power>.001&&(!n||step>.458)) {
      distance+=step
      cursor=(cursor+1)%length
      Object.assign(history[cursor],{x,z,s,c,time:t,d:distance,energy:Math.sqrt(power)})
      n=Math.min(length,n+1)
    }
    if(!n||t-history[cursor].time>4.6) {ribbon.visible=false;return}
    for(let i=0;i<n;i++) {
      const a=history[(cursor+length-i)%length]
      const age=t-a.time
      const d=distance-a.d
      const weight=a.energy*(1.-THREE.MathUtils.smoothstep(age,.279,4.39))*(1.-THREE.MathUtils.smoothstep(i,42,length-1))
      for(let j=0;j<lanes;j++) {
        const side=j-1
        const half=side?.703+.052*d:1.13+.067*d
        const centre=side*(1.78+.251*d+.49*age)
        const exposure=weight*(side?.90:.77)*(1-.41*THREE.MathUtils.smoothstep(d,.01,7))
        for(let k=0;k<columns;k++) {
          const u=k/(columns-1)*2-1
          const off=centre+half*u
          const raise=side?.055+.147*(1.-u*u)*weight:.049+.06*(1-u*u)*weight
          const index=i*stride+j*columns+k
          p.setXYZ(index,a.x+a.c*off,raise,a.z-a.s*off)
          value.setXYZ(index,u,exposure,a.d)
        }
      }
    }
    g.setDrawRange(0,(n-1)*(stride-lanes)*6)
    p.needsUpdate=value.needsUpdate=true
    ribbon.visible=n>1
  }
  return {update,reset,dispose(){ribbon.removeFromParent();g.dispose();m.dispose()}}
}

export function createSillage(scene,uniforms) {
  const droplets=bowSpray(scene,uniforms.tide)
  const wake=propeller(scene,uniforms)
  const previous=new THREE.Vector3(0,waterLevel,0)
  let shown=false
  function update(boat,dt,t) {
    const active=boat?.position&&boat.active
    if(!active||previous.distanceToSquared(boat.position)>49.) {
      if(shown){droplets.reset();wake.reset()}
      shown=false
    }
    if(!active)return
    previous.copy(boat.position)
    shown=true
    droplets.update(boat,dt,t)
    wake.update(boat,t)
  }
  return {update,dispose(){droplets.dispose();wake.dispose()}}
}
