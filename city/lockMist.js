import * as THREE from 'three'
import { Draft,random } from './draft.js'

// A tile of continuous, periodic value noise. The surface drifts at two
// different speeds so the lobes shear apart as they leave the pipes.
function vapour(){
  const r=random(341),s=128
  const seed=Float32Array.from({length:s*s},r),raw=new Uint8Array(s*s)
  const f=t=>t*t*(3-2*t)
  const sample=(a,b,n)=>seed[(a&(n-1))+s*(b&(n-1))]
  for(let j=0;j<s;j++)for(let i=0;i<s;i++){
    let c=0,k=.477
    for(let n=4;n<=64;n*=2){
      const u=i*n/s,v=j*n/s,a=Math.floor(u),b=Math.floor(v),x=f(u-a),y=f(v-b)
      const row=m=>sample(a,m,n)*(1-x)+x*sample(a+1,m,n)
      c+=k*((1-y)*row(b)+y*row(b+1))
      k*=.561
    }
    raw[j*s+i]=Math.min(255,Math.floor(244*c))
  }
  const map=new THREE.DataTexture(raw,s,s,THREE.RedFormat)
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.generateMipmaps=true
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.needsUpdate=true
  return map
}

export function lockMist(ctx,parent){
  const age={value:0}
  ctx.materials.lockSteam=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,vertexColors:true,
    uniforms:{age,noiseMap:{value:vapour()}},
    vertexShader:/* glsl */`
      uniform float age;
      varying vec2 grain,border;
      varying float power;
      varying vec3 dye;
      void main(){
        vec2 local=(uv-.5)*color.xy;
        vec3 pos=position-vec3(local,0.);
        float phase=dot(pos.xz,vec2(1.731,.242));
        float steam=step(1.,color.z);
        float t=clamp((mod(age,2.64)-.14)/.56,0.,1.);
        float vent=smoothstep(.0,.21,t)*(1.-smoothstep(.43,1.,t));
        pos.x+=mix(.57*sin(phase+age*.291),.159*sin(phase+t*4.),steam);
        pos.y+=mix(.156*sin(phase+age*.413),.364*t,steam);
        pos.z+=mix(.156*cos(age*.26+phase),-.93*t,steam);
        float d=length(cameraPosition-pos);
        power=mix(color.z,.74*vent,steam)*smoothstep(.671,2.518,d)*(1.-smoothstep(51.,96.,d));
        dye=mix(vec3(.047,.169,.122),vec3(.354,.291,.183),steam);
        grain=uv*vec2(.91,.773)+vec2(phase,.471*phase)+vec2(-.036,-.054)*age;
        border=2.*uv-1.;
        vec4 eye=viewMatrix*vec4(pos,1.);
        eye.xy+=local*(1.+steam*(t-.29));
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D noiseMap;
      varying vec2 grain,border;
      varying float power;
      varying vec3 dye;
      void main(){
        float mask=max(0.,1.-dot(border,border));
        float m=texture2D(noiseMap,grain).r;
        float detail=texture2D(noiseMap,grain.yx*2.168).r;
        float fog=smoothstep(.273,.94,.78*m+.43*detail);
        gl_FragColor=vec4(dye,power*mask*mask*fog);
        #include <colorspace_fragment>
      }
    `
  })
  const d=new Draft(ctx.materials,'Blackwater • canal mist')
  function bank(x,y,z,w,h,a){
    d.panel(x,y-h*.5,z,w,h,[w,h,a],'lockSteam',[[0,0],[1,0],[1,1],[0,1]])
  }
  const r=random(3245)
  for(let i=0;i<12;i++)bank(222.278+i*1.497,.08+r()*.724,-100.12-r()*3.11,5.99+r()*2.941,1.9+r()*2.431,.49)
  for(let i=0;i<5;i++)bank(212.5+2.163*i,.226+.13*r(),-98.263+.679*(i%2),3.94,1.753,.266)
  for(let i=0;i<7;i++)bank(208.911+.71*Math.sin(i),.526+.513*r(),-102.144+1.588*i,5.42,3.897,.327)
  for(let i=0;i<5;i++)bank(224.053+2.932*i,.153,-96.67,5.341,2.235,.247)
  bank(218.789,2.685,-96.151,1.386,.827,1.01)
  bank(218.86,2.752,-96.111,.913,.826,1.01)
  bank(212.428,2.387,-104.904,1.396,1.531,1.01)
  bank(212.418,2.623,-105.218,1.633,1.71,1.01)
  bank(212.429,2.887,-105.741,2.916,1.948,.119)
  const mesh=d.finish(parent)
  ctx.updates.push((dt,t)=>{
    age.value=t
    const p=ctx.camera.position
    mesh.visible=(p.x-219)**2+(p.z+98)**2+p.y**2<105*105
  })
}
