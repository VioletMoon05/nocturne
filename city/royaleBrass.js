import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { random } from './draft.js'

// The four circuits of the running lights are switched at the commutator.
// Each glass globe and its halo share a quad anchored on a real brass socket.
export function footlights(ctx) {
  const clock={value:0},rand=random(87544)
  ctx.materials.royaleLight=new THREE.ShaderMaterial({
    uniforms:{clock},toneMapped:false,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float clock;
      attribute vec3 color;
      varying vec3 point;
      varying vec2 p;
      varying float heat;
      void main() {
        point=(modelMatrix*vec4(position,1.)).xyz;
        vec4 eye=viewMatrix*vec4(point,1.);
        float tick=fract(clock*2.72);
        float rotor=clock*2.72-tick+smoothstep(.45,.95,tick);
        float charge=.5+.5*cos(1.570796*(color.g-rotor));
        heat=color.b*(color.g<0.?1.:.36+.82*charge*charge);
        p=uv*2.35;
        eye.xy+=p*color.r;
        eye.z+=color.r*.494;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      varying vec3 point;
      varying vec2 p;
      varying float heat;
      void main() {
        float r=length(p);
        float rim=clamp(fwidth(r)*.6,.04,.87);
        float edge=1.-smoothstep(1.-rim,1.+rim,r);
        float filament=1.-smoothstep(.14,.74,r);
        float reflection=max(0.,1.-5.1*distance(p,vec2(.34,.57)));
        vec3 opal=mix(vec3(.85,.334,.081),vec3(1.4,.931,.481),filament);
        vec3 light=opal*heat+vec3(.381,.248,.176)*reflection;
        vec3 lamp=haze(light,point,1.);
        float mist=clamp(heat*.317*(2.35-r),0.,.64);
        gl_FragColor=vec4(lamp,max(edge,mist));
        #include <colorspace_fragment>
      }`
  })
  if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ctx.updates.push((dt,t)=>{clock.value=t%1000})
  }
  return (d,x,y,z,r,bank=-1,energy=1,down=false)=>{
    const u=down?y-r*.98:y,v=down?z:z+r*.98
    d.rod([x,y,z],[x,u,v],r*1.23,0x996342,'metal',4,r*.796)
    const b=d.batch('royaleLight'),base=b.p.length/3
    const warm=energy*(rand()<.033?.044:.79+.32*rand())
    for(let j=0;j<4;j++)d.vertex(b,x,u,v,0,down?-1:0,down?0:1,[r,bank,warm],j===0||j===3?-1:1,j<2?-1:1)
    b.i.push(base,base+1,base+2,base,base+2,base+3)
  }
}
