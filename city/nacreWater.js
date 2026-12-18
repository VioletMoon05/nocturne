import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { random } from './draft.js'
import { fall } from './nacreCascade.js'

const vertex=/* glsl */`
  varying vec3 P;
  varying vec3 base;
  varying vec3 N;
  varying vec2 tile;
  void main() {
    P=(modelMatrix*vec4(position,1.)).xyz;
    N=mat3(modelMatrix)*normal;
    base=color;
    tile=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`

// Water and glazed tile share a set of travelling waves. Their highlights
// advance together, even in the wet-street reflections at the entrance.
const fragment=/* glsl */`
  ${HAZE_GLSL}
  varying vec3 P;
  varying vec3 base;
  varying vec3 N;
  varying vec2 tile;
  uniform float beat;
  uniform float finish;
  uniform vec3 swimmers[2];
  uniform sampler2D grain;
  uniform sampler2D stone;

  float wave(vec2 p, float t){
    float a=sin(p.x*4.18+.72*sin(p.y*4.31+t)-t);
    float b=cos(p.y*3.27+.86*cos(p.x*2.964-t*.66)+t*.846);
    float c=sin((p.x-p.y)*3.64+.414*cos(p.y*5.123+t)+t*.717);
    return pow(max(0.,1.-.71*abs(a+b+.47*c)),5.);
  }
  vec3 pool(vec3 local, vec3 eye, float t) {
    vec2 p=local.xz;
    float depth=max(0.,7.62-max(abs(p.x),abs(p.y)));
    vec2 nearest=vec2(6.77,clamp(floor(p.y*.2+.5),-1.,1.)*5.);
    vec2 jet=p-nearest;
    float r=length(jet);
    float impact=exp(-r*1.59);
    vec2 small=texture2D(grain,p*.061+vec2(t*.021,-t*.003)).xy-.5;
    vec2 slope=sin(p.xy*vec2(5.181,8.61)+p.yx*vec2(-7.53,3.54)+t*vec2(1.18,-1.327))*.022;
    slope+=cos(p.yx*vec2(13.38,14.27)+t*vec2(1.98,-2.21))*.014+small*.041;
    slope+=jet/(r+.008)*(.018+.108*impact)*cos(29.*r-7.13*t);
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 image=reflect(-eye,n);
    float f=pow(1.-clamp(dot(eye,n),0.,1.),4.64);
    vec3 under=refract(-eye,n,.751);
    float through=1.178/max(.517,-under.y);
    vec2 floorP=clamp(p+through*under.xz,-7.642,7.642);
    float caustics=wave(floorP,t)+.44*wave(floorP*1.47,-1.197*t);
    vec2 seam=abs(fract(floorP*2.)-.5);
    float edge=max(seam.x,seam.y);
    float grout=1.-.259*smoothstep(.458,.496,edge);
    vec2 ceramic=texture2D(grain,(floor(floorP*2.)+.5)/64.).rg;
    float lampsAbove=length(vec2(p.x,mod(p.y+2.5,5.)-2.5));
    float sun=1./(1.+.138*lampsAbove*lampsAbove);
    vec3 color=mix(vec3(.005,.059,.092),vec3(.009,.299,.227),smoothstep(.017,1.154,depth));
    color*=grout*(.616+.104*ceramic.y+.162*small.x+.35*sun);
    color+=caustics*vec3(.056,.239,.172)*grout*(.711+.529*sun);
    // Blue-green light travels farther than amber through the basin.
    color*=exp((1.17-through)*vec3(.863,.246,.132));
    color+=vec3(.007,.046,.053)*smoothstep(1.23,1.82,through);
    color+=vec3(.19,.44,.29)*impact*(.38+.62*abs(cos(31.*r-7.13*t)));
    color+=vec3(.6,.862,.78)*(1.-smoothstep(.06,.246,r+small.y*.19));

    // Fold the reflected ray against the four walls of the actual pool,
    // resolving an image of the coffered ceiling and its brass pendants.
    vec2 end=(8.039-sign(image.xz)*p)/max(abs(image.xz),vec2(.0001));
    float wall=min(end.x,end.y);
    float h=clamp(image.y*wall,0.,6.67);
    vec2 hit=p+image.xz*wall;
    float across=end.x<end.y?hit.y:hit.x;
    float column=abs(fract(across/5.378+.5)-.5);
    float beam=smoothstep(.401,.474,column);
    float arch=length(vec2(column*2.22,max(0.,h-3.29)/1.516));
    float bezel=1.-smoothstep(.013,.085,abs(arch-1.));
    vec3 reflection=mix(vec3(.026,.111,.126),vec3(.183,.314,.261),beam);
    reflection+=vec3(.873,.529,.208)*bezel;
    reflection=mix(reflection,vec3(.021,.063,.098),smoothstep(4.83,5.32,h));
    reflection*=.48+.46*smoothstep(.059,2.147,h);
    float lamps=0.;
    for(int j=-1;j<=1;j++){
      vec3 delta=vec3(0.,4.612,float(j)*5.)-local;
      float s=max(0.,dot(normalize(delta),image));
      lamps+=pow(s,215.)+.113*pow(s,23.);
    }
    float wallLights=1.-smoothstep(.026,.151,abs(fract(across*.2+.5)-.5));
    reflection+=vec3(.836,.526,.163)*wallLights*(1.-smoothstep(.21,1.922,abs(h-2.3)));
    color=mix(color,reflection,.093+.773*f);
    color+=vec3(.949,.681,.328)*lamps*(.432+.419*f);
    for(int k=0;k<2;k++){
      vec3 delta=swimmers[k]-local;
      float body=max(0.,dot(normalize(delta),image));
      vec3 pigment=k==0?vec3(1.,.207,.041):vec3(.132,.843,.601);
      color+=pigment*(.572*pow(body,148.)+.119*pow(body,24.));
    }
    color+=vec3(.091,.412,.291)*exp(-depth*3.1);
    color*=.72+.28*smoothstep(.013,.396,depth);
    return color;
  }
  // Cotangent frame from actual masonry UVs. A slight roll at each
  // ceramic edge catches the pendants while the cut grout stays matte.
  vec3 glazed(vec3 local, vec3 eye, float t) {
    vec2 uv=tile*10.;
    vec2 center=fract(uv)-.5;
    float aa=min(.19,max(fwidth(uv.x),fwidth(uv.y)));
    float m=max(abs(center.x),abs(center.y));
    float joint=smoothstep(.438-aa,.489+aa,m);
    vec3 bits=texture2D(grain,(floor(uv)+.5)/64.).rgb;
    // The brass edge catches a different angle on each ceramic.
    // Share the mineral structure with the mosaic above the bath.
    vec4 china=texture2D(stone,tile*.929);
    vec3 grainFine=texture2D(grain,tile*.961).rgb;
    vec3 plane=normalize(N);
    if(dot(eye,plane)<0.)plane=-plane;
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    vec3 a=cross(dFdy(P),plane),b=cross(plane,dFdx(P));
    vec3 tr=a*dx.x+b*dy.x,up=a*dx.y+b*dy.y;
    float scale=inversesqrt(max(.0000001,max(dot(tr,tr),dot(up,up))));
    vec2 lip=.128*center*smoothstep(vec2(.296),vec2(.485),abs(center));
    lip+=.026*(bits.rg-.5)+.018*(grainFine.rb-.5);
    lip+=.853*(china.rg-.502)*(1.-.817*joint);
    vec3 n=normalize(plane+(tr*lip.x+up*lip.y)*scale);
    float glancing=pow(1.-clamp(dot(eye,n),0.,1.),4.);
    float loft=local.y;
    vec2 at=abs(local.xz);
    float extent=max(at.x,at.y);
    float inside=1.-smoothstep(12.131,12.787,extent);
    float floorMask=1.-smoothstep(.01,1.098,loft);
    // Contact darkening at the pier feet, wall returns and pool lip.
    vec2 supports=min(abs(at-8.067),abs(at-2.689));
    float pier=min(length(vec2(supports.x,at.y-8.067)),length(vec2(at.x-8.067,supports.y)));
    float surround=smoothstep(.338,1.196,pier);
    float wall=smoothstep(.021,.788,abs(12.031-extent));
    float coping=smoothstep(.006,.44,abs(extent-8.063));
    float seat=length(max(vec2(abs(min(at.x,at.y)-7.933)-1.921,11.117-extent),0.));
    float bench=smoothstep(0.,.641,seat);
    if(max(local.x,local.z)<11.117)bench=1.;
    float occlusion=mix(1.,(.61+.39*surround)*(.63+.37*wall)*(.51+.49*coping)*(.48+.52*bench),inside*floorMask);
    vec2 pot=at-vec2(10.905,10.902);
    occlusion*=1.-.614*(1.-smoothstep(.17,.792,dot(pot,pot)))*(1.-smoothstep(.014,.199,loft));
    vec2 edge=local.xz+n.xz*loft;
    vec2 seed=abs(n.y)>.61?local.xz*.75:vec2((edge.x+edge.y)*.716,loft);
    float melt=wave(seed,t*.83);
    // Warm light from the nearest pendant, cool attenuated bounce from
    // the water. The glazed faces follow the same waves as the basin.
    vec3 delta=vec3(0.,4.619,5.*clamp(floor(.2*local.z+.5),-1.,1.))-local;
    float light=1./(1.+.081*dot(delta,delta));
    vec3 L=normalize(delta);
    float direct=max(0.,dot(n,L));
    float spec=pow(clamp(dot(n,normalize(L+eye)),0.,1.),63.+49.*bits.g+77.*(1.-china.a));
    vec3 amber=vec3(1.,.566,.211);
    float bounce=exp(-max(0.,extent-8.42)*.324)*(.278+.635*exp(-loft*.356));
    vec3 color=base*(.301+.269*bits.x+.09*grainFine.z);
    color*=clamp(1.+(china.b-.416)*1.877,.492,1.879)*(.551+.449*(1.-joint));
    color*=.736+.184*direct+.093*surround;
    color+=inside*amber*(base*(1.263*direct+.45)+spec*(1.-joint)*(1.834-1.121*china.a))*light;
    color+=vec3(.01,.109,.084)*glancing*(.311+bits.g)*(1.-joint);
    color+=vec3(.138,.152,.169)*max(0.,.085-abs(m-.416))*2.73;
    color+=bounce*(vec3(.039,.249,.172)*melt+vec3(.004,.072,.059)*(.634+.36*sin(t*.822+seed.x)));
    return color*occlusion;
  }
  void main(){
    vec3 eye=normalize(cameraPosition-P);
    vec3 local=P-vec3(144.,.12,-96.);
    vec3 color=finish<.5?glazed(local,eye,beat):pool(local,eye,beat);
    gl_FragColor=vec4(haze(color,P,.27),1.);
    #include <colorspace_fragment>
  }
`

