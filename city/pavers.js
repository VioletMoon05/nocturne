import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { TAU, sin, cos, rectangle } from './draft.js'

// The survey is in metres and shared with the potter and upholsterer. One
// channel holds the penumbra cast onto the pavement by the colonnade.
export const stands=[[37.42,-10.39],[40.44,8.76],[56.17,8.76],[58.59,-9.04],[58.59,3.42],[38.063,4.675]]
export const seats=[43.243,52.872]
const length=26.062
function survey() {
  const n=512, pix=new Uint8Array(n*n)
  pix.fill(255)
  const cast=(x,z,w,h,depth,turn=0)=>{
    const c=cos(turn),s=sin(turn)
    const b=Math.max(w,h),step=length/n
    const ox=48-length*.5+step*.5,oz=-length*.5+step*.5
    const x0=Math.max(0,Math.floor((x-b-ox)/step)),x1=Math.min(n-1,Math.ceil((x+b-ox)/step))
    const z0=Math.max(0,Math.floor((z-b-oz)/step)),z1=Math.min(n-1,Math.ceil((z+b-oz)/step))
    for(let j=z0;j<=z1;j++){
      const v=oz+j*step-z
      for(let i=x0;i<=x1;i++){
        const u=ox+i*step-x
        const a=(c*u+s*v)/w,b=(c*v-s*u)/h
        const r=1-a*a-b*b
        if(r>0)pix[j*n+i]=Math.round(pix[j*n+i]*(1-depth*r*r))
      }
    }
  }
  for(const [x,z] of stands){
    cast(x,z,.674,.683,.811)
    cast(x+.217,z-.193,.988,.796,.487,-.725)
    cast(x+.492,z-.817,1.336,.924,.417,-.637)
    // Broken palm shadows, cast away from the overhead bulbs.
    for(let i=0;i<14;i++){
      const a=TAU*i/14+.122*cos(i)
      cast(x+.671+.489*cos(a),z-1.082+.446*sin(a),.717,.142,.186,a)
    }
  }
  for(const x of seats){
    cast(x,9.058,2.22,1.163,.543)
    cast(x,8.948,1.994,.699,.679)
    cast(x+.116,8.623,2.079,.523,.337)
    for(const s of [-1,1])for(const t of [-1,1])
      cast(x+1.294*s,9.078+.293*t,.203,.177,.837)
  }
  cast(49,1.5,6.27,6.27,.626)
  for(let j=0;j<7;j++){
    const x=37.631+3.447*j
    cast(x,10.681,.694,.673,.822)
    cast(x,10.84,.422,1.471,.391)
    for(const s of [-1,1])cast(x+s*.417,10.681,1.44,.311,.187)
  }
  for(const s of [-1,1])cast(35.588,-6+s*2.277,.793,.572,.881)
  for(let j=0;j<3;j++){
    const a=TAU*j/3
    cast(47+.493*cos(a),-10.5+.493*sin(a),.121,.114,.916)
    cast(47+.293*cos(a),-10.5+.293*sin(a),.572,.084,.433,a)
  }
  cast(47,-10.5,.829,.813,.481)
  const tex=new THREE.DataTexture(pix,n,n,THREE.RedFormat)
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping
  tex.generateMipmaps=true
  tex.magFilter=THREE.LinearFilter
  tex.minFilter=THREE.LinearMipMapLinearFilter
  tex.anisotropy=2
  tex.needsUpdate=true
  return tex
}

