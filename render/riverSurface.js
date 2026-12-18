import * as THREE from 'three'
import { SWELL } from './swell.js'
import { soundings } from './riverChart.js'
import { capillaries } from './riverWind.js'

const boat=/* glsl */ `
  uniform vec4 course;
  uniform vec2 helm;
  vec2 localPoint(vec2 p) {
    vec2 offset=p-course.xy;
    return vec2(dot(offset,vec2(course.w,-course.z)),dot(offset,course.zw));
  }
  // The fine champagne line at each chine broadens into two outward
  // travelling crests. A little displaced water follows the transom.
  vec3 wash(vec2 local) {
    float energy=helm.x;
    float behind=3.39-local.y;
    if(behind<-.5||behind>18.||abs(local.x)>10.||energy<.001)return vec3(0.);
    float q=max(.0,behind);
    float spread=.443*sqrt(q)+.115*q+.103*max(.0,q-3.6);
    float d=abs(local.x+.0064*q*q*helm.y)-spread;
    float w=.204+.064*q;
    float crest=1.-smoothstep(.0,w,abs(d));
    float wake=sin(1.7-7.51*d/(.71+.181*q));
    float pulse=1.-smoothstep(.05,.72,abs(d+.46+.027*q));
    float trail=smoothstep(-.29,2.71,behind)*(1.-smoothstep(5.1,17.71,q));
    float stern=1.-smoothstep(.21,1.23+.091*q,abs(local.x));
    stern*=smoothstep(6.04,6.81,behind)*(1.-smoothstep(6.93,13.1,q));
    float bow=exp2(-abs(behind-3.41)*.622);
    float blend=smoothstep(1.11,2.1,q)*(.38+.62*bow);
    float side=1.-.24*sign(local.x)*helm.y;
    float white=crest*(.641+.36*blend)+pulse*.53;
    float ridge=.133*crest*(.54+bow)+.039*pulse*wake;
    float wave=(ridge*trail*side+.09*stern*max(.0,wake))*energy;
    return vec3(wave,(white*trail*side+stern*.57)*energy,
                 energy*trail*(1.-smoothstep(.01,w*1.7,abs(d))));
  }
`

export const riverVertex=SWELL+boat+/* glsl */ `
  varying vec3 world;
  varying vec2 gradient;
  varying vec3 breaking;
  varying vec4 apparent;
  uniform float centre;
  uniform float mirrorBlend;
  void main() {
    // Non-uniform subdivisions concentrate surface area at the prow.
    float l=abs(position.y),m=l*l*l;
    float z=centre+sign(position.y)*(16.43*l+56.*m+982.*m*m*m);
    float centreX=riverX(z);
    float eyeX=clamp(cameraPosition.x-centreX,-47.,47.);
    float width=58.-sign(position.x)*eyeX;
    float u=abs(position.x);
    float x=centreX+eyeX+sign(position.x)*(6.43*u+(width-6.43)*u*u*u);
    vec2 q=vec2(x,z);
    vec2 local=localPoint(q);
    vec3 h=wave(q);
    vec3 side=wash(local);
    float waveSize=mirrorBlend*(1.-smoothstep(45.,128.,length(q-cameraPosition.xz)));
    // The whole river uses the same continuous wave equation. Far ripples
    // move into the paint layer before they become subpixel geometry.
    float y=riverLevel+(h.x-riverLevel)*waveSize+side.x*mirrorBlend;
    world=vec3(q.x,y,q.y);
    gradient=h.yz*waveSize;
    breaking=side*mirrorBlend;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    apparent=gl_Position;
  }
`

