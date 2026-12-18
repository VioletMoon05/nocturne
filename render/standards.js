import * as THREE from 'three'

// The closest street standards share one atlas. In each tile the optical axis
// points straight down, with -Z at the top. Reuse the same map for direct
// light on the street and for extinction inside the cone.
export const GAS_SHADOW=/* glsl */ `
  uniform highp sampler2D standardDepth;
  uniform vec4 standards[4];
  uniform int standardRows;
  uniform vec3 unlitStandards[8];
  uniform int unlitCount;
  float lampBlock(vec3 q,int index,float softness){
    float h=-q.y;
    if(h<.54||h>5.84)return .0;
    vec2 tile=vec2(q.x,-q.z)/h*.3125+.5;
    float edge=max(abs(tile.x-.5),abs(tile.y-.5));
    if(edge>.48)return .0;
    vec2 corner=vec2(float(index%2),float(index/2));
    vec2 scale=vec2(.5,1./float(standardRows));
    vec2 uv=(tile+corner)*scale;
    // Inverse perspective for near .5 m, far 6 m.
    float z=(6./5.5)*(1.-.5/(h-.012-.006*h));
    vec2 pixel=1./vec2(textureSize(standardDepth,0));
    // The opal globe is an area light. Estimate its visible disc by
    // projecting the separation between the blocker and the receiver.
    // A shoe stays in sharp contact while a hat casts a penumbra.
    // Inside the beam, transmittance is already integrated along the ray.
    if(standardRows>1&&softness>1.){
      vec2 dx=vec2(pixel.x*2.25,0.),dy=vec2(0.,pixel.y*2.25);
      vec4 rim=vec4(textureLod(standardDepth,uv-dx,0.).r,
                    textureLod(standardDepth,uv+dx,0.).r,
                    textureLod(standardDepth,uv-dy,0.).r,
                    textureLod(standardDepth,uv+dy,0.).r);
      vec4 occ=smoothstep(.0001,.0016,vec4(z)-rim);
      float centre=max(.0,z-textureLod(standardDepth,uv,0.).r);
      float gap=(dot(occ,max(vec4(.0),vec4(z)-rim))+2.*centre)
                 /max(1.,dot(occ,vec4(1.))+2.*smoothstep(.0001,.0016,centre));
      // 1/blocker - 1/receiver = (5.5/3) * depth difference.
      float radius=clamp(.96+(.102*.3125*5.5/3.)*gap*scale.x/pixel.x,1.32,10.);
      float penumbra=0.;
      for(int i=0;i<16;i++){
        vec2 ring=vec2(cos(2.399963*float(i)),sin(2.399963*float(i)));
        vec2 offset=pixel*ring*(sqrt(float(i)+.39)*.25*radius);
        penumbra+=smoothstep(.00006,.0015,z-textureLod(standardDepth,uv+offset,0.).r);
      }
      return penumbra*.0625*(1.-smoothstep(.39,.48,edge));
    }
    float hit=0.;
    for(int i=0;i<8;i++){
      vec2 ring=vec2(cos(2.399963*float(i)),sin(2.399963*float(i)));
      vec2 offset=pixel*ring*sqrt(float(i)+.42)*softness;
      hit+=smoothstep(.0001,.002,z-textureLod(standardDepth,uv+offset,0.).r);
    }
    return hit*.125*(1.-smoothstep(.39,.48,edge));
  }
`

