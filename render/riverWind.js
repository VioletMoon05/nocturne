import * as THREE from 'three'

// A tile packs two independent slope fields. Integer wavevectors close
// exactly at its edges. Each pair is the analytic derivative of a height
// field, so highlights bend together along crests instead of blinking on
// unrelated facets of the same wave.
function windBytes(){
  let seed=739
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const cosine=Float32Array.from({length:256},(_,i)=>Math.cos(i*Math.PI/128))
  const sums=new Float32Array(256*256*4)
  for(let side=0;side<4;side+=2){
    const direction=side?-.42:1.209
    for(let j=0;j<18;j++){
      const angle=direction+(next()+next()-1)*.926
      const freq=12+10*next()
      const x=Math.round(freq*Math.cos(angle)),z=Math.round(freq*Math.sin(angle))
      const power=(.034+.026*next())/Math.hypot(x,z)
      const dx=power*x,dz=power*z,phase=next()*256|0
      for(let i=0;i<65536;i++){
        const slope=cosine[(phase+x*(i&255)+z*(i>>8))&255]
        sums[4*i+side]+=dx*slope
        sums[4*i+side+1]+=dz*slope
      }
    }
  }
  const bytes=new Uint8Array(sums.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=Math.min(255,Math.max(0,128+255*sums[i]))
  return bytes
}

export function windTile(){
  const bytes=globalThis.__NOCTURNE_DESKTOP__?.windTile??windBytes()
  const map=new THREE.DataTexture(bytes,256,256)
  map.name='Rivergate • crossing wavelets'
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

export const capillaries=/* glsl */ `
  uniform sampler2D wind;
  // Advect packets at the phase speeds of their central wavelengths
  // (0.8, 0.26 and 0.09 metres). The second direction returns from the
  // opposite bank. Mip filtering damps each as it falls below a pixel.
  vec2 catspaw(vec2 q,float t){
    vec2 r=vec2(.354,.935),l=vec2(.913,-.408);
    vec2 a=texture2D(wind,(q-r*1.119*t)/13.61).rg;
    vec2 b=texture2D(wind,(q-l*1.047*t)/11.94).ba;
    vec2 c=texture2D(wind,(q+r*.635*t)/4.4).rg;
    vec2 d=texture2D(wind,(q+l*.381*t)/1.56).ba;
    return .294*(a-.5)+.213*(b-.5)+.271*(c-.5)+.184*(d-.5);
  }
`