export const riverFragment=SWELL+boat+capillaries+soundings+/* glsl */ `
  varying vec3 world;
  varying vec2 gradient;
  varying vec3 breaking;
  varying vec4 apparent;
  uniform sampler2D through;
  uniform bool hasDepth;
  uniform vec4 transit;
  uniform float descent;
  uniform sampler2D bank;
  uniform sampler2D fleck;
  uniform sampler2D lanterns;
  uniform mat4 projection;
  uniform vec2 forward;
  uniform bool hasLamps;
  uniform bool hasMirror;
  uniform float mirrorBlend;
  uniform float lampBlend;
  uniform mat4 hull;
  uniform bool boatExists;
  uniform vec3 moonBearing;
  uniform vec4 squall;
  float shine(vec3 col){return max(col.r,max(col.b,col.g));}
  // The shortest waves appear where individual drops hit the surface.
  // Re-seed their centres after each impact. A ring dies before touching
  // its cell boundary, or when the camera can no longer resolve its slope.
  vec3 raindrop(vec2 q,float exposure,vec2 view) {
    if(exposure<.008)return vec3(0.);
    vec2 p=1.713*q+vec2(.063,-.19)*tide;
    vec2 id=floor(p)+.5;
    vec2 grain=textureLod(fleck,id/256.,0.).rg;
    float stamp=tide*(1.431+.66*grain.x)+grain.y;
    vec4 centre=textureLod(fleck,(id+vec2(67.,41.)*floor(stamp))/256.,0.);
    vec2 delta=p-id-.568*(centre.xy-.5);
    float r=length(delta);
    vec2 radial=delta/(r+.006);
    float t=fract(stamp),d=(r-(.124+.078*centre.w)*sqrt(t))*39.;
    float amp=(1.-smoothstep(.029,.933,t))*smoothstep(0.,.074,t);
    float band=exp2(-1.376*d*d)*amp*exposure*smoothstep(.025,.559,centre.z);
    float facing=dot(radial,view);
    return vec3(radial*(.196*d*band),band*(.068+.832*facing*facing));
  }
  void main() {
    if(abs(world.z)>514.)discard;
    vec2 q=world.xz;
    vec2 local=localPoint(q);
    float wall=bankDistance(q);
    if(boatExists&&abs(local.x)<5.42&&abs(local.y)<7.81) {
      // Work in the pitched and heeled launch frame. The quartic follows
      // the Vesper's waterline stations within 2 cm at the design draught.
      vec3 boat=(hull*vec4(world,1.)).xyz;
      if(abs(boat.x)<.896&&boat.z<.22&&boat.z> -1.711)discard;
      float z=clamp(boat.z,-3.341,3.253);
      float beam=1.076699-z*(.071943+z*(.056361+z*(.006398+.000405*z)));
      float end=max(boat.z-3.253,-3.341-boat.z);
      wall=min(wall,length(max(vec2(0.),vec2(abs(boat.x)-beam,end))));
    }
    vec3 v=cameraPosition-world;
    float range=max(.001,length(v.xz));
    v=normalize(v);
    vec2 view=normalize(q-cameraPosition.xz+vec2(.00001));
    float near=1.-smoothstep(13.,161.,range);
    float lee=1.-smoothstep(.041,2.21,wall);
    float touch=1.-smoothstep(.015,.498,wall);
    vec2 drift=vec2(.033,-.101)*tide;
    vec2 hook=q+drift;
    vec2 grainA=(hook+vec2(.34*hook.y,-.054*hook.x))*vec2(.0117,.0337);
    vec2 grainB=(q-drift*1.79)*vec2(.0169,.0573);
    vec3 a=texture2D(fleck,grainA).rgb-.5;
    vec3 b=texture2D(fleck,grainB+vec2(.0021,.0007)*a.rg).rgb-.5;
    vec2 cut=texture2D(fleck,grainA*vec2(4.33,2.316)-.0072*drift).rg-.5;
    vec2 micro=catspaw(q,tide);
    float footprint=max(length(dFdx(q)),length(dFdy(q)));
    float drops=squall.x*(1.-smoothstep(.012,.058,footprint));
    vec3 rings=raindrop(q,drops*(1.-.811*touch),view);
    vec2 slope=gradient+micro*(1.098+.396*squall.x-.217*lee)+rings.xy;
    float swell=dot(slope,view);
    float edge=dot(slope,vec2(-view.y,view.x));
    float incidence=clamp((v.y-dot(v.xz,slope))*inversesqrt(1.+dot(slope,slope)),0.,1.);
    float glaze=pow(1.-incidence,4.62);
    // Short reflected wavelets travel back out from the wall. The long
    // swell reaches the berth without losing its phase under the launch.
    float echo=sin(15.91*wall-12.49*tide+2.63*(a.x+b.y)+1.94*(swell+cut.y));
    float ribbon=swell*1.649+a.y*.092+b.x*.073+cut.x*.067+.053*lee*echo;
    float skew=edge*1.423+a.x*.062+b.y*.051+cut.y*.045;
    float flow=.5+ribbon+.104*a.x;
    float silver=smoothstep(.643,.801,flow);
    float pool=1.-smoothstep(.189,.491,flow);
    float glint=smoothstep(.58,.802,flow)*(.34+1.13*silver+.811*a.z);
    float breakage=smoothstep(.176,.713,.521+skew+ribbon);
    // Beyond the boat's path the individual ripples fall below a pixel.
    // Resolve the longer, travelling facets there instead of a flat band.
    float reach=smoothstep(8.,44.,range);
    vec3 groundSwell=texture2D(fleck,vec2(.00176,.00295)*q+drift*.00713).rgb-.5;
    float broken=dot(groundSwell,vec3(.43,.68,.27))*reach;
    float sliver=smoothstep(.046,.127,broken+.51*ribbon);
    // Reflected towers retain their true position. The low tide smears
    // long shapes while each smaller plane picks out one or two windows.
    vec4 uvh=projection*vec4(world.x,riverLevel,world.z,1.);
    vec2 uv=.5+.5*uvh.xy/max(.0001,uvh.w);
    // A reflection cannot slide away from its point of contact. The
    // overhang puts the smallest ripples in shadow, even at high tide.
    float chop=(.117+.883*near)*(.235+.765*smoothstep(.016,.857,wall));
    vec2 ripple=vec2(.036*skew,.124*ribbon)*chop;
    ripple+=(world.y-riverLevel)*vec2(.005,.044)*chop;
    vec3 tint=vec3(.0021,.0128,.0227);
    vec3 distant=vec3(.0099,.0218,.043);
    vec3 printed=vec3(.019,.034,.07);
    if(hasMirror) {
      float softness=.345+.27*glaze+.238*near;
      vec2 tapA=clamp(uv+ripple,.001,.999);
      vec2 tapB=clamp(uv+.629*ripple+vec2(.0006,.002)*cut*chop,.001,.999);
      vec3 clear=textureLod(bank,tapA,softness).rgb;
      vec3 soft=textureLod(bank,tapB,softness+1.67).rgb;
      printed=mix(printed,mix(soft,clear,.467+.337*breakage),mirrorBlend);
    }
    vec3 c=mix(tint,distant,.13+.64*glaze);
    c*=.57+.38*breakage+.061*silver-.182*pool;
    float foreground=1.-smoothstep(1.9,14.,range);
    float mask=(.158+.298*glaze+.144*breakage+.074*reach*sliver)*(1.-.52*foreground);
    c+=printed*vec3(.606,.641,.699)*mask;
    // Locate continuous amber and crimson bars in angle/range space.
    float a0=atan(dot(view,vec2(-forward.y,forward.x)),dot(view,forward));
    vec2 mark=vec2(.5+.24155*a0,.63661977*atan(range/24.));
    float extent=.286+.714*near;
    vec2 a1=mark+vec2(.0112*skew,.074*ribbon)*extent+vec2(.0061,-.019)*broken;
    vec3 gleam=hasLamps?texture2D(lanterns,clamp(a1,.001,.999)).rgb:vec3(.0);
    vec3 soft=hasLamps?texture2D(lanterns,clamp(mark,.001,.999)).rgb:vec3(.0);
    if(mirrorBlend<1.) {
      float edgeFade=1.-smoothstep(.421,.5,abs(mark.x-.5));
      // A lamp at the edge of the river cannot cast a streak directly
      // below a high observer. Let those glints die near the vertical.
      float grazing=smoothstep(.141,1.075,range/max(1.,cameraPosition.y-riverLevel));
      float fade=mix(lampBlend*edgeFade*grazing*(.746+.227*sliver),1.,mirrorBlend);
      gleam*=fade;
      soft*=fade;
    }
    float flecks=smoothstep(.609,.769,flow+.821*broken+a.z*.095);
    float scatter=.013+glint*.209+.651*flecks+.499*reach*sliver;
    float shineThrough=(1.-.79*lee)*(.587+.413*smoothstep(.011,.133,shine(printed)));
    c+=gleam*vec3(.717,.518,.377)*scatter*(.62+.38*near)*(1.-.69*foreground)*shineThrough;
    c+=soft*vec3(.237,.173,.127)*(.037+.092*breakage+.181*reach*sliver)*(1.-pool)*(1.-.771*foreground)*shineThrough;
    float mercury=smoothstep(.064,.34,shine(printed));
    c+=printed*(.039+.195*silver)*mercury*(1.-.46*foreground);
    vec2 moon=normalize(moonBearing.xz);
    float candle=length(view-moon+vec2(-view.y,view.x)*(skew*.153+.133*broken));
    float path=1.-smoothstep(.0014,.048,candle);
    float far=1.-smoothstep(94.,187.,range);
    float moonStroke=path*far*near*(max(.01,glint)+.291*sliver);
    c+=vec3(.083,.123,.163)*moonStroke;
    c+=vec3(.0039,.0162,.027)*near*silver*silver;
    c+=vec3(.094,.095,.109)*path*moonStroke;
    if(squall.y>.001) {
      float bolt=1.-smoothstep(.017,.422,length(view-squall.zw+vec2(-view.y,view.x)*skew*.422));
      float spread=.009+.063*glaze+.038*sliver+bolt*(.033+.357*glint+.59*sliver);
      c+=vec3(.448,.629,.964)*squall.y*spread*(.32+.68*shineThrough);
    }
    c+=rings.z*(vec3(.013,.021,.034)+.083*printed+.039*soft);
    // Thin reflected light catches a meniscus, then breaks into ripples
    // under the jetties. Keep the submerged creature and foam luminous.
    c*=1.-.398*lee-.417*touch;
    float runup=smoothstep(-.018,.068,world.y-riverLevel+.119*micro.y+.029*b.z);
    float lip=1.-smoothstep(.015,.102,abs(wall-.097-.281*micro.x-.021*echo));
    c+=(vec3(.016,.033,.041)+printed*.206+soft*.056)*lip*runup*(.108+silver+breakage)*(.64+.67*cut.y);
    if(hasDepth){
      vec2 track=q-transit.xy;
      float t=transit.w*track.y/12.81;
      float beam=track.x-.0037*track.y*track.y;
      vec2 gap=vec2(beam,track.y-transit.w*12.81*transit.z);
      if(abs(beam)<22.&&abs(gap.y)<40.){
        // Waves scatter the submerged light just as they break the
        // reflection above it. Low angles flatten its apparent depth.
        vec2 p=.5+.5*apparent.xy/apparent.w;
        vec2 drift=(ripple*vec2(.42,.167)+.00087*cut)*(.87-.397*glaze);
        vec4 below=texture2D(through,clamp(p+drift,.001,.999))*mirrorBlend;
        c*=1.-below.a*(.543-.267*glaze);
        c+=below.rgb*(.931-.473*glaze+.269*silver);
        float alive=mirrorBlend*(1.-smoothstep(1.82,8.761,descent))*(1.-smoothstep(3.38,5.53,abs(transit.z)));
        float band=length(gap*vec2(.142,.048));
        float pulse=1.-smoothstep(.06,1.52,band+.087*ribbon);
        float tint=.356+1.163*sliver+.728*silver+.397*breakage;
        c+=alive*pulse*vec3(.003,.142,.108)*tint;
        // Paired, persistent eddies where the arched spine crosses the
        // river. Their centres stay behind when the fish moves on.
        float crossT=t<.0?-1.32:1.37;
        float age=transit.z-crossT;
        vec2 delta=vec2(beam,track.y-transit.w*12.81*crossT);
        float strength=smoothstep(-1.24,-.48,age)*(1.-smoothstep(1.23,3.78,age));
        float size=length(delta*vec2(.997,.516))+.713*ribbon+.26*cut.y;
        float ring=1.-smoothstep(.0,1.921,abs(size-4.839-age*1.718));
        float foam=1.-smoothstep(.172,4.965,abs(size-2.34-age*1.27));
        float salt=smoothstep(.221,.834,flow+.517*b.x+.832*cut.x);
        c+=vec3(.264,.794,.621)*alive*strength*(foam*.317+ring*.251)*(salt+.082);
      }
    }
    if(boatExists && distance(local,vec2(0.))<20.) {
      // Water in the shadow of the overhang stays very dark. The foam
      // outside the chine catches lantern colour and the blue of the sky.
      float churn=texture2D(fleck,grainB*2.621+.021*drift).b;
      vec3 pressure=wash(local);
      float foam=clamp(pressure.y*(.334+.831*churn)+.273*(b.x+cut.y),.0,1.);
      float foamSkin=texture2D(fleck,grainA*vec2(5.94,3.28)+.024*drift).r;
      float froth=smoothstep(.452,.723,foam+.401*(foamSkin-.5));
      vec3 mist=vec3(.071,.137,.256);
      vec3 gold=vec3(.724,.494,.284)+soft*vec3(.321,.162,.106);
      c+=mist*breaking.z*(.071+.392*breakage);
      c+=gold*froth*(.051+.296*breakage+.263*silver+.154*foamSkin);
    }
    float air=smoothstep(53.,261.,range);
    c=mix(c,vec3(.071,.052,.108),.626*air);
    gl_FragColor=vec4(c,1.);
  }
`

export function rippleTexture() {
  let seed=4127
  const noise=new Uint8Array(256*256*4)
  for(let i=0;i<noise.length;i++) {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    noise[i]=seed>>>24
  }
  const t=new THREE.DataTexture(noise,256,256)
  t.wrapS=t.wrapT=THREE.RepeatWrapping
  t.magFilter=THREE.LinearFilter
  t.minFilter=THREE.LinearMipmapLinearFilter
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}
