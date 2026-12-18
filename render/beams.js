import * as THREE from 'three'

// Headlights share one instanced draw. Each source has a tapered shaft seen
// through airborne moisture and a separate streak projected on the asphalt.
export function createBeams(scene, atmosphere) {
  const points=[]
  const capacity=384
  const geom=new THREE.InstancedBufferGeometry()
  geom.setAttribute('position',new THREE.Float32BufferAttribute([
    -1,0,0,1,0,0,1,1,0,-1,1,0,
    -1,0,1,1,0,1,1,1,1,-1,1,1
  ],3))
  geom.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
  function field(name) {
    const attr=new THREE.InstancedBufferAttribute(new Float32Array(4*capacity),4)
    attr.setUsage(THREE.DynamicDrawUsage)
    geom.setAttribute(name,attr)
    return attr
  }
  const a=field('startRadius'), b=field('endRadius'), c=field('beamPower')
  const material=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    forceSinglePass:true, blending:THREE.AdditiveBlending, toneMapped:false,
    uniforms:{ uNoise:{value:atmosphere.noise}, uTime:atmosphere.clock },
    vertexShader:/* glsl */`
      attribute vec4 startRadius;
      attribute vec4 endRadius;
      attribute vec4 beamPower;
      varying vec4 uvw;
      varying vec4 tint;
      varying vec2 field;
      void main() {
        vec3 s=startRadius.xyz;
        vec3 t=endRadius.xyz;
        vec3 axis=normalize(t-s);
        vec3 eye=normalize(cameraPosition-s);
        vec3 lateral=cross(axis,eye);
        float angle=length(lateral);
        lateral/=max(.0001,angle);
        float v=position.y;
        float r=mix(startRadius.w,endRadius.w,v);
        vec3 p=mix(s,t,v)+lateral*position.x*r;
        float power=beamPower.a;
        if (position.z>.5) {
          vec2 right=normalize(vec2(axis.z,-axis.x));
          p.xz=mix(s.xz,t.xz,.04+1.01*v)+right*position.x*(r+.21);
          p.y=.019;
          power*=.72;
        } else {
          float forward=max(0.,dot(axis,eye));
          power*=smoothstep(.025,.15,angle)*(.38+.85*forward*forward);
        }
        // Carry the actual transverse distance to the fragment. A tapered
        // beam would otherwise have a hard seam down the face diagonal.
        float width=r+.21*position.z;
        uvw=vec4(width*position.x,position.yz,width);
        tint=vec4(beamPower.rgb,power);
        field=p.xz*.196+vec2(.012,-.037)*p.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D uNoise;
      uniform float uTime;
      varying vec4 uvw;
      varying vec4 tint;
      varying vec2 field;
      void main() {
        float transverse=abs(uvw.x/max(.0001,uvw.w));
        if(transverse>=.995)discard;
        float life=uvw.y;
        float strength;
        if(uvw.z>.5){
          // On the road the texture stays fixed as the headlights move.
          float film=texture2D(uNoise,field*vec2(2.91,1.483)).r;
          float grit=texture2D(uNoise,field*vec2(8.12,13.07)+.047*film).r;
          float border=transverse+.142*(film-.472);
          float spread=1.-smoothstep(.094,.959,border);
          float streak=.52+.418*film+.359*smoothstep(.421,.728,grit);
          strength=spread*smoothstep(.0,.199,life)*(1.-smoothstep(.302,.993,life))*streak;
        }else{
          vec2 wind=vec2(.023,-.017)*uTime;
          float cloud=texture2D(uNoise,field+wind).r;
          float veil=texture2D(uNoise,2.046*field+.117*cloud+.62*wind).r;
          float haze=smoothstep(.213,.765,.522*cloud+.478*veil);
          float core=(1.-smoothstep(.13,.91,transverse))*(.394+.768*haze);
          float shell=.12*exp2(-104.*(transverse-.492)*(transverse-.492));
          strength=(core+shell*haze)*(1.-smoothstep(.014,.923,life))*(1.-.31*life);
        }
        gl_FragColor=vec4(tint.rgb,tint.a*strength);
      }
    `
  })
  const mesh=new THREE.Mesh(geom,material)
  mesh.name='Wet avenue • headlamp shafts'
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=4
  scene.add(mesh)

  function beam(x,y,z,tx,ty,tz,color=0xffdda1,radius=.12,endRadius=1.4,strength=.14) {
    const source={x,y,z,tx,ty,tz,color,radius,endRadius,strength}
    points.push(source)
    return source
  }
  const rgb=new THREE.Color()
  function update(camera) {
    const eye=camera.position
    let count=0
    if(eye.y<36) for(const l of points) {
      if (l.strength<=.0001) continue
      const x=eye.x-l.x, y=eye.y-l.y, z=eye.z-l.z
      const d2=x*x+y*y+z*z
      if (d2>=92*92) continue
      if ((l.x-l.tx)**2+(l.z-l.tz)**2<.001) continue
      const fade=1-THREE.MathUtils.smoothstep(d2,1500,92*92)
      rgb.set(l.color)
      a.setXYZW(count,l.x,l.y,l.z,l.radius)
      b.setXYZW(count,l.tx,l.ty,l.tz,l.endRadius)
      c.setXYZW(count,rgb.r,rgb.g,rgb.b,l.strength*fade)
      ++count
      if (count>=capacity) break
    }
    mesh.visible=count>0
    geom.instanceCount=count
    if(count) a.needsUpdate=b.needsUpdate=c.needsUpdate=true
  }
  return {beam,update}
}