const plate=/* glsl */`
  ${HAZE_GLSL}
  varying vec3 p;
  uniform sampler2D marbleColor;
  uniform sampler2D marbleNormal;
  uniform sampler2D marbleARM;
  uniform float marbleReady;
  uniform sampler2D contact;

  // Interior crops of Marble 01 (Rob Tuytel, Poly Haven, CC0). Its bonded
  // joints are at different pitches and would cut through the metal inlays.
  // Coordinates are pixels from the upper left of the original 2K scan.
  vec4 cutSlab(float n) {
    if(n<1.) return vec4(55,10,630,401);
    if(n<2.) return vec4(714,10,597,401);
    if(n<3.) return vec4(1341,10,685,401);
    if(n<4.) return vec4(140,438,795,456);
    if(n<5.) return vec4(967,438,435,456);
    if(n<6.) return vec4(1436,438,586,456);
    if(n<7.) return vec4(20,924,591,456);
    if(n<8.) return vec4(645,924,548,456);
    if(n<9.) return vec4(1226,924,631,456);
    if(n<10.) return vec4(153,1413,474,609);
    if(n<11.) return vec4(660,1413,486,609);
    return vec4(1178,1413,478,609);
  }

  float thread(float signedDistance,float width) {
    float a=max(.0003,.57*fwidth(signedDistance));
    return (1.-smoothstep(max(0.,width-a),width+a,abs(signedDistance)))*min(1.,width/a);
  }
  float square(float x){return x*x;}
  // Project a real row of lamps through the viewpoint onto the pavement.
  // Recover adjacent highlights from a single lattice, broadening the
  // reflection with vertical angle and keeping its root at the foot of the light.
  float row(vec2 target,vec2 centre,float spacing,float count,float height,float footprint,vec2 ray) {
    float index=clamp(floor((target.x-centre.x)/spacing+.5),0.,count);
    vec2 d=target-centre-vec2(spacing*index,0.);
    float along=dot(d,ray);
    float across=dot(d,vec2(-ray.y,ray.x));
    float u=along/(footprint*4.61+height*.186);
    float v=across/(footprint+height*.078);
    return 1./square(1.+u*u+v*v);
  }
  float blossom(vec2 d,float radius) {
    return 1./square(1.+dot(d,d)/(radius*radius));
  }
  float fan(vec2 p){
    float angle=atan(p.y,p.x+.00001);
    float a=abs(fract(angle*1.9098593+.5)-.5)*.52359878;
    float r=length(p),u=cos(a)*r,v=sin(a)*r;
    // Long, doubled-gold points, interrupted by the outer annulus.
    float tip=v-.31*(5.941-u);
    float point=(thread(tip,.015)+thread(tip-.052,.007))*(1.-smoothstep(5.926,5.949,u));
    float stem=thread(v,.008)*(1.-smoothstep(5.337,5.481,u));
    float turn=thread(abs(r-4.897)-.044,.008);
    float seal=thread(r-5.672,.007)*smoothstep(.216,.39,v);
    return max(max(point*.831,stem),max(turn,seal))*smoothstep(4.748,4.773,r);
  }
  void main(){
    vec3 sight=cameraPosition-p;
    float eye=max(.296,sight.y);
    vec3 V=normalize(sight);
    vec2 ray=normalize(V.xz+vec2(.00001));
    vec2 roof=p.xz-vec2(48.,0.);
    bool north=p.z< -11.7 && p.x>52.;
    // Use the same coordinate frame on the east and north promenades.
    vec2 bridge=north?p.zx-vec2(-24.442,55.4):p.xz-vec2(24.,-6.);
    bool crosswalk=p.y>96.008;
    vec2 q=crosswalk?bridge:roof;
    vec2 tileSize=crosswalk?(north?vec2(.7195,.704):vec2(.947,.948)):vec2(1.47,1.47);
    vec2 polygon=(q+tileSize*.5)/tileSize;
    vec2 unit=abs(fract(polygon)-.5)*tileSize;
    vec2 edge=tileSize*.5-unit;
    float joint=min(edge.x,edge.y);
    float seam=thread(joint,.0045);
    float bright=thread(joint-.0095,.003);
    vec2 cell=floor(polygon);
    float tint=fract(sin(dot(cell,vec2(19.312,7.741)))*1291.3);
    float falloff=1.-smoothstep(.075,.741,max(0.,V.y));
    vec4 crop=cutSlab(floor(fract(tint*13.121)*12.));
    float turn=floor(fract(tint*4.127)*4.);
    vec2 axis=turn<1.?vec2(1,0):turn<2.?vec2(0,1):turn<3.?vec2(-1,0):vec2(0,-1);
    mat2 rotation=mat2(axis,vec2(-axis.y,axis.x));
    vec2 grainUV=(crop.xy+crop.zw*(.5+rotation*(fract(polygon)-.5)))/2048.;
    // Gradients before cell wrapping keep mip levels stable across seams.
    vec2 gx=crop.zw*(rotation*dFdx(polygon))/2048.;
    vec2 gy=crop.zw*(rotation*dFdy(polygon))/2048.;
    vec3 raw=mix(vec3(.698,.616,.478),textureGrad(marbleColor,grainUV,gx,gy).rgb,marbleReady);
    vec2 arm=mix(vec2(.96,.502),textureGrad(marbleARM,grainUV,gx,gy).rg,marbleReady);
    vec2 relief=(textureGrad(marbleNormal,grainUV,gx,gy).rg-vec2(.49))*
        vec2(2.,-2.)*marbleReady;
    vec2 normal=clamp(relief*rotation,vec2(-.19),vec2(.19));
    vec2 jointAxis=edge.x<edge.y?vec2(1,0):vec2(0,1);
    normal+=jointAxis*sign(fract(polygon)-.5)*.075*thread(joint-.008,.005);
    vec2 sightLine=crosswalk&&north?ray.yx:ray;
    float occlusion=clamp(1.+(arm.r-.96)*3.7,.44,1.08);
    float rough=clamp(.33+3.72*(arm.g-.502)+.084*(tint-.5)+.26*seam,.19,.92);
    float luster=1.-smoothstep(.215,.721,rough);
    // Dye the pale cut stone with the blue light of the terrace. Retain
    // the warm mineral inclusions rather than painting a synthetic vein.
    vec3 stone=raw/vec3(.698,.616,.478);
    vec3 tone=vec3(.016,.023,.049)*clamp(stone*stone*stone,vec3(.19),vec3(2.14));
    float keyLight=dot(normal,vec2(.41,-.91));
    tone*=occlusion*(.826+.27*tint+.114*falloff)*clamp(1.+keyLight*2.67,.537,1.412);
    float line=0., weight=1., pools=0., mirror=0.;
    float density=clamp((.32+1.01*luster)*occlusion*(1.+keyLight*2.49),.27,1.63);
    vec2 warp=(normal+sightLine*dot(normal,sightLine)*(1.+falloff*2.8))*
              mix(2.86,1.64,luster)*clamp(2.17/eye,.28,1.63);
    vec2 slope=V.xz/max(.061,V.y);
    if(crosswalk){
      float z=abs(bridge.y);
      weight=.497+.503*(1.-smoothstep(1.346,1.913,z));
      float rim=thread(z-1.52,.012)+thread(z-1.476,.003);
      float stepLength=north?2.1585:1.894;
      float u=abs(fract((bridge.x-(north?0.:.929))/stepLength+.5)-.5)*stepLength;
      float edge=thread(u+z-.293,.017)+thread(u+z-.341,.006);
      float pick=thread(1.124*u+abs(1.312-z)-.119,.011);
      line=max(edge,max(rim,pick));
      float pitch=north?4.317:5.422;
      float rail=north?1.789:1.992;
      float height=north?1.327:1.403;
      vec2 along=north?ray.yx:ray;
      vec2 target=bridge-height*(north?slope.yx:slope)+warp;
      float spread=.07+.311*rough;
      mirror=row(target,vec2(-2.*pitch,rail),pitch,4.,height,spread,along)
             +row(target,vec2(-2.*pitch,-rail),pitch,4.,height,spread,along);
      float u0=bridge.x-pitch*floor(bridge.x/pitch+.5);
      vec2 lampBase=vec2(u0,rail-z);
      pools=blossom(lampBase,1.146);
      // Onyx and brass at the sill, with one small brass star where the
      // transverse joints meet the border. Leave the sightline open.
      float band=abs(z-(rail-.501));
      float medallion=u+band;
      float brass=thread(medallion-.135,.012)+thread(medallion-.192,.005);
      float border=thread(band-.073,.009)+thread(band-.099,.004);
      float enamel=1.-smoothstep(.055,.077,medallion);
      float verdigris=1.-smoothstep(.089,.111,band);
      tone=mix(tone,tone*vec3(.29,.64,.52),max(verdigris,1.-smoothstep(.126,.143,medallion)));
      tone=mix(tone,vec3(.088,.008,.016)*density,enamel);
      line=max(line,max(brass,border*smoothstep(.132,.166,medallion)));
      // The post and the bottom shoe interrupt the lamp pool. Darken the
      // fine mortar at the tile corners where rain collects.
      weight*=1.-.83*blossom(lampBase,.245);
      weight*=1.-.29*smoothstep(rail-.228,rail-.079,z);
      float mitre=thread(min(unit.x,unit.y)+joint-.077,.007);
      tone*=1.-.21*mitre;
      tone+=vec3(.009,.006,.004)*pools*stone.r;
    }else{
      float v=max(abs(roof.x),abs(roof.y));
      weight=(.209+.791*(1.-smoothstep(11.338,12.573,v)))*texture2D(contact,roof/26.062+.5).r;
      line=max(thread(v-11.642,.009),thread(abs(v-11.72)-.013,.004));
      vec2 d=p.xz-vec2(49.,1.5);
      float r=length(d);
      line=max(line,fan(d));
      // Broken slashes at the corners of the large slate tiles.
      float clasp=max(.0,1.-smoothstep(10.301,11.93,v));
      float corner=edge.x+edge.y;
      float stud=1.-smoothstep(.04,.064,corner);
      float mosaic=1.-smoothstep(.121,.134,corner);
      tone=mix(tone,vec3(.006,.028,.037)*density,clasp*mosaic);
      line=max(line,clasp*max(stud,max(thread(corner-.112,.011),.58*thread(corner-.151,.006))));
      // An inlaid compass around the armillary, bounded by two fine rings.
      float spoke=abs(fract(atan(d.y,d.x+.00001)*3.8197186+.5)-.5);
      float sail=abs(r-6.18)+spoke*1.48;
      float belt=1.-smoothstep(.34,.36,abs(r-6.18));
      tone=mix(tone,tone*vec3(.38,.67,.77),belt);
      tone+=vec3(.059,.019,.005)*density*(1.-smoothstep(.255,.27,sail));
      line=max(line,max(thread(abs(r-6.18)-.36,.016),thread(sail-.291,.013)));
      float bay=roof.x-3.447*floor(roof.x/3.447+.5);
      float pole=blossom(vec2(abs(bay)-1.723,roof.y-10.681),1.613);
      float lamp=blossom(vec2(r-3.39,0.),1.07);
      pools=.792*pole+.891*lamp;
      vec2 target=p.xz-3.728*slope+warp;
      mirror=row(target,vec2(39.354,10.681),3.447,5.,3.728,.17+.54*rough,ray);
      vec2 arc=d-.625*slope+warp;
      float a=atan(arc.y,arc.x+.001);
      float h=length(arc)-3.502;
      vec2 e=vec2(h,3.502*sin((fract(a*1.909859+.5)-.5)*.52359878));
      mirror+=.844*blossom(e,.107+.519*rough);
      mirror+=.99*blossom(d-3.763*slope+warp*1.83,.684+1.905*rough);
      tone+=vec3(.003,.005,.006)*smoothstep(9.624,12.117,v);
    }
    tone+=vec3(.036,.015,.006)*pools*stone*occlusion;
    tone+=vec3(.344,.129,.037)*mirror*density*(.514+.77*falloff);
    tone+=vec3(.008,.011,.018)*falloff*luster*clamp(1.+dot(sightLine,normal)*5.,.1,1.84);
    tone*=1.+.271*bright-.684*seam;
    vec3 brass=vec3(.116,.047,.042)*(.781+density*.162+.246*falloff)+vec3(.29,.18,.111)*mirror;
    tone=mix(tone,brass*(.71+.32*density),min(1.,line));
    gl_FragColor=vec4(haze(tone*weight,p,0.),1.);
    #include <colorspace_fragment>
  }
`

