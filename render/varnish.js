import * as THREE from 'three'

// A small periodic water film. RG holds the signed slope of each cap, B
// its footprint and A the path left behind a bead on a vertical window.
// Filtering the signed slopes down to zero keeps distant lights steady.
export function makeBeads() {
  const size=512, pixels=new Uint8Array(size*size*4)
  for(let j=0;j<pixels.length;j+=4) pixels[j]=pixels[j+1]=128
  let state=84131
  function rand(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  const offset=(x,y)=>((x&511)+((y&511)<<9))*4
  for(let i=0;i<4510;i++){
    const x=rand()*size,y=rand()*size
    const radius=i<51?2.46+rand()*1.14:i<650?1.25+rand()*1.49:.37+rand()*.96
    const height=radius*(.87+rand()*.32)
    for(let v=Math.floor(y-height);v<=y+height+1;v++){
      for(let u=Math.floor(x-radius);u<=x+radius+1;u++){
        const a=(u-x)/radius,b=(v-y)/height
        const f=Math.sqrt(a*a+b*b)
        const cover=Math.min(1,(1-f)*radius+.53)
        const k=offset(u,v)
        if(cover*255<=pixels[k+2])continue
        const gain=cover*108/Math.max(.79,f)
        pixels[k]=Math.round(128+a*gain)
        pixels[k+1]=Math.round(128+b*gain)
        pixels[k+2]=Math.round(cover*255)
      }
    }
    if(i>=51)continue
    // Occasional coalesced drop. Thin, wandering track that breaks up
    // above the bead. The horizontal paint projection ignores this channel.
    const len=17+rand()**2*134,sway=rand()*5,slope=(rand()-.5)*.159
    const width=radius*(.26+rand()*.44)
    for(let j=1;j<len;j++){
      const taper=1-j/len,amp=taper*(.64+.32*Math.sin(j*.246+sway))
      const mid=x+j*slope+Math.sin(j*.105)*sway*.27+Math.sin(j*.264)*.27
      const v=Math.round(y)+j
      for(let u=Math.floor(mid-width);u<=mid+width+1;u++){
        const k=offset(u,v)+3
        const line=Math.min(1,width*(.46+.49*taper)+.48-Math.abs(u-mid))
        pixels[k]=Math.max(pixels[k],Math.round(amp*line*255))
      }
    }
  }
  const map=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat)
  map.name='Water on coachwork'
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return {value:map}
}

export const VARNISH=/* glsl */ `
  #ifdef INK_WET
    uniform sampler2D nBeads;
    varying vec4 nPanel;
    varying vec3 nPanelAxis;

    void waterFinish(vec3 p,vec3 n,vec3 v,float cosine,inout vec3 ray,inout vec3 pigment){
      vec3 coords=nPanel.xyz;
      vec3 dx=dFdx(coords),dy=dFdy(coords);
      vec3 a=dFdx(p),b=dFdy(p);
      float weight=nPanel.w*(1.-smoothstep(3.2,11.,length(cameraPosition-p)));
      if(weight<=0.)return;
      vec3 axis=abs(nPanelAxis);
      axis*=axis;
      axis*=axis;
      axis/=max(.001,axis.x+axis.y+axis.z);
      // Project in coach space so reflections can travel across the
      // surface without carrying the droplets along with them.
      // Ignore projections edge-on to this panel. On a flat window or
      // the roof almost all the weight belongs to a single plane.
      const vec4 smoothFilm=vec4(.50196,.50196,0.,0.);
      vec4 side=smoothFilm,top=smoothFilm,front=smoothFilm;
      if(axis.x>.003)side=textureGrad(nBeads,coords.zy*1.71+.136,dx.zy*1.71,dy.zy*1.71);
      if(axis.y>.003)top=textureGrad(nBeads,coords.xz*1.58+.294,dx.xz*1.58,dy.xz*1.58);
      if(axis.z>.003)front=textureGrad(nBeads,coords.xy*1.443+.458,dx.xy*1.443,dy.xy*1.443);
      vec3 slope=vec3(0.);
      slope.zy+=axis.x*(side.rg*2.-1.00392);
      slope.xz+=axis.y*(top.rg*2.-1.00392);
      slope.xy+=axis.z*(front.rg*2.-1.00392);
      float cover=dot(axis,vec3(side.b,top.b,front.b));
      float run=side.a*axis.x+front.a*axis.z;
      vec3 r=cross(b,n),s=cross(n,a);
      vec3 bump=(r*dot(dx,slope)+s*dot(dy,slope))/max(1.e-11,dot(a,r));
      float glaze=1.-smoothstep(.56,.647,nPaint.x);
      float strength=weight*(.81+.19*glaze)*smoothstep(.015,.157,cosine);
      vec3 cap=normalize(n+bump*.77);
      vec3 glint=reflect(-v,cap);
      float rim=smoothstep(.035,.535,length(bump));
      float blue=smoothstep(.23,.91,glint.y);
      float gold=1.-smoothstep(.033,.24,abs(glint.y-.038));
      float pin=smoothstep(.933,.997,dot(glint,vec3(-.436,.751,.496)));
      vec3 spark=vec3(.079,.134,.218)*blue+vec3(.218,.098,.045)*gold;
      spark+=vec3(.308,.421,.58)*pin;
      pigment*=1.-strength*((.43-.095*glaze)*cover+(.264-.072*glaze)*rim+.161*run);
      pigment+=strength*((rim+.11*cover)*spark+run*(.84+glaze*2.86)*vec3(.042,.071,.111));
      // A small bead cannot redirect the entire reflected lamp. Limit
      // its angular footprint, leaving its broader tint and rim intact.
      float arc=weight*(.0196-.0091*glaze)/(.113+length(bump));
      ray=normalize(mix(ray,glint,arc));
    }
  #endif
`
