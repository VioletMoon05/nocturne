import * as THREE from 'three'
import { random } from './draft.js'

// Cross-ribs widen slightly and fall faster during the free flight from
// a brass lip. Re-use the same batch for short droplets at the impact.
export function stream(d){
  const path=(s,t)=>[s*(.203-.066*t),1.87+.293*t-2.114*t*t,.228+.839*t-.023*s*s*t]
  for(let j=0;j<16;j++)for(let i=0;i<6;i++){
    const a=j/16,b=(j+1)/16,l=i/3-1,r=l+1/3
    const corners=[[l,a],[r,a],[r,b],[l,b]]
    d.face(corners.map(([x,y])=>path(x,y)),0xffffff,'cascade',corners)
  }
  const [x,,z]=d.world(0,0,1.067),rand=random(81713+Math.round(103*x+z*184))
  const g=d.batch('cascade')
  for(let i=0;i<68;i++){
    const n=g.p.length/3,seed=[rand(),rand(),rand()],dx=(rand()-.5)*.246
    for(const [u,v] of [[-1,2],[1,2],[1,3],[-1,3]])d.vertex(g,dx,.056,1.067,0,1,0,seed,u,v)
    g.i.push(n,n+1,n+2,n,n+2,n+3)
  }
}

export function fall(beat,grain){
  return new THREE.ShaderMaterial({
    name:'Nacre • falling glass',vertexColors:true,toneMapped:false,
    transparent:true,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{beat,grain},
    vertexShader:`
      uniform float beat;
      varying vec2 st;
      varying vec3 n;
      varying float power;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vec3 eye=normalize(cameraPosition-p);
        n=mat3(modelMatrix)*normal;
        st=uv;
        power=1.;
        if (uv.y<1.5){
          float v=uv.y;
          float w=sin(44.*v-19.*beat+1.57*uv.x+2.39*p.z);
          float u=cos(13.1*uv.x-3.6*v+5.2*beat+p.z);
          p.z+=.016*v*uv.x*u;
          p.x+=.016*v*(w+.436*u);
          p.y+=.014*v*w;
        }else{
          float t=fract(beat*(1.573+1.43*color.x)+color.y);
          float a=color.z*6.283185;
          vec2 offset=vec2(cos(a),sin(a))*(.173+.321*color.x);
          p.xz+=t*offset;
          p.y+=t*(1.-t)*(.214+1.156*color.x*color.x);
          power=sin(3.14159*t);
          float radius=.007+.017*color.y;
          float w=uv.y-2.5;
          vec2 dir=normalize(vec2(eye.z,-eye.x)+.00001);
          p.xz+=dir*radius*uv.x+w*offset*.085;
          p.y+=w*(2.341*radius+.074*(1.-2.*t));
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float beat;
      uniform sampler2D grain;
      varying vec2 st;
      varying vec3 n;
      varying float power;
      void main(){
        if(st.y>1.5){
          float radius=length(vec2(st.x,2.*(st.y-2.5)));
          gl_FragColor=vec4(.82,1.24,1.14,power*(1.-smoothstep(.33,.993,radius)));
        }else{
          vec2 p=st*vec2(.193,.312)-vec2(0.,.483*beat);
          vec2 turbulence=texture2D(grain,p).rg-.5;
          float waviness=sin(st.y*32.83-beat*18.15+st.x*.817);
          float rib=pow(.5+.5*cos(st.x*19.73+waviness+turbulence.x*3.31),4.);
          float edge=smoothstep(.63,1.,abs(st.x));
          float shine=.52*rib+.86*edge+.147*turbulence.y+.26*max(0.,waviness);
          float bubbles=smoothstep(.487,.745,st.y+turbulence.x)*.41;
          vec3 c=mix(vec3(.024,.367,.317),vec3(.864,1.362,1.124),shine+bubbles);
          c*=.876+.107*abs(n.x);
          gl_FragColor=vec4(c,clamp(.511+.43*shine+.17*bubbles,.35,.967));
        }
        #include <colorspace_fragment>
      }`
  })
}
