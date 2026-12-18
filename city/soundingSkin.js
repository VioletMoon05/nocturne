import * as THREE from 'three'
import { waterLevel } from './river.js'

// Positive z follows the animal from tail to snout. All of the scutes,
// feelers and fins ride the same bending spine at their local station.
// The tangent supplies the pitch, so the tail follows the head's dive.
const swim=/* glsl */ `
  uniform vec4 run;
  uniform float dive;
  uniform float time;
  uniform vec2 skiff;
  const float sea=${waterLevel.toFixed(5)};
  const float speed=12.81;
  const vec3 up=vec3(0.,1.,0.);
  float arch(float t){return 11.889*exp(-.136*t*t);}
  vec3 keel(float q,float swing){
    return vec3(run.x+.0037*q*q+swing,sea-9.953-dive+arch(q/speed),run.y+run.w*q);
  }
  vec3 place(vec3 p,inout vec3 n){
    float q=run.z*speed+p.z, t=q/speed;
    float k=1.-smoothstep(-16.,5.,p.z);
    float a=time*2.767+p.z*.289;
    float w=.097+2.419*k*k;
    float yaw=.0074*q+w*.289*cos(a)-.183*k*sin(a);
    float climb=-.272*t*arch(t)/speed;
    vec3 axis=normalize(vec3(yaw,climb,run.w));
    vec3 side=normalize(cross(up,axis)),high=cross(axis,side);
    float bank=.133*sin(a*.56)+.276*cos(t*1.213);
    float c=cos(bank),s=sin(bank);
    mat3 frame=mat3(side*c+high*s,high*c-side*s,axis);
    n=frame*n;
    float fin=smoothstep(2.39,5.89,abs(p.x));
    p.y+=fin*(.882*cos(time*2.871-.28*p.z)-.383);
    return keel(q,w*sin(a)) + frame*vec3(p.xy,0.);
  }
  #ifdef SHOAL
    attribute vec4 shoal;
    vec3 swimSchool(vec3 p,inout vec3 n) {
      float a=shoal.w*6.283,t=time*2.583+a;
      float z=shoal.z+1.142*sin(t*.647);
      float q=run.z*speed+z;
      float x=run.x+q*q*.0037+shoal.x+1.384*sin(t*.442+.08*z);
      float y=sea-.908+shoal.y+.661*cos(t)+.424*cos(q*.283)-dive*.37;
      y-=6.54*smoothstep(3.17,5.46,abs(run.z));
      vec2 centre=vec2(x,run.y+q*run.w);
      vec2 delta=centre-skiff;
      float spread=1.-smoothstep(2.4,9.38,length(delta));
      centre+=normalize(delta+vec2(.002,.013))*spread*4.673;
      y-=spread*2.138;
      vec3 axis=normalize(vec3(.311*cos(t*.442+.08*z)+.0074*q,-.169*sin(t)-.119*sin(q*.283),run.w));
      vec3 side=normalize(cross(up,axis)),high=cross(axis,side);
      mat3 frame=mat3(side,high,axis);
      n=frame*n;
      p.x+=max(.0,-p.z)*.344*sin(t*3.879);
      return vec3(centre.x,y,centre.y)+frame*p*(.64+shoal.w*.629);
    }
  #endif
`

const vertexShader=swim+/* glsl */ `
  varying vec3 natural;
  varying vec3 outside;
  varying vec3 pigment;
  varying vec3 original;
  void main(){
    pigment=color;
    vec3 n=normal;
    #ifdef SHOAL
      vec3 q=swimSchool(position,n);
    #else
      vec3 q=place(position,n);
    #endif
    original=position;
    outside=n;
    natural=q;
    #ifdef SUBMERGED
      // Apparent depth is tan(refracted) / tan(incident), using the index
      // of water. A grazing ray is compressed toward the mirror plane.
      vec3 v=cameraPosition-q;
      float h=max(.048,cameraPosition.y-sea);
      float ci=h/sqrt(h*h+dot(v.xz,v.xz));
      float ratio=.749*ci*inversesqrt(.439+.561*ci*ci);
      q.y=sea+(q.y-sea)*(.105+.895*ratio);
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
  }
`