export function pavement(ctx,d) {
  const maps={marbleReady:{value:0},marbleColor:{value:null},
    marbleNormal:{value:null},marbleARM:{value:null}}
  if(typeof document!=='undefined' && document.createElementNS){
    const loader=new THREE.TextureLoader()
    let count=0
    function scan(slot,url){
      const texture=loader.load(url,()=>{ if(++count===3)maps.marbleReady.value=1 })
      // Preserve measured RGB bytes for the local grade and pixel crop.
      texture.flipY=false
      texture.anisotropy=4
      texture.name='Meridian · '+slot
      maps[slot].value=texture
    }
    scan('marbleColor',new URL('./pavement-diff.jpg',import.meta.url).href)
    scan('marbleNormal',new URL('./pavement-nor.jpg',import.meta.url).href)
    scan('marbleARM',new URL('./pavement-arm.jpg',import.meta.url).href)
  }
  ctx.materials.pavement=new THREE.ShaderMaterial({
    uniforms:{...maps,contact:{value:survey()}},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:plate,toneMapped:false
  })
  d.face(rectangle(length,length,.613).reverse().map(([x,z])=>[48+x,.0012,z]),0xffffff,'pavement')
  d.face(rectangle(22.689,3.8).reverse().map(([x,z])=>[24+x,.015,z-6]),0xffffff,'pavement')
}
