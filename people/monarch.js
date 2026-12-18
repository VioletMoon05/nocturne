import * as THREE from 'three'
import { Form, TAU, cos, sin } from './form.js'
import { roadPool } from './fleet.js'
import { castStream, loadCast } from './castStream.js'

const file=new URL('./monarch.glb',import.meta.url).href
const x=-48,z=7.27,ground=.12

// Keep the same distant wash and city reflections as the moving cars. Inside
// the salon we also reflect the overhead strips in the imported clear coat.
function finish(ink,original) {
  const base=ink(0xffffff,{map:original.map,lit:.93,rim:.47,metal:.39,lacquer:true})
  const compile=base.onBeforeCompile
  base.customProgramCacheKey=()=> 'nocturne:coachbuilder'
  base.onBeforeCompile=shader=>{
    compile(shader)
    shader.uniforms.salonNormal={value:original.normalMap}
    shader.uniforms.salonFinish={value:original.metalnessMap}
    shader.fragmentShader=/* glsl */ `
      uniform sampler2D salonNormal;
      uniform sampler2D salonFinish;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',/* glsl */ `
      vec3 n = normalize(nFace);
      vec3 viewToEye = normalize(cameraPosition - nWorld);
      vec3 dx = dFdx(nWorld);
      vec3 dy = dFdy(nWorld);
      vec2 u = dFdx(vMapUv);
      vec2 v = dFdy(vMapUv);
      vec3 px = cross(dy,n), py = cross(n,dx);
      vec3 T = px*u.x+py*v.x;
      vec3 B = px*u.y+py*v.y;
      float scaleTB = inversesqrt(max(1.e-14,max(dot(T,T),dot(B,B))));
      vec3 bumps = texture2D(salonNormal,vMapUv).xyz*2.-1.;
      n = normalize(n+.34*scaleTB*(bumps.x*T+bumps.y*B));
      vec2 finish = texture2D(salonFinish,vMapUv).gb;
      vec3 ray = reflect(-viewToEye,n);
      float fr = pow(1.-clamp(dot(viewToEye,n),0.,1.),3.);
      float ruby = smoothstep(.025,.14,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));
      vec2 ceiling = nWorld.xz-vec2(-48.,7.27)+ray.xz*(5.93-nWorld.y)/max(.055,ray.y);
      float blur = min(.42,.084+length(fwidth(ceiling))*.29+finish.x*.119);
      float stripe = (1.-smoothstep(.062,.13+blur,abs(abs(ceiling.x)-1.67)))
                   * (1.-smoothstep(2.5,4.2,abs(ceiling.y)));
      float rim = (1.-smoothstep(.04,.11+blur,abs(abs(ceiling.y)-2.43)))
                * (1.-smoothstep(2.1,3.2,abs(ceiling.x)));
      vec3 gloss = stripe*vec3(.93,.675,.47)+rim*vec3(.45,.53,.98);
      float visible = 1.-smoothstep(16.,48.,distance(nWorld,cameraPosition));
      outgoingLight += visible*(ruby*vec3(.114,.004,.008)*(.36+.64*fr)
                      + gloss*(.22+.5*finish.y+.31*fr)*(1.-.48*finish.x));
      #include <opaque_fragment>
    `)
  }
  return base
}

// The showroom car arrives asynchronously, after the city programs start
// linking. Prepare its exact lacquer shader alongside the fitted cast.
export function warmMonarch(group,ink) {
  const map=new THREE.Texture()
  map.colorSpace=THREE.SRGBColorSpace
  const paint=finish(ink,{map,normalMap:map,metalnessMap:map})
  group.add(new THREE.Mesh(new THREE.PlaneGeometry(),paint))
}

function dais() {
  const f=new Form()
  f.loft([[.005,3.238],[.039,3.244],[.074,3.211],[.081,3.178]],0x130d18,72)
  f.loft([[.08,3.187],[.11,3.184]],0xc48c57,72)
  f.loft([[.11,3.139],[.217,3.139],[.241,3.086]],0x1e2038,72)
  f.loft([[.192,3.151],[.209,3.151]],0xffce8f,72)
  f.loft([[.237,3.11],[.258,3.044]],0x151421,72)
  for(const r of [2.872,2.946,3.016]) {
    f.loft([[.26,r+.011],[.261,r-.011]],0xb98358,72,null,false)
  }
  for(let i=0;i<36;i++) {
    const a=i*TAU/36, s=sin(a),c=cos(a)
    f.patch([[s*2.697,.261,c*2.697],[s*2.831+.044*c,.261,c*2.831-.044*s],
      [s*2.873,.261,c*2.873],[s*2.831-.044*c,.261,c*2.831+.044*s]],0x745442)
    f.loft([[.119,.019,.019,3.144*c,3.144*s],[.178,.018,.018,3.144*c,3.144*s]],0x9d6d40,6)
  }
  // Four low footlights. The front remains open to a low camera angle.
  for(const s of [-1,1]) for(const q of [-1,1]) {
    const x=2.7*s,z=1.856*q
    f.loft([[.004,.18,.18,z,x],[.041,.178,.178,z,x],[.064,.117,.117,z,x],
      [.406,.046,.046,z,x],[.44,.102,.102,z,x]],0x62402f,14)
    f.sweep([[x,.437,z],[x-s*.151,.531,z-q*.074]],.111,0x1d1d2c,14)
    f.sweep([[x-s*.146,.529,z-q*.073],[x-s*.161,.54,z-q*.082]],.098,0xffdfa2,14)
  }
  return f.surface()
}

// The showroom is behind the opening camera. Keep the shader warm, but
// upload its three large maps with the model during a later idle slice.
export function preloadMonarch(renderer) {
  return display=>{
    display.scene.traverse(m=>{
      if(!m.isMesh)return
      const {map,normalMap,metalnessMap}=m.material
      for(const t of [map,normalMap,metalnessMap])if(t)renderer.initTexture(t)
    })
  }
}

export function createMonarch({scene,ink,lights,glow,streamliner}) {
  const display=new THREE.Group()
  display.position.set(x,ground,z)
  display.name='Monarch • coachbuilders'
  const platform=new THREE.Mesh(dais(),ink(0xffffff,{lit:.74,rim:.3,metal:.29,vertexColors:true,side:THREE.DoubleSide}))
  const turntable=new THREE.Group()
  turntable.position.y=.263
  display.add(platform,turntable)
  scene.add(display)
  const bulbs=[
    {x:x-1.47,y:4.426,z:z+2.16,radius:5.91,color:0xffcc94,strength:1.03},
    {x:x+1.56,y:3.816,z:z-1.91,radius:5.54,color:0x91acff,strength:.733},
    {x:x+1.97,y:1.019,z:z+2.24,radius:3.52,color:0xff9c69,strength:.527}
  ]
  lights.push(...bulbs)
  const flares=[]
  for(const s of [-1,1]) for(const q of [-1,1]) {
    flares.push(glow(x+s*2.529,.659,z+q*1.773,0xffb070,.571,.376))
  }
  const pool=new THREE.Mesh(roadPool(),ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}))
  pool.position.y=-.018
  turntable.add(pool)
  let alive=true,ready=false,tourOffset=0
  const resources=new Set()
  async function load() {
    if(!alive)return
    try {
      const result=await loadCast(file,'low')
      if(alive)streamliner?.(result)
      const car=result.scene
      car.name='Monarch • oxblood streamliner'
      car.traverse(m=>{
        if(!m.isMesh)return
        resources.add(m.geometry)
        const mat=m.material
        for(const res of [mat,mat.map,mat.normalMap,mat.metalnessMap])if(res)resources.add(res)
        if(alive)m.material=finish(ink,mat)
      })
      if(!alive){for(const r of resources)r.dispose();return}
      turntable.add(car)
      ready=true
    } catch (err) {
      console.warn('The Monarch display could not be loaded.',err)
    }
  }
  if(globalThis.document)void castStream(scene).fit(display,load,true)
  function update(time,eye,tourTime=null) {
    const d=(eye.x-x)**2+(eye.z-z)**2
    display.visible=eye.y<18 && d<63*63
    if(tourTime!==null)tourOffset=.174*(tourTime-time)-.045
    turntable.rotation.y=1.079+.174*time+tourOffset
  }
  function dispose() {
    alive=false
    scene.remove(display)
    for(const r of resources)r.dispose()
    pool.geometry.dispose()
    platform.geometry.dispose()
    for(const light of bulbs) {
      const i=lights.indexOf(light)
      if(i>=0)lights.splice(i,1)
    }
    for(const flare of flares)flare.opacity=0
  }
  return {update,dispose,get ready(){return ready}}
}
