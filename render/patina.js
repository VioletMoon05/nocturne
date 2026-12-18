import * as THREE from 'three'
import { SKY_IRRADIANCE } from './skylight.js'

// One tile contains the slope and roughness of brushed fittings, the
// variation of cast stone, and a few scratches and uneven spots. The
// coordinate frame is fixed to the original mesh, even on moving doors.
export function workshop() {
  const width=256,mask=width-1
  let seed=0x5a77065b
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216
  const cells=Float32Array.from({length:width*width},roll)
  const fade=x=>x*x*(3-2*x)
  const mix=(a,b,t)=>a+(b-a)*t
  const tex=(x,y)=>cells[(x&mask)+width*(y&mask)]
  function grain(x,y,n,k=n) {
    x*=n
    y*=k
    const a=Math.floor(x),b=Math.floor(y),dx=fade(x-a),dy=fade(y-b)
    const u=a&(n-1),v=b&(k-1),s=(a+1)&(n-1),t=(b+1)&(k-1)
    return mix(mix(tex(u,v),tex(s,v),dx),mix(tex(u,t),tex(s,t),dx),dy)
  }
  const size=width*width,out=new Uint8Array(size*4)
  const surface=new Float32Array(size)
  const byte=x=>Math.min(255,Math.max(0,Math.round(x*255)))
  const at=(a,b)=>(a&mask)+width*(b&mask)
  for(let j=0;j<width;j++)for(let i=0;i<width;i++) {
    const x=i/width,y=j/width,q=at(i,j)
    const roll=grain(x,y,4),pore=grain(x+.136*roll,y-.114*roll,16)
    const patina=.28*roll+.211*pore+.237*grain(x,y,32)+.178*grain(x,y,64)+.094*grain(x,y,128)
    const cut=grain(x,y,4,128)*.42+grain(x,y,16,256)*.47+.11*tex(i,j)
    const burin=Math.abs(grain(x,y,64)-.47)
    const pit=Math.max(0.,.336-patina)*3.71
    const nick=Math.max(0.,1.-burin*34.)*Math.max(.0,.59-.78*cut)
    const lap=grain(x,y,8,64)*.21+tex(i,j)*.36+.43*cut
    surface[q]=.52*patina+.174*lap+.306*cut-pit*.35-.39*nick
    out[q*4+2]=byte(.5+1.76*(patina-.5)-pit*.41-nick*.319)
    out[q*4+3]=byte(.5+1.71*(lap-.5)+nick*.647)
  }
  for(let j=0;j<width;j++)for(let i=0;i<width;i++) {
    const q=4*at(i,j)
    out[q]=byte(.5+1.73*(surface[at(i+1,j)]-surface[at(i-1,j)]))
    out[q+1]=byte(.5+1.46*(surface[at(i,j+1)]-surface[at(i,j-1)]))
  }
  const texture=new THREE.DataTexture(out,width,width)
  texture.name='Engraver’s ground'
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping
  texture.generateMipmaps=true
  texture.magFilter=THREE.LinearFilter
  texture.minFilter=THREE.LinearMipmapLinearFilter
  texture.needsUpdate=true
  return {value:texture}
}

export const WORKSHOP=/* glsl */ `
  #ifdef INK_FINISH
    varying vec2 nFibre;
    uniform sampler2D nScuff;
    ${SKY_IRRADIANCE}
    // Decode a shallow relief on the real surface. Use the two in-plane
    // gradients so the grain turns with a railing or a tiny cabinet pull.
    vec3 toolMarks(inout vec3 n,vec3 p,float metal,float velvet) {
      float range=length(p-cameraPosition);
      vec2 uv=nFibre*.52;
      vec3 a=dFdx(p),b=dFdy(p);
      vec2 u=dFdx(uv),v=dFdy(uv);
      vec3 r=cross(b,n),s=cross(n,a);
      vec3 x=r*u.x+s*v.x;
      vec3 y=r*u.y+s*v.y;
      vec4 coarse=texture2D(nScuff,uv);
      vec4 fine=texture2D(nScuff,uv*4.23);
      vec4 grain=coarse*.64+fine*.36;
      vec2 ridge=(grain.rg-.5);
      float area=max(1.e-23,max(dot(x,x),dot(y,y)));
      vec3 bump=(x*ridge.x+y*ridge.y)*inversesqrt(area);
      float near=1.-smoothstep(13.,41.,range);
      n=normalize(n+bump*near*mix(.253,.152,metal)*(1.-.65*velvet));
      float stain=clamp(.48+1.33*(coarse.b-.5)+.39*(fine.b-.5),.0,1.);
      float scratch=clamp(.51+1.82*(grain.a-.5),.0,1.);
      float sheen=mix(.718,.322,metal)+.226*velvet;
      float rough=clamp(sheen+.231*(.51-stain)+.202*(scratch-.5),.189,.913);
      float dye=1.+near*(.53*(stain-.5)+(.13+.12*metal)*(scratch-.5));
      return vec3(rough,dye,stain);
    }
    // Finite area emitters. This is the normalized peak of a GGX lobe
    // evaluated using the light and view vectors, without a half-vector
    // singularity when an eye is at the opposite side of a downlight.
    float polish(vec3 v,vec3 l,float nl,float nv,float roughness) {
      float a2=roughness*roughness;
      a2=.0032+a2*a2;
      float nh=max(.0,nv+nl);
      float h2=clamp(nh*nh/max(.001,2.+2.*dot(v,l)),.0,1.);
      float den=a2/max(.001,1.+(a2-1.)*h2);
      return den*den*smoothstep(-.083,.307,nl)*min(2.47,.061/(.014+a2));
    }
  #endif
`