export function createStandards(renderer,atmosphere){
  const bulbs=[]
  const atlas=new THREE.WebGLRenderTarget(2,1)
  const depth=new THREE.DepthTexture(2,1,THREE.UnsignedIntType)
  atlas.depthTexture=depth
  const lens=new THREE.PerspectiveCamera(2*Math.atan(1.6)*180/Math.PI,1,.5,6)
  lens.rotation.x=-Math.PI/2
  lens.userData.nocturneReflection=true
  const stage=new THREE.Scene()
  stage.matrixWorldAutoUpdate=false
  stage.overrideMaterial=new THREE.MeshDepthMaterial({side:THREE.DoubleSide,colorWrite:false})
  const leaves=new WeakMap()
  const lights=Array.from({length:4},()=>new THREE.Vector4(0,0,0,0))
  const dark=Array.from({length:8},()=>new THREE.Vector3())
  const outages=[]
  const focus=new THREE.Vector3()
  const uniforms={standardDepth:{value:depth},standards:{value:lights},standardRows:{value:1},
    unlitStandards:{value:dark},unlitCount:{value:0}}
  let size=0,count=0,capacity=2
  function resize(ultra,capture,cinematic=false){
    capacity=cinematic?4:2
    uniforms.standardRows.value=capacity/2
    size=ultra?Math.min(renderer.capabilities.maxTextureSize>>1,capture||cinematic?1536:1024):0
    atlas.setSize(2*(size||1),uniforms.standardRows.value*(size||1))
    // The sampler stays in the street shader even if no lamps are near.
    // Initialise both attachments together before the first texture bind.
    uniforms.standardDepth.value=size?depth:null
    if(size)renderer.initRenderTarget(atlas)
    count=0
    for(const light of lights)light.w=0
  }
  function collect(o){
    // The coach roof and shell already occlude the downlight. Its
    // high-detail skinned cabin is visible through the windows, but not
    // from an overhead standard. Keep it out of every depth projection.
    if(!o.isMesh||o.userData.cabinOccupant||o.material.transparent||o.material.depthWrite===false||(!o.isSkinnedMesh&&o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender))return
    if(o.isSkinnedMesh||o.isInstancedMesh||o.material.defines?.INK_LACQUER||
      /^(Curled standards|Kerbside •|Star Avenue • shop blinds|Street •|News •|Calls •|Night edition|24 • Star Avenue|Pedestrian lanterns|Monarch_)/.test(o.name)){
      // traverseVisible already visits descendants. Rendering a parent
      // mesh recursively here would resubmit its passengers and every
      // child that we just culled. A leaf view borrows the live geometry,
      // skeleton, matrices and visibility without mutating the play scene.
      let leaf=o
      if(o.children.length){
        leaf=leaves.get(o)
        if(!leaf){
          leaf=Object.create(o,{children:{value:[]}})
          leaves.set(o,leaf)
        }
      }
      stage.children.push(leaf)
    }
  }
  function reset(){
    for(const light of lights)light.w=0
    uniforms.unlitCount.value=0
    count=0
  }
  function project(scene,camera){
    reset()
    if(camera.position.y>12)return
    if(!bulbs.length)for(const p of atmosphere.points){
      if(p.size===3.26&&p.color===0xffb561)bulbs.push({p,d:0,x:p.x,z:p.z})
    }
    if(!bulbs.length)return
    camera.getWorldDirection(focus).multiplyScalar(4.4).add(camera.position)
    // The flare follows its post during an impact. Do not leave a live
    // shadow projector in the pavement after that standard goes dark.
    outages.length=0
    for(const b of bulbs){
      if(b.p.opacity<.569&&Math.abs(b.x-focus.x)<84&&Math.abs(b.z-focus.z)<84){
        b.distance=Math.hypot(b.x-focus.x,b.z-focus.z)
        outages.push(b)
      }
      if(size)b.d=(b.p.opacity>.001&&b.p.y>3.4)?Math.hypot(b.p.x-focus.x,b.p.z-focus.z):Infinity
    }
    if(outages.length>dark.length)outages.sort((a,b)=>a.distance-b.distance)
    uniforms.unlitCount.value=Math.min(outages.length,dark.length)
    for(let k=0;k<uniforms.unlitCount.value;k++){
      const b=outages[k]
      dark[k].set(b.x,b.z,b.p.opacity/.57)
    }
    if(!size)return
    bulbs.sort((a,b)=>a.d-b.d)
    const reach=capacity===4?24:17
    const limit=Math.min(reach,bulbs[capacity]?.d??reach)
    const old=renderer.getRenderTarget(),clear=renderer.autoClear
    try {
      renderer.autoClear=false
      for(let i=0;i<capacity&&i<bulbs.length;i++){
        const {p,d}=bulbs[i]
        const strength=THREE.MathUtils.smoothstep(limit-d,0,3.75)*(1-THREE.MathUtils.smoothstep(camera.position.y,6,12))*
          THREE.MathUtils.smoothstep(p.y,3.4,4.7)*Math.min(1,p.opacity/.57)
        if(strength<.001)continue
        if(!count++){
          scene.traverseVisible(collect)
          renderer.setRenderTarget(atlas)
          renderer.clear(false,true,false)
        }
        lights[i].set(p.x,p.y,p.z,strength)
        lens.position.set(p.x,p.y,p.z)
        atlas.viewport.set(size*(i%2),size*Math.floor(i/2),size,size)
        renderer.setRenderTarget(atlas)
        renderer.render(stage,lens)
      }
    }finally{
      stage.children.length=0
      renderer.autoClear=clear
      renderer.setRenderTarget(old)
    }
  }
  return {uniforms,resize,project,reset,report:()=>({lampMaps:count,lampResolution:size,
    lampCapacity:size?capacity:0,unlitStandards:uniforms.unlitCount.value})}
}
