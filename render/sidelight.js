import * as THREE from 'three'

// Additional local light from the fixtures themselves. Material lighting
// carries the six closest practicals. These sources cover the other shop
// returns, advertising blades, moving trams and pendants in view. Work in
// camera space so a nearby lapel and a distant tower need the same precision.
const slots=16
export function createSidelight(atmosphere){
  const positions=Array.from({length:slots},()=>new THREE.Vector4())
  const tints=Array.from({length:slots},()=>new THREE.Vector4())
  const uniforms={windowLamps:{value:positions},windowTints:{value:tints},windowCount:{value:0}}
  const scores=new Float32Array(slots+1)
  const chosen=Array(slots+1)
  const color=new THREE.Color()
  const world=new THREE.Vector3(),forward=new THREE.Vector3()
  let limit=0
  function resize(ultra,cinematic,high=false){
    limit=cinematic?slots:ultra?8:high?4:0
    uniforms.windowCount.value=0
  }
  function update(camera){
    if(!limit)return
    const eye=camera.position
    camera.getWorldDirection(forward)
    scores.fill(0)
    for(const p of atmosphere.points){
      if(p.opacity<.055||p.size<.39||p.size>12)continue
      // Gas standards have a separate shadowed projection, including
      // the volumetric part. Do not refill those shadows with the bulb.
      if(p.size===3.26&&p.color===0xffb561)continue
      const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z
      const d2=x*x+y*y+z*z
      if(d2>43*43)continue
      // Estimate screen coverage and favour lights that can reach the
      // area ahead. A source just out of frame can still trace a sleeve.
      const along=x*forward.x+y*forward.y+z*forward.z
      const distance=Math.sqrt(d2)
      const aperture=Math.min(4.7,p.size)
      // Nearby fixtures surround the viewer, even while looking away.
      // Turn toward the frustum gradually only beyond the immediate pool.
      const surround=THREE.MathUtils.smoothstep(distance,2.8,10.7)
      const front=THREE.MathUtils.smoothstep(along/(distance+.001),-.72,.854)
      const coverage=1-surround*(1-front)*.849
      const reach=1-THREE.MathUtils.smoothstep(distance,18,43)
      const score=aperture*(.28+Math.sqrt(p.opacity))*reach*coverage/(3.4+distance)
      if(score<=scores[limit])continue
      let k=limit
      while(k&&scores[k-1]<score){
        scores[k]=scores[k-1]
        chosen[k]=chosen[k-1]
        k--
      }
      scores[k]=score
      chosen[k]=p
    }
    // Squeeze the last few slots into the cutoff instead of switching
    // two different colours at full strength when their ranks change.
    const cutoff=scores[limit]
    let count=0
    for(let i=0;i<limit;i++){
      const strength=THREE.MathUtils.smoothstep(scores[i]-cutoff,0,.007+.518*cutoff)
      if(strength<=.001)break
      const p=chosen[i]
      const aperture=Math.min(4.7,p.size)
      const height=p.mode==='plate'||p.mode==='tube'?1.2:1
      const radius=.132+.245*aperture*height
      const extent=1.9+3.07*aperture
      world.set(p.x,p.y,p.z).applyMatrix4(camera.matrixWorldInverse)
      positions[count].set(world.x,world.y,world.z,1/(extent*extent))
      color.set(p.color).multiplyScalar(strength*p.opacity*height)
      tints[count].set(color.r,color.g,color.b,radius*radius)
      count++
    }
    uniforms.windowCount.value=count
  }
  return {uniforms,resize,update,report:()=>({areaLights:uniforms.windowCount.value})}
}

export const SIDELIGHT=/* glsl */ `
  uniform vec4 windowLamps[${slots}];
  uniform vec4 windowTints[${slots}];
  uniform int windowCount;
  // A short ray in the visible depth field. Reject a point well in front
  // of the segment, such as the player's coat crossing a lit shop front.
  // The aperture radius controls the penumbra toward the fixture.
  float interruption(vec3 view,float softness){
    float z=-view.z;
    if(z<.14)return .0;
    vec2 uv=.5+.5*(view.xy/(z*optics.xy)-principal);
    vec2 edge=min(uv,1.-uv);
    float inside=smoothstep(.0,.036,min(edge.x,edge.y));
    float gap=z-axialDistance(uv);
    float epsilon=.013+z*.0014;
    return inside*smoothstep(epsilon,epsilon+softness,gap)*
      (1.-smoothstep(.51+softness,1.68+softness,gap));
  }
  vec3 windowLight(vec3 c,vec3 view,vec3 normal){
    if(windowCount==0||view.z< -49.||view.z>-.12)return c;
    float unlit=1.-smoothstep(.104,.56,max(c.r,max(c.g,c.b)));
    if(unlit<.001)return c;
    vec3 v=normalize(-view);
    float edge=1.-clamp(dot(normal,v),.0,1.);
    vec3 axis=2.*dot(normal,v)*normal-v;
    vec3 reflected=vec3(.0),incident=vec3(.0);
    for(int k=0;k<windowCount;k++){
      vec4 source=windowLamps[k];
      vec3 ray=source.xyz-view;
      float d2=max(.0001,dot(ray,ray));
      float cut=d2*source.w;
      if(cut>=1.)continue;
      vec4 lamp=windowTints[k];
      vec3 L=ray*inversesqrt(d2);
      float spread=lamp.w/(lamp.w+d2);
      float facing=clamp(.86*dot(normal,L)+.191+.19*spread,0.,1.);
      if(facing<.01)continue;
      // Solid angle of a finite source, with a soft outer cutoff.
      float light=spread*facing*(1.-cut)*(1.-cut);
      if(cinematic&&light>.0001){
        float size=sqrt(lamp.w);
        float blocked=interruption(view+ray*.186,.032+.116*size);
        blocked=max(blocked,interruption(view+ray*.454,.051+.24*size));
        blocked=max(blocked,interruption(view+ray*.754,.073+.392*size));
        light*=1.-.762*blocked;
      }
      // The reflected disc broadens with angular size. A close sleeve
      // takes a wide, soft highlight while a distant brass edge resolves
      // the same bulb into a thin moving line.
      float width=.027+.321*spread;
      float lobe=width/(width+max(.0,1.-dot(axis,L)));
      vec3 energy=lamp.rgb*light;
      reflected+=energy*lobe*lobe;
      incident+=energy;
    }
    float distanceFade=1.-smoothstep(29.,49.,-view.z);
    vec3 cloth=.144+.893*sqrt(clamp(c,vec3(0.),vec3(.24)));
    vec3 returned=incident*cloth+reflected*(.661+1.298*edge*edge);
    float peak=max(returned.x,max(returned.y,returned.z));
    return c+unlit*distanceFade*returned/(1.+9.7*peak);
  }
`
