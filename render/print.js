import {approachStreet} from './maps.js'
import {drawScene,reverseSceneDepth} from './sceneDepth.js'
import {createCounter,MARBLE} from './counter.js'
import {createStandards} from './standards.js'
import {createSidelight,SIDELIGHT} from './sidelight.js'
import {FANLIGHT} from './roomLight.js'
import { makeResolve } from './resolve.js'
import {createRoadShade,ROAD_SHADE} from './roadShade.js'
import { PAVEMENT, pavementAtlas } from './pavement.js'
import { loadInversion } from './inversion.js'
import * as THREE from 'three'
import { panoramaNorth, panoramaReach } from './district.js'
import { art } from './atelier.js'
import { EMULSION } from './emulsion.js'
import { RADIANCE, streetRadiance } from './radiance.js'
import { CITY_VAPOUR } from './nightAir.js'
import { PRINT } from './stock.js'
import { BOULEVARD } from './streetLight.js'
import { createCrossings } from './crossings.js'
import { FOOTING, createFooting } from './footing.js'
import { rivergate } from '../city/river.js'
import { createTableLight, CONTACT } from './tableLight.js'

// Four small exposure buffers retain the faint pools around a distant
// window without diffusing neighbouring blue-black silhouettes.
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    gl_Position = vec4(position.xy,0.,1.);
    vUv = position.xy * .5 + .5;
  }
`

const reduceShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D source;
  uniform vec2 pixel;
  uniform bool selectLights;
  #ifdef OPAL
    uniform highp sampler2D lampDepth;
    uniform vec2 lensRange;
  #endif
  vec4 sampleLamp(vec2 p) {
    vec4 radiance = texture2D(source, p);
    if (selectLights) {
      vec3 v=radiance.rgb;
      // A single non-finite texel must not poison successively coarser
      // levels of the halation pyramid.
      #ifdef OPAL
        if(any(greaterThanEqual(floatBitsToUint(abs(v)),uvec3(0x7f800000u))))v=vec3(0.);
      #endif
      float peak = max(max(v.r,v.g),v.b);
      v *= smoothstep(.095,.63, peak) * min(1., 2.2/max(.01,peak));
      radiance=vec4(v,1.);
      #ifdef OPAL
        // Carry light-weighted reciprocal depth through the exact same
        // filter as the coloured glow. A nearby lamp can cover a dark
        // fender and the street in a single filtered pixel.
        float z=texture2D(lampDepth,p).r;
        float distanceTo=lensRange.x*lensRange.y/(lensRange.y-z*(lensRange.y-lensRange.x));
        radiance.a=dot(v,vec3(.306,.561,.133))/(1.+.28*distanceTo);
      #endif
    }
    return radiance;
  }
  void main() {
    vec2 a = vec2(pixel.x, pixel.y)*.66;
    vec2 b = vec2(pixel.x,-pixel.y)*.66;
    gl_FragColor = .25 * (sampleLamp(vUv+a) + sampleLamp(vUv-a)
                         + sampleLamp(vUv+b) + sampleLamp(vUv-b));
  }
`

const finishShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D source;
  uniform sampler2D closeGlow;
  uniform sampler2D midGlow;
  uniform sampler2D softGlow;
  uniform sampler2D longGlow;
  uniform highp sampler2D sceneDepth;
  uniform vec2 lensRange;
  uniform sampler2D weather;
  uniform mat4 eye;
  uniform vec4 optics;
  uniform vec2 principal;
  uniform float seconds;
  uniform bool atmospheric;
  uniform bool ultra;
  uniform bool cinematic;
  uniform float frame;
  uniform float veil;
  #ifdef GALLERY
    const float river=0.;
    const float street=0.;
    uniform float salon;
  #else
    const float salon=0.;
    uniform float river;
    uniform float street;
  #endif
  uniform vec2 span;
  uniform vec3 showFlow;
  uniform bool twin;
  uniform vec2 pitch;
  float grain(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    p3 += dot(p3,p3.yzx + 19.19);
    return fract((p3.x + p3.y) * p3.z);
  }
  vec3 tap(sampler2D tex, float scale) {
    vec2 h = pitch * scale;
    vec2 v = vec2(h.x,-h.y);
    return .25 * (texture2D(tex,vUv+h).rgb + texture2D(tex,vUv-h).rgb
                 +texture2D(tex,vUv+v).rgb + texture2D(tex,vUv-v).rgb);
  }
  float axialDistance(vec2 uv) {
    // Depth has only level zero. Some contact rays terminate early, so
    // adjacent fragments need not be executing the same sample.
    float depth = textureLod(sceneDepth,uv,0.).r;
    return lensRange.x*lensRange.y / (lensRange.y-depth*(lensRange.y-lensRange.x));
  }
  vec3 viewPoint(vec2 uv,float z) {
    // A shifted lens changes the optical axis, including the haze and
    // contact-shadow rays. The clip-space origin is no longer central.
    return vec3((uv*2.-1.+principal)*optics.xy,-1.)*z;
  }
  float occluder(vec3 p, vec3 n, vec2 offset, float bias, float invRadius2) {
    vec2 uv=vUv+offset;
    // A hardware depth sample belongs to the centre of a texel. Using
    // the unsnapped ray with nearest depth invents small obstructions on
    // a continuous surface, most noticeably on grazing wet paving.
    uv=clamp((floor(uv/pitch)+.5)*pitch,.5*pitch,1.-.5*pitch);
    vec3 delta=viewPoint(uv,axialDistance(uv))-p;
    float dd=max(.000001,dot(delta,delta));
    float s=max(0.,dot(n,delta)-bias)*inversesqrt(dd);
    return s * max(0.,1. - dd*invRadius2);
  }
  // Short-range obscurance picks out shoes on the pavement, stemware on
  // the marble, recessed mouldings and where an arm approaches the body.
  float contact(vec3 view,vec3 normal) {
    float z=-view.z;
    if(z>39. || z<.125) return 1.;
    float radius=clamp(.074+z*.067,.087,.862);
    float radius2=1./(radius*radius);
    float bias=.0011+.00047*z;
    float reach=clamp(radius/(2.*optics.y*z*pitch.y),5.,39.);
    vec2 a=pitch*reach;
    if(ultra){
      // Spiral of fixed taps. Physical reach follows the view frustum
      // rather than the resolution. No frame-varying noise on fine edges.
      float r=min(.102,radius/(2.*optics.y*z));
      vec2 extent=r*vec2(optics.y/optics.x,1.);
      float micro=0.,wide=0.;
      for(int i=0;i<24;i++){
        float k=float(i);
        vec2 dir=vec2(cos(2.399963*k),sin(2.399963*k));
        float s=(k+.65)/24.;
        vec2 off=dir*extent*(.031+s*s*.97);
        micro+=occluder(view,normal,off,bias,radius2);
        if(i<9)wide+=occluder(view,normal,-dir*extent*(.83+.123*k),bias*1.69,radius2*.156);
      }
      float dark=.131*micro+.135*wide*(1.-smoothstep(13.,32.,z));
      return exp2(-min(2.54,dark)*(1.-smoothstep(19.,39.,z)));
    }
    float sum=0.;
    sum += occluder(view,normal,a*vec2(.21,.07),bias,radius2);
    sum += occluder(view,normal,a*vec2(-.08,.28),bias,radius2);
    sum += occluder(view,normal,a*vec2(-.24,-.08),bias,radius2);
    sum += occluder(view,normal,a*vec2(.07,-.26),bias,radius2);
    sum += occluder(view,normal,a*vec2(.39,.55),bias,radius2);
    sum += occluder(view,normal,a*vec2(-.51,.41),bias,radius2);
    sum += occluder(view,normal,a*vec2(-.39,-.56),bias,radius2);
    sum += occluder(view,normal,a*vec2(.58,-.41),bias,radius2);
    // A wider set grounds the wheels of a parked coupé and the moulding
    // behind each recessed panel. Fade these taps before the next block.
    float broad=.0;
    if(z<29.){
      float wideBias=bias*1.57;
      float farRange=radius2*.153;
      broad+=occluder(view,normal,a*vec2(-1.07,.04),wideBias,farRange);
      broad+=occluder(view,normal,a*vec2(.983,-.13),wideBias,farRange);
      broad+=occluder(view,normal,a*vec2(-.16,-1.34),wideBias,farRange);
      broad+=occluder(view,normal,a*vec2(.31,1.28),wideBias,farRange);
    }
    float shadow=sum*(.278+.047*street)+broad*(.221+.046*street)*(1.-smoothstep(14.,29.,z));
    return exp2(-min(2.13,shadow)*(1.-smoothstep(18.,39.,z)));
  }
  // The dark, curved silhouette picks up a sliver of broken window light.
  // A jump in the scene depth makes the rim disappear where fingers touch.
  vec3 footlight(vec3 world, float z) {
    vec3 pos=world-vec3(46.,96.,-48.);
    if(pos.y<.007 || pos.y>2.29)return vec3(0.);
    bool terrace=showFlow.y>.001&&world.x>87.83&&world.x<92.08&&
      (abs(world.z+1.58)<1.33||abs(world.z+6.9)<1.23);
    if(!terrace&&dot(pos.xz,pos.xz)>6.41)return vec3(0.);
    float weight=.23+.77*smoothstep(.04,.72,pos.y);
    float size=clamp(.00148/pitch.y,.97,3.71);
    vec2 x=vec2(pitch.x*size,.0), y=vec2(.0,pitch.y*size);
    vec3 toSky=vec3(-1.,.55,.72)*mat3(eye);
    vec3 toShade=vec3(-.9,.52,-.67)*mat3(eye);
    vec4 sides=vec4(axialDistance(vUv-x),axialDistance(vUv+x),
                    axialDistance(vUv+y),axialDistance(vUv-y));
    vec4 corners=vec4(axialDistance(vUv+(y-x)*.82),axialDistance(vUv+(y+x)*.82),
                      axialDistance(vUv-(y+x)*.82),axialDistance(vUv-(y-x)*.82));
    sides=smoothstep(vec4(.142),vec4(.637),sides-z);
    corners=smoothstep(vec4(.136),vec4(.663),corners-z);
    vec2 rim=vec2(sides.y-sides.x,sides.z-sides.w)*.49;
    rim+=.255*vec2(corners.y+corners.w-corners.x-corners.z,
                    corners.x+corners.y-corners.z-corners.w);
    float moon=smoothstep(.047,.81,dot(rim,toSky.xy));
    float gold=smoothstep(.018,.74,dot(rim,toShade.xy));
    if(terrace) {
      float height=smoothstep(.18,1.64,pos.y);
      float facing=smoothstep(.017,.71,rim.y-.33*rim.x);
      float edge=smoothstep(.116,.87,length(rim));
      float warm=(.21+.67*showFlow.z)*(.24+.76*height);
      vec3 soft=vec3(.577,.274,.086)*facing*warm;
      vec3 halo=vec3(.021,.034,.082)*(.34+.62*height)*edge;
      return weight*showFlow.y*(soft+halo);
    }
    return weight*(moon*vec3(.038,.081,.147)+gold*vec3(.156,.076,.035));
  }
  // Reproject a very shallow diffusion layer into the streets. Its texture
  // samples are in world coordinates, so it stays fixed during camera moves.
  float survey(vec3 ray) {
    float d=max(.01,length(ray.xz));
    float vertical=smoothstep(-1.29,-.769,ray.y/d);
    vec2 q=ray.xz/d;
    return vertical*max(smoothstep(.564,.738,-q.x),${panoramaNorth});
  }
  #ifdef OPAL
    ${art?SIDELIGHT:''}
    #ifdef GALLERY
      ${art?FANLIGHT:''}
    #endif
    ${art?CITY_VAPOUR:''}
    ${art?RADIANCE:''}
    ${art?PAVEMENT:''}
    ${art?EMULSION:''}
  #endif
  // At arm's length a pixel can be less than a millimetre wide. Recover
  // the slope over a larger patch so the diffuse spill on cloth, cheeks
  // and polished handrails doesn't trace every triangle in the depth map.
  // Keep the centre normal at a discontinuity or a real crease.
  vec3 closeTangent(vec3 view,vec3 normal,float radius) {
    vec2 reach=clamp(floor(radius/(2.*optics.xy*pitch*(-view.z))+.5),vec2(1.),vec2(34.))*pitch;
    vec2 x=vec2(reach.x,.0),y=vec2(.0,reach.y);
    vec3 l=view-viewPoint(vUv-x,axialDistance(vUv-x));
    vec3 r=viewPoint(vUv+x,axialDistance(vUv+x))-view;
    vec3 b=view-viewPoint(vUv-y,axialDistance(vUv-y));
    vec3 t=viewPoint(vUv+y,axialDistance(vUv+y))-view;
    vec3 face=cross(l+r,b+t);
    vec3 slope=face*inversesqrt(max(1.e-26,dot(face,face)));
    float agree=smoothstep(.78,.97,dot(normal,slope));
    float rejected=smoothstep(.46,1.59,max(abs(r.z-l.z),abs(t.z-b.z))/radius);
    return mix(normal,slope,agree*(1.-rejected));
  }
  vec3 cityAir(vec3 c,out float surfaceUp) {
    surfaceUp=.0;
    float z=axialDistance(vUv);
    vec3 view=viewPoint(vUv,z);
    vec3 face=cross(dFdx(view),dFdy(view));
    if(ultra&&z<58.){
      // At a railing or lapel, a derivative may land on the wall behind.
      // Estimate tangents from the nearer depth on either side instead.
      vec2 x=vec2(pitch.x,0.),y=vec2(0.,pitch.y);
      vec3 l=view-viewPoint(vUv-x,axialDistance(vUv-x));
      vec3 r=viewPoint(vUv+x,axialDistance(vUv+x))-view;
      vec3 b=view-viewPoint(vUv-y,axialDistance(vUv-y));
      vec3 t=viewPoint(vUv+y,axialDistance(vUv+y))-view;
      face=cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t);
    }
    vec3 normal=face*inversesqrt(max(1.e-26,dot(face,face)));
    #ifdef OPAL
      if(ultra&&z<8.3&&z>.17&&dot(normal,normal)>.95){
        float blend=1.-smoothstep(3.7,8.3,z);
        vec3 fine=closeTangent(view,normal,.008);
        vec3 wide=closeTangent(view,normal,.018);
        normal=normalize(mix(normal,mix(fine,wide,.48),.916*blend));
      }
      c=windowLight(c,view,normal);
      #ifdef GALLERY
        if(eye[3].x>19. && eye[3].z< -14. && z<35.)
          c=fanlight(c,mat3(eye)*view+eye[3].xyz,mat3(eye)*normal,z);
      #else
        vec3 wNormal=mat3(eye)*normal;
        surfaceUp=wNormal.y;
        c=cityLight(c,mat3(eye)*view+eye[3].xyz,wNormal,z);
      #endif
    #endif
    c *= contact(view,normal);
    if((eye[3].z< -33.||showFlow.y>.001) && eye[3].y>91. && z<13.)
      c+=footlight(mat3(eye)*view+eye[3].xyz,z);
    // The street pass integrates its own coloured air against the
    // original depth. A second ground mist would flatten the lights.
    if (z<13. || z>optics.w*.96 || street>.9999) return c;
    vec3 fromEye = mat3(eye) * view;
    vec3 world = eye[3].xyz + fromEye;
    float d = length(fromEye);
    float low = 1. - smoothstep(4.,61.,eye[3].y);
    float close = smoothstep(14.,69.,d);
    float faraway = smoothstep(65.,261.,d);
    float panorama=survey(fromEye)*salon;
    float diffusion = close * (.18+.61*faraway)*(1.-.76*panorama);
    #ifdef OPAL
      diffusion*=1.-street;
      diffusion*=1.-.346*smoothstep(14.,78.,eye[3].y);
    #endif
    float radius=(.62+.51*faraway)*(1.-.379*faraway*panorama);
    c = mix(c,tap(source,radius),diffusion);
    vec3 p = eye[3].xyz + fromEye*.72;
    vec2 flow = vec2(seconds*.00091,seconds*.00137);
    vec2 a = vec2(p.x*.0092+p.z*.0034, p.y*.026+p.z*.0037);
    vec2 b = vec2(p.z*.0121-p.x*.0058, p.y*.014+p.x*.0035);
    float mist = texture2D(weather,a-flow).r * .52 + texture2D(weather,b+flow).r * .48;
    float plume = smoothstep(.28,.71,mist);
    float flood = (1. - smoothstep(31.,128.,world.y));
    float below = 1. - smoothstep(6.,65.,world.y);
    vec3 city = mix(vec3(.045,.050,.125),vec3(.124,.065,.122),flood);
    float north=smoothstep(.78,.965,-fromEye.z/d)*smoothstep(-.2,.24,-fromEye.x/d);
    city = mix(city,vec3(.024,.041,.114),north);
    vec3 gas = mix(vec3(.086,.063,.135),vec3(.296,.152,.122),below);
    // Under the roof of either terminus the warm street haze falls away
    // before the last arch. A little indigo remains between the track lamps.
    if (low>.0 && abs(world.x)>179. && abs(world.x)<205.) {
      float shade=smoothstep(179.,192.,abs(world.x))
                 *(1.-smoothstep(52.,126.,d))
                 *(1.-smoothstep(6.34,7.46,abs(world.z-24.)))
                 *(1.-smoothstep(6.41,7.29,world.y));
      gas=mix(gas,vec3(.012,.016,.047),shade);
    }
    float distanceWeight = close*(.026 + faraway*.174 + .061*flood);
    float under = low * close * (.090 + .116*below + .155*faraway);
    float weight = mix(distanceWeight,under,low)*(1.-.89*panorama);
    #ifdef OPAL
      // Street lamps have their own pools. Remove the neutral diffusion
      // between them so an alley keeps the same black as the Opal Room.
      weight*=1.-street;
    #endif
    weight*=1.-.712*river*(1.-smoothstep(74.,257.,d));
    if(showFlow.y>.001 && eye[3].y>70.) {
      // Reflected colour hangs in the cuts between the towers just below
      // the balustrade. Keep the gold filigree and nearby figures dark.
      float high=smoothstep(70.,96.,eye[3].y);
      float depth=smoothstep(19.,94.,d)*(1.-smoothstep(194.,453.,d));
      float cut=1.-smoothstep(81.,113.,world.y);
      float violet=showFlow.y*depth*high*cut;
      city+=vec3(.086,.011,.036)*violet;
      c+=vec3(.116,.011,.024)*violet*(.22+.53*showFlow.z)*(.49+.57*plume);
    }
    #ifdef OPAL
      weight*=1.-.577*smoothstep(16.,88.,eye[3].y);
    #endif
    vec3 outColor=mix(c,mix(city,gas,low),weight*(.34+.91*plume));
    #ifdef OPAL
      outColor=highAir(outColor,world,fromEye/max(d,.0001),d,panorama);
    #endif
    return outColor;
  }
  #ifdef OPAL
    ${art?CONTACT:''}
    ${art?MARBLE:''}
    ${art?PRINT:''}
    ${art?ROAD_SHADE:''}
    ${art?BOULEVARD:''}
    ${art?FOOTING:''}
  #endif
  void main() {
    vec3 originalLight=texture2D(source,vUv).rgb;
    vec3 c=originalLight;
    float surfaceUp=.0;
    if (atmospheric) c = cityAir(c,surfaceUp);
    #ifdef OPAL
      else if(street>.001) {
        // Low-cost fallback for Light and Auto under heavy load. The
        // static light still reaches garments, doors and instruments.
        float z=axialDistance(vUv);
        vec3 v=mat3(eye)*viewPoint(vUv,z);
        vec3 face=cross(dFdx(v),dFdy(v));
        vec3 normal=face*inversesqrt(max(1.e-23,dot(face,face)));
        surfaceUp=normal.y;
        c=cityLight(c,v+eye[3].xyz,normal,z);
      }
    #endif
    if(river>.001) {
      float z=axialDistance(vUv);
      vec3 v=mat3(eye)*viewPoint(vUv,z);
      float h=v.y/max(.01,length(v));
      float rose=smoothstep(36.,264.,z)*(1.-smoothstep(.053,.632,h));
      float mouth=exp2(-abs(h-.041)*14.);
      float layer=.057+.226*rose+.065*mouth;
      vec3 tint=mix(vec3(.145,.082,.174),vec3(.441,.124,.103),mouth*.721);
      float fog=layer*smoothstep(51.,183.,z)*(1.-smoothstep(.156,.592,max(c.r,c.b)));
      c=mix(c,tint,river*fog);
      float nearbank=(1.-smoothstep(53.,147.,z))*smoothstep(5.,38.,z);
      c*=1.-river*nearbank*.261*(1.-smoothstep(.091,.314,max(c.r,c.b)));
        // Shade the hull, the pilot and the water under the same span.
        // The mouth of the bascule opens as its projected deck shortens.
        vec3 w=eye[3].xyz+v;
        if(w.x>209.&&w.y<6.2&&z<182.) {
          float west=abs(w.x-268.);
          float tip=23.17*(1.-span.x);
          float metal=mix(1.,smoothstep(tip-3.91,tip+2.35,west),smoothstep(.01,.41,span.y));
          float fixedSpan=smoothstep(18.,21.,west);
          float steel=(1.-smoothstep(3.71,8.1,abs(w.z+86.)-1.32*fixedSpan))*
            (1.-smoothstep(2.36,4.082,w.y))*mix(.195,1.,metal);
          float north=(1.-smoothstep(2.923,7.614,abs(w.z+227.)))*
            (1.-smoothstep(3.11,4.68,w.y));
          float south=(1.-smoothstep(2.63,7.,abs(w.z-184.)))*
            (1.-smoothstep(4.12,5.81,w.y));
          float lift=max(steel,max(north,south));
          float shade=river*lift*(1.-smoothstep(106.,182.,z));
          float reflected=smoothstep(.084,.68,max(c.r,c.b));
          c*=1.-vec3(.632,.546,.324)*shade*(1.-reflected*.717);
          if(shade>.004 && w.y>.0 && w.y<2.46 && z<64.) {
            vec2 wall=vec2(w.z+.621*w.x,w.y+.214*w.x-.19*w.z);
            float wobble=texture2D(weather,wall*.139+vec2(-.06,.033)*seconds).r;
            float sweep=sin(w.z*4.57+w.x*1.251-w.y*5.47+seconds*1.72+7.4*wobble);
            float ripple=cos(w.z*2.13-w.x*4.23+w.y*1.92-seconds*2.23-4.3*wobble);
            float stripe=(1.-smoothstep(.063,.39,abs(sweep-ripple)))*
              smoothstep(.237,.767,wobble)*smoothstep(.05,.84,.53+.38*sweep);
            c+=vec3(.026,.039,.059)*stripe*shade*
              (1.-smoothstep(.41,2.46,w.y))*(1.-smoothstep(12.,64.,z));
          }
        }
    }
    #ifdef OPAL
      float toothSize=clamp(.00069/pitch.y,.93,2.414);
      float brush=.5;
      #ifdef GALLERY
        // The ballroom is beyond the Opal Room's colour treatment.
        // Its parquet still receives live heel and toe shadows.
        if(salon<=.001 && footCount>0){
          vec2 trace;
          c=wetStone(c,trace);
        }
      #endif
      if(salon+street>.001) {
        vec2 solesOnStreet;
        c=wetStone(c,solesOnStreet);
        vec2 paperUV=gl_FragCoord.xy/toothSize;
        brush=.52*paper(.216*paperUV)+.31*paper(.071*paperUV)+.17*paper(.023*paperUV);
        if(salon>.001)c=mix(c,negative(c,brush),salon);
        // Carry the footprint across the transition to the river light.
        if(street>.001)c=mix(c*(1.-solesOnStreet.x),boulevard(c,originalLight,brush,solesOnStreet,surfaceUp),street);
      }
    #endif
    vec3 bloom = texture2D(closeGlow,vUv).rgb * .100
               + texture2D(midGlow,vUv).rgb * .088
               + tap(softGlow, 4.5) * .076 + tap(longGlow, 10.5) * .054;
    vec2 v = (vUv-.5)*2.;
    float falloff = 1. - .087*smoothstep(.36,1.88,dot(v,v));
    #ifdef OPAL
      falloff*=1.-(salon*.169+street*.29)*smoothstep(.37,1.913,dot(v,v));
      bloom*=1.-salon*.261-street*.43;
      if(salon>.001) {
        float z=axialDistance(vUv);
        float distanceWash=survey(mat3(eye)*viewPoint(vUv,z))*smoothstep(16.,72.,z);
        vec3 spread=vec3(.317,.447,.68);
        bloom*=mix(vec3(1.),spread,distanceWash*salon*(1.-smoothstep(680.,950.,z)));
      }
    #endif
    #ifdef OPAL
      c=develop(c,bloom,falloff);
    #else
    c = (c + bloom * vec3(1.,.96,.95)) * falloff;
    // A short print shoulder protects champagne-coloured highlights.
    vec3 peak = max(vec3(0.), c - .69);
    c = min(c,vec3(.69)) + .31 * (1. - exp(-peak*3.22581));
    #endif
    c = sRGBTransferOETF(vec4(c,1.)).rgb;
    #ifdef OPAL
      if(salon+street>.001)c=mix(c,silverPrint(c,brush),salon+street*.89);
      if(any(greaterThanEqual(floatBitsToUint(abs(c)),uvec3(0x7f800000u))))c=vec3(.028,.041,.072);
    #endif
    float flicker = grain(gl_FragCoord.xy + frame * vec2(.57,.61));
    float tooth = grain(floor(gl_FragCoord.xy)*1.447);
    c += (flicker - .5)*(cinematic?.004:.009) + (tooth - .5)*(cinematic?.007:.010);
    float range=twin ? .092*log2(1.+max(.0,axialDistance(vUv))) : 1.;
    gl_FragColor = vec4(mix(c,vec3(.012,.028,.057),veil),range);
  }