// Translucent veils rise out of the pool and bend towards the vents.
// Their bases stay in the water. Billboards rotate only around world up.
const veilVertex=/* glsl */`
  uniform float beat;
  varying vec2 st;
  varying float seed;
  varying float intensity;
  void main(){
    vec3 center=(modelMatrix*vec4(position,1.)).xyz;
    seed=color.r*7.;
    float phase=fract(color.r+beat*.072);
    float size=2.65+color.g*3.872;
    float height=(1.79+color.b*1.711)*(.791+.223*sin(seed+beat*.34));
    vec2 toward=normalize(cameraPosition.xz-center.xz+vec2(.001));
    vec2 side=vec2(toward.y,-toward.x);
    center.xz+=side*(size*(uv.x-.5)+.4*sin(phase*6.283+seed));
    center.y+=uv.y*height;
    st=uv;
    intensity=.78+.222*sin(phase*6.283);
    gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
  }
`
const veilFragment=/* glsl */`
  uniform float beat;
  uniform sampler2D grain;
  varying vec2 st;
  varying float seed;
  varying float intensity;
  void main(){
    vec2 p=vec2(st.x,.43*st.y)+vec2(seed+.027*beat,-.032*beat);
    float a=texture2D(grain,p*.138).r;
    float b=texture2D(grain,p*.347+a*.051).g;
    float c=texture2D(grain,p*.891+b*.021).b;
    float fog=smoothstep(.107,.932,.594*a+.293*b+.171*c);
    float sides=1.-smoothstep(.116,.498,abs(st.x-.5));
    float loft=1.-smoothstep(.041,.951,st.y);
    float alpha=sides*loft*intensity*(.074+.418*fog)*smoothstep(0.,.117,st.y);
    gl_FragColor=vec4(mix(vec3(.184,.497,.433),vec3(.861,.968,.875),fog*.639),alpha);
    #include <colorspace_fragment>
  }
`