const fragmentShader=/* glsl */ `
  uniform float time;
  uniform float dive;
  uniform vec4 run;
  const float sea=${waterLevel.toFixed(5)};
  varying vec3 natural;
  varying vec3 outside;
  varying vec3 pigment;
  varying vec3 original;
  float salt(vec3 p) {
    vec3 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    vec4 n=dot(i,vec3(1.,57.,113.))+vec4(0.,57.,113.,170.);
    vec4 a=mix(fract(sin(n)*43758.537),fract(sin(n+1.)*43758.537),f.x);
    vec2 b=mix(a.xz,a.yw,f.y);
    return mix(b.x,b.y,f.z);
  }
  void main(){
    float depth=sea-natural.y;
    #ifdef SUBMERGED
      if(depth<-.109||depth>7.18)discard;
    #endif
    vec3 v=cameraPosition-natural;
    float range=max(.01,length(v));
    v/=range;
    vec3 n=normalize(outside);
    if(dot(v,n)<0.)n=-n;
    float rim=max(.0,1.-abs(dot(v,n)));
    float flare=max(max(pigment.r,pigment.g),pigment.b);
    float hot=smoothstep(1.0,1.08,flare);
    float shallow=smoothstep(1.02,4.16,5.66-abs(run.z));
    float pulse=.767+.233*sin(time*3.55+.863*original.z);
    vec3 key=normalize(vec3(-.34,.687,.634));
    float light=.179+.609*max(0.,dot(n,key))+.279*max(.0,n.y);
    vec3 ink=pigment*vec3(1.19,1.07,1.)*light;
    #ifndef SHOAL
      // Bronze wears bright at every edge. Salt and streaks of verdigris
      // darken the panels where rivulets leave the river on the flank.
      vec3 uv=original*vec3(2.17,2.84,1.733);
      float stain=salt(uv*.71);
      float pits=salt(uv*4.271+vec3(.13,.41,1.473));
      float pits2=salt(uv*vec3(7.49,2.117,11.211));
      float rust=smoothstep(.318,.783,.607*stain+.434*pits);
      float copper=smoothstep(.0,.093,pigment.r-pigment.g*.947);
      vec3 ore=mix(pigment,pigment*vec3(.142,.314,.44)+vec3(.007,.094,.073),rust*copper*.884);
      ore*=.46+.326*pits+.363*pits2;
      float rake=.094*(pits-.54)+.053*(pits2-.453);
      n=normalize(n+vec3(rake,rake*(1.12-stain),-.481*rake));
      vec3 sky=normalize(vec3(.251,.396,-1.));
      vec3 dock=normalize((run.w<.0?vec3(228.,8.3,-119.):vec3(214.,5.98,21.))-natural);
      float amber=max(.0,dot(n,dock));
      float indigo=max(.0,dot(n,sky));
      vec3 tone=vec3(.128,.161,.201)+vec3(.937,.534,.267)*amber+vec3(.307,.452,.71)*indigo;
      ink=ore*tone;
      vec3 facing=reflect(-v,n);
      float roll=smoothstep(.193,.865,abs(facing.x));
      float lamps=exp(-abs(facing.y-.143)*19.)*(.26+.84*roll);
      float panes=smoothstep(.02,.69,cos(3.12*original.z+facing.z*28.73));
      float sharp=mix(93.,26.,rust);
      float glint=pow(max(.0,dot(facing,dock)),sharp);
      float flash=pow(max(.0,dot(facing,sky)),sharp*1.67);
      vec3 alloy=mix(vec3(.36,.483,.533),vec3(1.12,.617,.26),copper);
      ink+=alloy*(glint*.743+lamps*(.107+.368*panes))*(1.16-.632*rust);
      ink+=vec3(.217,.426,.603)*(flash*.962+.082*indigo);
      ink+=vec3(.213,.427,.492)*pow(rim,3.275)*(.31+.638*stain);
      float tide=1.-smoothstep(.087,3.414,-depth);
      float halo=exp(-abs(original.y-.24)*1.33)*smoothstep(.11,.858,abs(n.x));
      float glow=smoothstep(.46,1.10,abs(sin(2.61*original.z+2.21*time+.421*stain)));
      ink+=vec3(.027,.242,.197)*(.318*halo+.394*tide)*(.56+.51*glow);
      ink+=vec3(.189,.088,.028)*max(.0,n.y)*(.29+.801*copper)*(.806+.36*stain);
      float splash=1.-smoothstep(.034,.433,abs(depth-.116*(pits-.4)));
      ink+=vec3(.24,.73,.62)*splash*.483;
    #else
      ink+=vec3(.023,.121,.118)+vec3(.438,.628,.491)*rim;
    #endif
    ink=mix(ink,pigment*pulse*(.841+.385*rim),hot);
    float glimmer=shallow*(1.-smoothstep(4.23,8.96,dive));
    #ifdef SUBMERGED
      float veil=glimmer*(1.-smoothstep(1.34,7.11,depth));
      ink=ink*vec3(.318,.873,.881)+vec3(.003,.077,.071);
      ink*=exp(-.284*max(.0,depth));
      gl_FragColor=vec4(ink*veil,veil);
    #else
      float fog=smoothstep(28.,168.,range);
      ink=mix(ink,vec3(.096,.085,.157),fog*.792);
      gl_FragColor=vec4(ink,1.);
    #endif
  }
`

export function finish(uniforms,shoal,under) {
  const defines={}
  if(shoal)defines.SHOAL=1
  if(under)defines.SUBMERGED=1
  return new THREE.ShaderMaterial({uniforms,defines,vertexShader,fragmentShader,
    side:THREE.DoubleSide,vertexColors:true,toneMapped:false})
}
export { swim }