`

export function createPrint(renderer, atmosphere) {
  const counter=art?createCounter(renderer):null
  const shades=art?createTableLight(renderer):null
  const steps=art?createFooting():null
  const hdr = renderer.extensions.has('EXT_color_buffer_float') ||
              renderer.extensions.has('EXT_color_buffer_half_float')
  const cars=art?createRoadShade(renderer,steps.uniforms):null
  const pendingMaps=[]
  const target = (depthBuffer) => new THREE.WebGLRenderTarget(1,1,{
    depthBuffer, type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType
  })
  const original = target(true)
  const reversed=reverseSceneDepth(renderer)
  original.depthTexture = new THREE.DepthTexture(1,1,reversed?THREE.FloatType:THREE.UnsignedIntType)
  // Depth 0 and depth 1 in metres. All consumers of the multisample
  // resolve share this pair, including halation and temporal reprojection.
  const lensRange={value:new THREE.Vector2()}
  const standards=art&&atmosphere?createStandards(renderer,atmosphere):null
  const sidelight=art&&atmosphere?createSidelight(atmosphere):null
  const crossings=art&&atmosphere?createCrossings(renderer,atmosphere,original.depthTexture,hdr,standards.uniforms,lensRange):null
  const levels = Array.from({ length: 4 }, () => target(false))
  const reduce = new THREE.ShaderMaterial({
    defines:art?{OPAL:1}:{},
    vertexShader, fragmentShader: reduceShader, depthTest: false,
    depthWrite: false, toneMapped: false,
    uniforms: {
      source: { value: null }, pixel: { value: new THREE.Vector2() },
      lampDepth:{value:original.depthTexture},lensRange,
      selectLights: { value: true }
    }
  })
  const finish = new THREE.ShaderMaterial({
    name:'Opal Room and loggia',
    defines:art?{OPAL:1,GALLERY:1}:{},
    vertexShader, fragmentShader: finishShader, depthTest: false,
    depthWrite: false, toneMapped: false,
    uniforms: {
      source: { value: original.texture },
      sceneDepth: { value:original.depthTexture },lensRange,
      principal:{value:new THREE.Vector2()},
      weather: { value:atmosphere?.noise??null },
      twin:{value:false},
      showFlow:atmosphere?.celebration?.showFlow??{value:new THREE.Vector3()},
      salon:{value:0},
      street:{value:0},
      lanterns:{value:crossings?.texture??null},
      spillMap:crossings?.spill??{value:null},
      raisedTrack:crossings?.track??{value:0},
      river:{value:0},
      span:{value:new THREE.Vector2(1,0)},
      ...(art?streetRadiance(pendingMaps):{}),
      ...(art?pavementAtlas(pendingMaps):{}),
      ...(art?loadInversion():{}),
      ...standards?.uniforms,
      ...sidelight?.uniforms,
      ...counter?.uniforms,
      ...shades?.uniforms,
      ...steps?.uniforms,
      ...cars?.uniforms,
      eye: { value:new THREE.Matrix4() },
      optics: { value:new THREE.Vector4() },
      seconds: { value:0 },
      ultra:{value:false},
      cinematic:{value:false},
      atmospheric: { value:!!atmosphere },
      closeGlow: { value: levels[0].texture },
      midGlow: { value: levels[1].texture },
      softGlow: { value: levels[2].texture },
      longGlow: { value: levels[3].texture },
      pitch: { value: new THREE.Vector2(1,1) },
      frame: { value: 0 }, veil: { value: 0 }
    }
  })
  // The hotel starts at 91 m. The last blended strip of street colour
  // ends at 21 m, well below it. Split at the neutral section of the lift
  // to avoid linking a single combined shader with both light transports.
  const streetFinish=art?new THREE.ShaderMaterial({
    name:'Street and river',
    defines:{OPAL:1}, uniforms:finish.uniforms,
    vertexShader,fragmentShader:finishShader,
    depthTest:false,depthWrite:false,toneMapped:false
  }):null
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -1,-1,0, 3,-1,0, -1,3,0
  ],3))
  const pass = new THREE.Mesh(geometry,reduce)
  pass.frustumCulled = false
  const flat = new THREE.Camera()
  const twin=art?makeResolve(renderer,vertexShader,original.depthTexture,finish):null
  let samples = 0

  function resize(width, height, antialias = true, highQuality=false, ultra=false, capture=false, cinematic=false) {
    const next = antialias ? Math.min(highQuality?4:2,renderer.capabilities.maxSamples) : 0
    if (samples !== next) {
      original.dispose()
      samples = original.samples = next
    }
    original.setSize(width,height)
    twin?.resize(width,height,antialias,ultra,cinematic&&hdr)
    finish.uniforms.ultra.value=ultra
    finish.uniforms.cinematic.value=cinematic
    crossings?.resize(width,height,ultra,capture||cinematic)
    standards?.resize(ultra,capture,cinematic)
    sidelight?.resize(ultra,cinematic,highQuality)
    counter?.resize(width,height,highQuality,ultra)
    finish.uniforms.atmospheric.value=!!atmosphere && antialias
    finish.uniforms.pitch.value.set(1/width,1/height)
    for (const level of levels) {
      width = Math.max(1,width>>1)
      height = Math.max(1,height>>1)
      level.setSize(width,height)
    }
  }

  function render(scene, camera, time, veil = 0, bridgeAngle = 0) {
    approachStreet(renderer,pendingMaps,camera.position.y,time)
    shades?.project(scene,camera)
    renderer.setRenderTarget(original)
    crossings?.observe(scene,camera)
    drawScene(renderer,scene,camera)
    let previous = original
    pass.material = reduce
    if(reversed)lensRange.value.set(camera.far,camera.near)
    else lensRange.value.set(camera.near,camera.far)
    for (const level of levels) {
      reduce.uniforms.source.value = previous.texture
      reduce.uniforms.pixel.value.set(1/previous.width,1/previous.height)
      reduce.uniforms.selectLights.value = previous === original
      renderer.setRenderTarget(level)
      renderer.render(pass,flat)
      previous = level
    }
    pass.material = finish
    const projection=camera.projectionMatrix.elements
    finish.uniforms.optics.value.set(1/projection[0],1/projection[5],camera.near,camera.far)
    finish.uniforms.principal.value.set(projection[8],projection[9])
    finish.uniforms.eye.value.copy(camera.matrixWorld)
    sidelight?.update(camera)
    if(art) {
      const {x,y,z}=camera.position,s=THREE.MathUtils.smoothstep
      finish.uniforms.salon.value=panoramaReach(camera.position)
      const outside=s(Math.hypot(x-48,z-48),8.,13.)
      const river=rivergate?s(x,175,223)*(1-s(y,12,46)):0
      finish.uniforms.river.value=river
      if(river>0)finish.uniforms.span.value.set(Math.cos(bridgeAngle),Math.sin(bridgeAngle))
      const overpass=(crossings?.track.value||0)*(1-s(Math.abs(x+24),7,16))*(1-s(Math.abs(z),165,212))
      const street=Math.max((1-s(y,4.5,17.)),.691*overpass*(1-s(y,14.,21.)))
      finish.uniforms.street.value=street*outside*(1-.811*river)
      if(finish.uniforms.street.value<=.001)standards?.reset()
      if(finish.uniforms.street.value>.001){
        standards?.project(scene,camera)
        crossings?.render(camera,scene)
      }
      if(y<71.)pass.material=streetFinish
      const ballroom=y>94&&y<105&&Math.abs(x-48)<19&&Math.abs(z+48)<19
      steps.update(camera,ballroom||finish.uniforms.salon.value+finish.uniforms.street.value>.001)
      cars.render(camera,finish.uniforms.street.value>.001)
    }
    counter?.reflect(scene,camera)
    finish.uniforms.seconds.value = time
    finish.uniforms.frame.value = Math.floor(time*19)%2048
    finish.uniforms.veil.value = veil
    renderer.setRenderTarget(twin?.output??null)
    renderer.render(pass,flat)
    if(twin?.output)twin.end(camera,time,pass,flat)
  }
  // Link programs in the same colour space and output type each pass uses.
  function prepare(scene,camera) {
    const prior=renderer.getRenderTarget()
    renderer.setRenderTarget(original)
    try { return drawScene(renderer,scene,camera,true) }
    finally { renderer.setRenderTarget(prior) }
  }
  function preparePasses(scene) {
    const prior=renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(levels[0])
      pass.material=reduce
      const low=renderer.compileAsync(pass,flat,scene)
      const table=shades?.prepare(flat)
      const warm=crossings?.prepare(scene,flat)
      const cast=cars?.prepare(scene)
      renderer.setRenderTarget(null)
      let lens
      if(twin){
        pass.material=twin.material
        lens=renderer.compileAsync(pass,flat,scene)
      }
      renderer.setRenderTarget(twin?.output??null)
      pass.material=finish
      const room=renderer.compileAsync(pass,flat,scene)
      let street
      if(streetFinish){
        pass.material=streetFinish
        street=renderer.compileAsync(pass,flat,scene)
        pass.material=finish
      }
      return Promise.all([low,table,warm,street,cast,lens,room])
    } finally { renderer.setRenderTarget(prior) }
  }
  function setCompany(people,city){
    steps?.setCompany(people,city)
    cars?.setCompany(people)
  }
  return { report:()=>({...standards?.report(),cinematic:finish.uniforms.cinematic.value,
    depth:reversed?'reverse-32f':'classic-24',
    ...twin?.report(), ...sidelight?.report()}), resize, render, prepare, preparePasses, setCompany, hdr, get samples(){ return samples } }
}