export function wetGlazes(ctx){
  const beat={value:0},r=random(3763)
  const data=Uint8Array.from({length:64*64*4},()=>Math.floor(r()*256))
  const noise=new THREE.DataTexture(data,64,64)
  noise.name='Nacre • airborne moisture'
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping
  noise.minFilter=noise.magFilter=THREE.LinearFilter
  noise.needsUpdate=true
  const grain={value:noise}
  const stone={value:ctx.materials.slab?.userData?.veins??noise}
  const swimmers={value:[new THREE.Vector3(),new THREE.Vector3()]}
  function tile(finish){
    return new THREE.ShaderMaterial({
      uniforms:{beat,grain,stone,swimmers,finish:{value:finish}},vertexShader:vertex,fragmentShader:fragment,
      vertexColors:true,toneMapped:false,side:THREE.DoubleSide
    })
  }
  const vapor=new THREE.ShaderMaterial({
    vertexShader:veilVertex,fragmentShader:veilFragment,uniforms:{beat,grain},
    vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    forceSinglePass:true,toneMapped:false
  })
  ctx.updates.push((dt,t)=>{beat.value=t})
  return {tile:tile(0),water:tile(1),vapor,cascade:fall(beat,grain)}
}

export function steam(d){
  const g=d.batch('vapor'),rand=random(997)
  for(let j=0;j<25;j++){
    const n=g.p.length/3,x=rand()*12.416-5.391,z=rand()*13.126-6.563
    const col=[rand(),rand(),rand()]
    for(const [u,v]of [[0,0],[1,0],[1,1],[0,1]]){
      d.vertex(g,x,.047,z,0,1,0,col,u,v)
    }
    g.i.push(n,n+1,n+2,n,n+2,n+3)
  }
}
