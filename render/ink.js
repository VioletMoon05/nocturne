import * as THREE from 'three'
import { weather, ROOF_COVER } from './squall.js'
import { art, roles, parts } from './atelier.js'
import { workshop, WORKSHOP } from './patina.js'
import { makeBeads, VARNISH } from './varnish.js'
import { PORTRAIT } from './portraitLight.js'
import { makeExpression } from './eyes.js'
import { patrolLens, patrolLight } from './patrolLamp.js'
import { rivergate } from '../city/river.js'

// The colour arguments throughout the city are pigments in display space.
// Lighting is linear. Distance washes below are mixed on a square-root curve
// so a distant row of windows loses contrast before a nearby cornice does.
export const palette = Object.freeze({
  ink: 0x030a10, night: 0x081123, midnight: 0x0c152a, steel: 0x19284b,
  cobalt: 0x394d8b, violet: 0x533963, rouge: 0x812440, crimson: 0x830c15,
  brass: 0xae7044, gold: 0xfca260, warm: 0xffbd78, pearl: 0xffebc7,
  champagne: 0xffdf9c, ice: 0x8eaeff, moon: 0xe6f2ff,
})

export const HAZE_GLSL = /* glsl */ `
  // Analytic low-level fog. This exact function is used by the emissive
  // façades, small geometry, and the hand-built aerostat.
  vec3 haze(vec3 color, vec3 world, float glowWeight) {
    vec3 delta = world - cameraPosition;
    float d = length(delta);
    // Transmission stays at one through 16 m, and the shadow term only
    // starts at 18 m. Close surfaces can bypass the entire colour curve.
    if(d<=16.)return max(vec3(0.),color);
    float h = world.y;
    float mist = 1.0 - smoothstep(40., 124., h);
    float farCity = smoothstep(78., 640., d);
    float street = (1. - smoothstep(8., 61., cameraPosition.y));
    float west = smoothstep(-.28, .84, -delta.x / max(1., d));
    float ridge = smoothstep(26., 66., h) * (1. - smoothstep(72., 124., h));
    float band = .49 + .23*sin(world.x*.036 + world.z*.012 + h*.058)
                     + .19*sin(world.z*.048 - world.x*.022 + h*.011);
    float plume = clamp(.44 + .61*band, .25, 1.);
    float optical = max(0., d - 16.) * (.0040 + .0043*mist + .0002*street);
    optical *= 1. + .34*plume*mist;
    float aloft = smoothstep(98.,115.,cameraPosition.y);
    float down = aloft*(1.-smoothstep(132.,251.,d))*mist;
    optical *= 1.-.527*down;
    ${rivergate?'optical*=1.-.678*smoothstep(175.,222.,cameraPosition.x)*street*(1.-smoothstep(88.,230.,d));':''}
    float transmission = exp2(-optical);
    vec3 blue = mix(vec3(.092,.148,.298), vec3(.070,.102,.204),
                    smoothstep(82., 254., h));
    vec3 violet = mix(vec3(.174,.147,.300), vec3(.212,.138,.272), west);
    vec3 bank = mix(blue, violet, mist * (.48 + .38*plume));
    float neon = (.035 + .91*ridge + .19*west) * smoothstep(72., 231., d);
    neon *= mix(.43, 1., plume);
    bank += neon * vec3(.312,-.026,-.009);
    bank = mix(bank, vec3(.174,.170,.297) + west*vec3(.145,-.003,-.011),
               farCity * (.56 + .18*mist));
    bank += vec3(.046,.048,.071) * mist * plume;
    vec3 cirrus = mix(vec3(.107,.147,.231),vec3(.235,.204,.313),mist);
    cirrus += vec3(.111,.032,.021)*ridge*plume;
    float north = smoothstep(.78,.965,-delta.z / max(1.,d))
                * smoothstep(-.20,.24,-delta.x / max(1.,d));
    bank = mix(bank,vec3(.114,.143,.254) + plume*vec3(.069,.042,.094),
               north*(.35+.39*ridge));
    bank = mix(bank,cirrus,aloft*.77);
    float a = transmission * mix(1., exp2(-.28*optical), glowWeight);
    float shadow = (1.-smoothstep(.036,.23,max(color.b,color.r))) * smoothstep(18.,60.,d);
    vec3 night = color * mix(vec3(1.),vec3(.59,.79,.90),shadow);
    vec3 printColor = mix(bank, sqrt(max(night, vec3(0.))), a);
    return printColor*printColor;
  }
`

// Six key lights plus a quality-dependent set of nearby sources.
// The road, trim, wet paper, raindrops and occupants all see the same
// fixtures and the same fade when the camera passes a shop or turns.
const KEY_COUNT=6, LIGHT_COUNT=24
export const LAMP_BANK_GLSL = /* glsl */ `
  uniform vec4 nLight[${LIGHT_COUNT}];
  uniform vec3 nPower[${LIGHT_COUNT}];
  uniform int nLit;
`
export const ROAD_LIGHTS_GLSL = /* glsl */ `
  ${LAMP_BANK_GLSL}
  // The specular image lies on the eye-to-light ray after reflecting one
  // endpoint across the street. Longitudinal streaks spread along wet seams.
  vec3 roadLight(vec3 worldPos, vec2 along, vec2 across, float wetness, float shine) {
    vec3 result = vec3(0.);
    vec2 q = worldPos.xz;
    for (int i=0;i<nLit;++i) {
      vec3 lamp = nLight[i].xyz;
      vec3 L = lamp-worldPos;
      if(L.y<=.0)continue;
      float d2 = dot(L,L);
      float spot = max(0.,1.-d2*nLight[i].w);
      float incidence = clamp(L.y*inversesqrt(.001+d2),0.,1.);
      float above = smoothstep(1.11,3.54,lamp.y);
      vec2 foot = mix(cameraPosition.xz,lamp.xz,cameraPosition.y/max(.11,cameraPosition.y+lamp.y));
      vec2 delta = q-foot;
      vec2 spread = vec2(dot(delta,across),dot(delta,along));
      spread.x += (shine-1.)*.55;
      vec2 radius = mix(vec2(7.,.35),vec2(3.8,.069),above);
      float spec = 1. / (1. + dot(spread*spread,radius));
      vec3 pool = nPower[i] * (.046 + .104*incidence) * spot * spot;
      // Distant signs have their own resolved image in the street plate.
      // Keep these analytic cores at the sockets, especially in a low view.
      vec3 eye=lamp-cameraPosition;
      float local=1.-smoothstep(41.,294.,dot(eye,eye));
      vec3 reflection = nPower[i] * (.082 + .186*wetness) * spec*spec*local;
      result += (pool + reflection) * (.48 + .62*shine);
    }
    return result;
  }
`
const PAINT_GLSL = /* glsl */ `
  #ifdef INK_SCULPT
    uniform sampler2D nSculpt;
    varying vec2 nBindUV;
    // Rebuild the local tangent basis after skinning, including mirrored
    // UV islands. Reduce high frequency contrast as the sitter recedes.
    vec3 sculptDetail(vec3 p,vec3 n){
      vec2 uv=nBindUV;
      vec2 local=texture2D(nSculpt,uv).xy*2.-1.;
      vec3 a=cross(dFdy(p),n),b=cross(n,dFdx(p));
      vec3 t=a*dFdx(uv.x)+b*dFdy(uv.x),s=a*dFdx(uv.y)+b*dFdy(uv.y);
      float scale=inversesqrt(max(1.e-22,max(dot(t,t),dot(s,s))));
      float closeUp=1.-smoothstep(3.5,11.,distance(p,cameraPosition));
      return normalize(n+(t*local.x+s*local.y)*scale*closeUp*.46);
    }
  #endif
  #ifdef INK_SCAN
    uniform sampler2D nScan;
    uniform vec4 nScale;
    varying vec2 nSurvey;
    // Cotangent frame from the actual face UVs. Mirrored and bevelled
    // surfaces keep their own orientation without storing tangent arrays.
    vec3 sampledFinish(inout vec3 n,vec3 p){
      vec2 st=nSurvey*nScale.x;
      vec4 sampleData=texture2D(nScan,st);
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec2 du=dFdx(st),dv=dFdy(st);
      vec3 a=cross(dy,n),b=cross(n,dx);
      vec3 t=a*du.x+b*dv.x,s=a*du.y+b*dv.y;
      vec2 h=(sampleData.rg-vec2(.502))*nScale.y;
      float inv=inversesqrt(max(1.e-22,max(dot(t,t),dot(s,s))));
      n=normalize(n+(t*h.x+s*h.y)*inv);
      float tone=sampleData.b-.416;
      float finish=clamp(nScale.z+.76*(sampleData.a-.627)-tone*.16,.155,.91);
      return vec3(finish,clamp(1.+tone*nScale.w,.31,3.4),tone);
    }
  #endif
  uniform vec4 nPaint; // directional, contour, luminous, polished
  uniform vec4 nShow;
  uniform vec4 nSquall;
  uniform vec3 nGlow;
  ${LAMP_BANK_GLSL}
  varying vec3 nWorld;
  ${art?PORTRAIT:''}
  ${art?WORKSHOP:''}
  ${art?VARNISH:''}
  #ifdef INK_LIT
    ${ROOF_COVER}
    varying vec3 nFace;
    #ifdef INK_DANCE
      // The west window acts as one large cool source. Amber from the
      // tables is almost entirely grazing, leaving the shirt and the
      // negative space between the partners as the brightest details.
      vec3 foxtrot(vec3 p,vec3 color,vec3 n,vec3 v,float nv) {
        vec3 moon=normalize(vec3(-.56,.41,.74));
        vec3 rose=normalize(vec3(-.53,.344,-.796));
        float ice=smoothstep(.036,.775,dot(n,moon));
        float claret=smoothstep(.008,.77,dot(n,rose));
        float edge=1.-smoothstep(.043,.486,nv);
        float hairline=1.-smoothstep(.015,.207,nv);
        float pool=.13+.87*smoothstep(96.014,96.55,p.y);
        vec3 a=normalize(vec3(48.41,96.86,-45.91)-p);
        vec3 b=normalize(vec3(48.41,96.86,-50.09)-p);
        float warm=smoothstep(.47,.94,max(dot(n,a),dot(n,b)));
        #ifdef USE_MAP
          // The fitted costumes share an atlas with the faces and hands.
          // Separate the warm pigment from the shirt, hair and claret silk.
          float peach=smoothstep(.022,.137,color.r)*
            smoothstep(.13,.269,color.g/max(.009,color.r))*
            (1.-smoothstep(.73,.966,color.b/max(.009,color.r)));
          float face=smoothstep(97.17,97.43,p.y);
          float key=smoothstep(.39,.782,dot(n,normalize(vec3(.21,.83,-.46))));
          float plane=smoothstep(.37,.681,dot(n,normalize(vec3(-.57,.731,.353))));
          float sliver=1.-smoothstep(.065,.295,nv);
          float under=smoothstep(.107,.72,-n.y);
          float jaw=smoothstep(.023,.62,-n.y)*sliver;
          float roseLight=smoothstep(.16,.69,dot(n,normalize(vec3(-.332,.301,-.719))));
          // Keep the window side of each profile clear, with a little amber
          // bounced under the chin and a second blue edge on the nape.
          vec3 skin=color*vec3(.069,.053,.078)+vec3(.003,.0019,.0064);
          skin+=color*vec3(.14,.101,.061)*key*(.54+.46*face);
          skin+=color*vec3(.069,.035,.049)*warm;
          skin+=color*vec3(.058,.103,.173)*plane;
          skin*=1.-.413*under;
          skin+=vec3(.244,.071,.034)*sliver*roseLight*(.33+.67*face);
          skin+=vec3(.186,.062,.027)*jaw*face*(.52+.48*warm);
          skin+=vec3(.326,.174,.058)*(hairline+.186*sliver)*(.081+.84*key+.41*roseLight);
          skin+=vec3(.078,.091,.209)*ice*(.463*sliver+.38*hairline);
          // A broad chandelier over the couple and a warmer return from
          // the two shaded table lamps. Let the exchange of glances read
          // on a turn without losing the profile against the moon.
          vec3 chandelier=vec3(46.,101.901,-48.)-p;
          float radius=dot(chandelier,chandelier);
          float silk=.21+.79*smoothstep(-.31,.84,dot(n,normalize(chandelier)));
          float table=smoothstep(-.317,.926,max(dot(n,a),dot(n,b)));
          vec3 lift=color*vec3(.149,.093,.062)*silk;
          lift+=(.583*color+.046)*vec3(.203,.109,.064)*table;
          skin+=lift*(.374+.626*face)*(31./(16.+radius));
          skin*=.64+.36*smoothstep(.007,.223,color.r);
        #endif
        #ifdef INK_CARMINE
          // Long warm folds in the satin. A second, narrower highlight
          // runs along the hem during a turn and falls away when it rests.
          vec3 h=normalize(v+rose);
          float pleat=smoothstep(.48,.86,dot(n,h));
          float run=smoothstep(.855,.997,dot(n,h));
          float reverse=smoothstep(.66,.996,dot(n,normalize(v+moon)));
          float hem=1.-smoothstep(96.05,96.55,p.y);
          float cut=1.-smoothstep(.22,.83,n.y);
          float dye=.066+.105*warm+.140*ice+.31*claret+.16*pleat;
          vec3 fabric=color*dye+vec3(.0026,.00035,.0014);
          float top=smoothstep(.004,.128,color.r);
          fabric+=vec3(.082,.0021,.004)*top*(.53*pleat+.51*run);
          fabric+=vec3(.145,.021,.018)*run*top*(.26+.62*hem);
          fabric+=vec3(.031,.004,.015)*reverse*.72*top;
          fabric+=vec3(.142,.013,.014)*edge*claret*cut;
          fabric+=vec3(.032,.012,.026)*(edge+hairline)*ice;
          #ifdef USE_MAP
            float auburn=smoothstep(97.249,97.497,p.y)*(1.-smoothstep(.024,.186,color.r));
            vec3 hair=vec3(.0025,.0012,.0039)+color*vec3(.079,.036,.043);
            hair+=vec3(.143,.037,.012)*roseLight*(.41*sliver+.96*hairline+.052*key);
            hair+=vec3(.021,.046,.118)*ice*(.53*edge+.151*key);
            fabric=mix(fabric,hair,auburn);
            return mix(fabric,skin,peach);
          #endif
          return fabric;
        #else
          float dark=1.-smoothstep(.012,.084,max(color.r,color.b));
          float flesh=smoothstep(.006,.12,color.r-color.b)*smoothstep(.005,.041,color.g);
          float lustre=smoothstep(.067,.17,color.r)*smoothstep(.045,.14,color.g);
          float white=smoothstep(.053,.18,min(color.r,min(color.g,color.b)));
          vec3 tint=mix(vec3(.32,.44,.66),vec3(.099,.097,.123),1.-dark);
          tint+=vec3(.16,.18,.21)*white;
          tint+=vec3(.063,.033,.027)*warm;
          tint+=vec3(.043,.067,.124)*ice+vec3(.158,.049,.033)*claret;
          vec3 ink=color*tint;
          ink*=1.-.37*dark;
          ink+=vec3(.00045,.00061,.0014);
          float rise=smoothstep(.26,.813,n.y);
          float honey=smoothstep(.143,.694,dot(n,normalize(vec3(-.26,.82,-.49))));
          float curls=smoothstep(97.301,97.661,p.y);
          // The overhead shades catch the nap of the jacket. Keep the gold
          // on the rolled edge of the sleeve and the seam behind the collar.
          float coat=dark*smoothstep(96.82,97.23,p.y)*(1.-smoothstep(97.57,97.73,p.y));
          float roll=smoothstep(.12,.829,n.y)*(1.-smoothstep(.04,.316,nv));
          float shade=smoothstep(.09,.859,dot(n,normalize(vec3(-.29,.924,.245))));
          ink+=vec3(.033,.059,.127)*ice*(edge*.51+hairline*.62+.062);
          ink+=vec3(.132,.050,.034)*claret*(edge*.41+hairline*.91+.04);
          ink+=vec3(.104,.048,.023)*honey*(.045+.141*rise*dark+.112*edge+.23*curls*edge)*(1.-.57*coat);
          ink+=vec3(.153,.080,.029)*coat*roll*(.48+.48*shade+.29*honey);
          ink+=vec3(.169,.059,.028)*flesh*warm*(edge+.032);
          ink+=vec3(.26,.127,.048)*lustre*warm*edge;
          ink+=vec3(.022,.018,.031)*lustre*pow(max(dot(n,normalize(v+moon)),.0),14.);
          #ifdef USE_MAP
            ink+=vec3(.163,.062,.021)*sliver*roseLight*face*(.21+.64*key);
            return mix(ink,skin,peach)*(.68+.32*pool);
          #endif
          return ink*(.68+.32*pool);
        #endif
      }
    #endif
    #ifdef INK_KEYTOP
      uniform sampler2D handPrint;
      uniform float handWeight;
      float handShadow(vec3 world) {
        if(handWeight<=.0)return .0;
        // Read the projection at each actual height, including the black
        // keys and the tips of keys that are half way through their stroke.
        vec2 p=world.zx+vec2(.328,.412)*(world.y-96.882);
        vec2 scale=vec2(.625,2.50);
        vec2 uv=(p+vec2(5.551,7.093))*scale+.5;
        vec2 penumbra=scale*.0049;
        vec2 x=vec2(penumbra.x,0.),y=vec2(0.,penumbra.y);
        vec2 a=(x+y)*.8,b=(x-y)*.8;
        float shape=.20*texture2D(handPrint,uv).r+
          .12*(texture2D(handPrint,uv+x).r+texture2D(handPrint,uv-x).r+
               texture2D(handPrint,uv+y).r+texture2D(handPrint,uv-y).r)+
          .08*(texture2D(handPrint,uv+a).r+texture2D(handPrint,uv-a).r+
               texture2D(handPrint,uv+b).r+texture2D(handPrint,uv-b).r);
        return handWeight*shape;
      }
    #endif
    #ifdef INK_LACQUER
      // Find the first shopfront in the reflected direction on each
      // street axis. At a crossroads, fade the row where there is a gap.
      vec3 lacquer(vec3 p,vec3 ray,float cosine,vec3 dye,vec3 base,vec3 n) {
        vec2 pos=p.xz*sign(ray.xz);
        vec2 span=48.*ceil((pos+13.)/48.)-13.-pos;
        vec2 depth=span/max(vec2(.001),abs(ray.xz));
        vec2 hits=p.zx+ray.zx*depth;
        vec2 gap=abs(mod(hits+24.,48.)-24.);
        vec2 valid=(1.-smoothstep(vec2(11.4),vec2(14.3),gap))
                   *(1.-smoothstep(vec2(24.),vec2(59.),depth));
        bool east=depth.x+41.*valid.y<depth.y+41.*valid.x;
        float distanceToWall=clamp(east?depth.x:depth.y,4.,52.);
        float wall=east?valid.x:valid.y;
        float across=east?p.z+ray.z*distanceToWall:p.x+ray.x*distanceToWall;
        float height=p.y+ray.y*distanceToWall;
        vec2 tile=vec2(across*.313,(height-.18)*.243);
        vec2 cell=abs(fract(tile)-.5);
        vec2 aa=fwidth(tile);
        vec2 pane=1.-smoothstep(vec2(.292,.261),vec2(.352,.354)+aa,cell);
        float glaze=1.-smoothstep(.56,.647,nPaint.x);
        float nickel=smoothstep(.063,.308,dye.g)*smoothstep(-.028,.063,dye.b-dye.g)
                    *(1.-smoothstep(.504,.789,dye.r))*(1.-glaze);
        float fresnel=1.-cosine;
        fresnel*=fresnel;
        float sharp=1.-smoothstep(.102,.746,length(aa));
        #ifdef INK_WET
          // A slightly softer edge on enamel than on polished nickel.
          float satin=(1.-nickel)*(1.-.82*glaze);
          vec2 soft=1.-smoothstep(vec2(.224,.209),vec2(.417,.416)+aa,cell);
          pane=mix(pane,soft,.68*satin);
        #endif
        float sash=smoothstep(.006,.029+aa.x,cell.x);
        float hot=smoothstep(.31,.82,sin(11.3*floor(tile.x)+72.4*floor(tile.y)));
        float shop=smoothstep(.18,1.38,height)*(1.-smoothstep(2.62,3.48,height));
        vec3 windows=mix(vec3(.018,.033,.071),vec3(.388,.176,.059),hot);
        #ifdef INK_WET
          float shade=1.-.132*smoothstep(.103,.328,cell.y);
          float shadeLine=1.-smoothstep(.003,.022+aa.y,abs(cell.y-.174));
          windows*=mix(1.,shade*(1.-shadeLine*.53),sharp);
        #endif
        windows*=pane.x*pane.y*(.25+.75*sash)*sharp;
        windows+=shop*vec3(.031,.026,.024);
        // The cornice and the lamp strip cast long, narrow highlights
        // across the bonnet, with a second dark edge on rolled nickel.
        float lintel=1.-smoothstep(.058,.159+4.*aa.y,abs(height-3.16));
        float stripe=1.-smoothstep(.012,.055,abs(ray.y-.064));
        float band=1.-smoothstep(.018,.146,abs(ray.y-.283));
        float sky=smoothstep(.074,.803,ray.y);
        float floorGlow=1.-smoothstep(.107,.55,abs(ray.y+.133));
        #ifdef INK_WET
          // A long source seen in dark enamel has a continuous soft body,
          // and a much narrower reflection of the glass. The shuttered
          // bays alternate with rows of bright theatre windows.
          float ceiling=smoothstep(.091,.617,ray.y);
          float upright=smoothstep(-.13,.79,n.y);
          float gilding=smoothstep(.51,.94,dye.r)*smoothstep(.181,.621,dye.g)
                       *(1.-smoothstep(.301,.71,dye.b));
          float metal=max(nickel,.483*gilding);
          float side=1.-smoothstep(.27,.497,cell.x);
          vec3 light=windows*(.621+.932*shop);
          light+=shop*vec3(.163,.079,.024)*pane.x*sharp;
          light+=vec3(.738,.358,.099)*lintel*sharp*(.397+.782*side);
          light*=wall*(1.-.29*sky);
          // Low blue strips are interrupted by architecture. The bright
          // horizontal seam on the plating reflects the open ends of the block.
          float gapLight=1.-.837*wall;
          float skyBand=(.151+.849*gapLight)*ceiling;
          float seam=stripe*(.283+.717*gapLight);
          float soot=.5+.5*ray.y;
          vec3 copper=vec3(.147,.038,.016);
          vec3 cobalt=vec3(.046,.112,.231);
          vec3 ceilingLight=cobalt*(.568*skyBand+.732*seam)+copper*floorGlow*(.087+.282*fresnel);
          vec3 reflection=light+ceilingLight;
          float view=.139+.582*fresnel+.283*glaze;
          vec3 color=base*mix(vec3(.832,.812,.861),vec3(.725,.719,.754),upright);
          color+=reflection*view;
          vec3 plating=vec3(.008,.012,.024)+vec3(.091,.146,.239)*soot;
          plating+=vec3(.207,.25,.332)*(skyBand+.72*band);
          plating+=vec3(.463,.509,.622)*(.631*seam+.369*stripe);
          plating+=vec3(.318,.156,.061)*floorGlow+light*.774;
          plating*=mix(vec3(1.),vec3(1.614,1.078,.364),gilding);
          return mix(color,plating+.158*base,metal);
        #else
        vec3 picture=(windows+lintel*sharp*vec3(.596,.258,.066))*wall*(1.-.82*sky);
        picture+=vec3(.061,.105,.206)*(.42*sky+stripe*.79);
        picture+=vec3(.126,.033,.027)*floorGlow*(.036+.212*fresnel);
        vec3 silver=vec3(.021,.028,.052)+vec3(.179,.251,.39)*sky;
        silver+=vec3(.427,.512,.681)*stripe+vec3(.276,.335,.468)*band
               +vec3(.331,.136,.046)*floorGlow;
        base*=1.-.643*nickel;
        base+=nickel*silver;
        return base+picture*(.229+.657*fresnel+.39*glaze+.373*nickel);
        #endif
      }
    #endif
    vec3 wash(vec3 p, vec3 color) {
      vec3 v = normalize(cameraPosition - p);
      vec3 n = normalize(nFace);
      #ifdef INK_SCULPT
        n=sculptDetail(p,n);
      #endif
      #ifdef DOUBLE_SIDED
        if (!gl_FrontFacing) n = -n;
      #endif
      #ifdef INK_FINISH
        float alloy=smoothstep(.158,.529,nPaint.w);
        float nap=step(.722,nPaint.x)*(1.-step(.014,nPaint.w));
        #ifdef INK_SCAN
          vec3 marks=sampledFinish(n,p);
        #else
          vec3 marks=toolMarks(n,p,alloy,nap);
        #endif
        // Integrate unresolved variation into the lobe width in GGX's
        // squared-alpha space. Thin mouldings and engraved metal can
        // otherwise flash a white pixel at every subpixel camera step.
        vec3 slope=fwidth(n);
        float variance=min(.087,.141*dot(slope,slope));
        float alpha=marks.x*marks.x;
        float roughness=sqrt(sqrt(alpha*alpha+variance));
        color*=marks.y;
      #endif
      float nv = clamp(dot(n,v), 0., 1.);
      #ifdef INK_DANCE
        return foxtrot(p,color,n,v,nv);
      #endif
      #ifdef INK_BROOCH
        // A clasp or earring uses only the reflected bar light. The
        // expressions and colour separations belong to the portrait.
        return enamel(color,n,v);
      #elif defined(OPAL) && !defined(INK_COMPANY)
        vec3 study=portraitLight(p,color,n,v,nv);
        if(study.r>=.0)return study;
      #endif
      vec3 key = vec3(.422,.712,-.562);
      float k = dot(n,key);
      float up = smoothstep(.24,.74,n.y);
      float indoor = smoothstep(94.,96.,p.y)*(1.-smoothstep(104.,106.,p.y))
                   * smoothstep(-2.,.7,p.z)*(1.-smoothstep(12.,14.,p.z))
                   * (1.-smoothstep(12.,14.,abs(p.x)));
      vec3 ambient = vec3(.25,.30,.47) + .17*smoothstep(-.15,.12,k)
                    + vec3(.37,.45,.57)*smoothstep(.39,.66,k) + .25*up;
      ambient *= 1. - .41*indoor;
      #ifdef INK_PORTRAIT
        ambient = vec3(.113,.129,.261) + vec3(.10,.13,.19)*smoothstep(.38,.62,k)
                + vec3(.154,.16,.19)*up;
        ambient += (1.-smoothstep(1.,20.,p.y))*vec3(.21,.225,.254);
      #endif
      #ifdef INK_FINISH
        // At night the skyline is a broad cool source. Exposed stone is
        // brightest along the coping. Inside a recess the light is softer.
        float streetShade=1.-smoothstep(6.,29.,p.y);
        vec3 moonlight=normalize(vec3(.139,.394,-.908));
        float skyward=smoothstep(-.52,.919,n.y);
        float coolEdge=smoothstep(-.303,.859,dot(moonlight,n));
        float mass=1.-smoothstep(0.,.691,length(color));
        float tarnish=smoothstep(.006,.184,color.r-color.b*.94);
        float openSky=(1.-.881*indoor)*(1.-streetShade*.714);
        vec3 ambientKey=vec3(.121,.147,.226)+vec3(.24,.26,.372)*skyward;
        ambientKey+=vec3(.215,.293,.477)*coolEdge*(.387+.613*openSky);
        ambientKey+=vec3(.183,.071,.028)*smoothstep(.063,.731,-n.y)*(.72-.38*mass);
        ambient=mix(ambient,ambientKey,.544+.318*streetShade);
        ambient*=1.-.216*nap;
      #endif
      vec3 pigment = color * mix(vec3(1.), ambient, nPaint.x);
      #ifdef INK_INSTRUMENT
        // The lacquered brass reflects the west window, the red upholstery
        // and a line of blue sky above the parapet. Keep the broad planes dark.
        vec3 mirror = reflect(-v,n);
        float streak = 1. - smoothstep(.012,.094,abs(mirror.x+.37));
        float skyline = 1. - smoothstep(.012,.072,abs(mirror.y-.136));
        float sash = 1. - smoothstep(.012,.098,abs(mirror.z-.47));
        float polished = smoothstep(.008,.052,color.r);
        pigment *= vec3(.314,.297,.471);
        pigment += vec3(.216,.012,.029)*streak*(.33+.54*abs(n.y))*polished;
        pigment += vec3(.031,.046,.136)*skyline*polished;
        pigment += vec3(.147,.116,.063)*sash*smoothstep(-.48,.08,mirror.y)*polished;
      #endif
      // A very narrow blue line follows the moon-facing edge. The lip of
      // polished metal flashes as the view moves along it.
      float graze = 1. - smoothstep(.035,.245,nv);
      float faceLight = smoothstep(-.28,.48,k);
      vec3 rimColor = mix(vec3(.098,.007,.017), vec3(.040,.061,.181), faceLight);
      float line = (.44 + .56*smoothstep(-.32,.36,n.y))*graze;
      #ifdef INK_FINISH
        float sheen=.194+.372*alloy+.22*nap;
        pigment+=nPaint.y*rimColor*line*sheen;
      #else
        pigment += nPaint.y * rimColor * line;
      #endif
      #ifdef INK_PORTRAIT
        float cut = smoothstep(.51,.965,k)*(.063+graze*.71+.15*up);
        pigment += nPaint.y*vec3(.022,.041,.109)*cut;
        pigment += vec3(.002,.003,.007)*(.47+.53*nv)*(1.-smoothstep(2.,20.,p.y));
        // Crimson bounce from the velvet at the end of the bar. A narrow
        // band traces the shoulders, the outer curl of the hair and the hem.
        float lounge = indoor*smoothstep(4.,6.5,p.x)*(1.-smoothstep(8.1,9.53,p.x));
        vec3 shoulder = vec3(-.824,.368,.426);
        float red = smoothstep(.28,.79,dot(n,shoulder));
        float glancing = 1. - smoothstep(.14,.51,nv);
        pigment += vec3(.271,.010,.014)*red*lounge*(.086+.73*glancing);
        float silk = smoothstep(.016,.078,color.r - 3.2*max(color.b,color.g));
        pigment *= 1. + silk*lounge*vec3(.81,.12,.12);
        // A single cut of pendant light on each side of the counter. The
        // closer lamp traces the jaw and wrist and catches the crest of a
        // curl without turning the whole dress or the shaded cheek orange.
        float bar=indoor*smoothstep(6.4,7.27,p.x)*(1.-smoothstep(10.,10.74,p.x))
                   *smoothstep(2.39,3.06,p.z)*(1.-smoothstep(6.64,7.39,p.z));
        float barFill=1.;
        if(bar>0.) {
          float farSide=smoothstep(8.25,8.94,p.x);
          vec3 pendant=normalize(vec3(8.65,98.56,4.6+1.8*farSide)-p);
          float tilt=dot(n,pendant);
          float accent=smoothstep(.43,.83,tilt);
          float ridge=smoothstep(.74,.94,tilt);
          float skin=smoothstep(.007,.042,color.g);
          float highlight=.15*accent+.83*ridge*(.56+.44*glancing);
          float gloss=(glancing+.31*ridge)*up*smoothstep(.51,.83,tilt);
          // Indigo planes remain in shadow between the two pools of
          // pendant light. Let the narrow red rim survive on the sleeve.
          float shade=bar*(1.-accent)*(1.-.83*glancing);
          barFill=1.-bar*(.69-.35*accent);
          pigment*=1.-shade*vec3(.792,.661,.32);
          pigment+=bar*highlight*mix(vec3(.013,.013,.023),vec3(.46,.264,.157),skin);
          pigment+=bar*silk*accent*vec3(.153,.004,.002);
          pigment+=bar*gloss*vec3(.172,.101,.066);
          float curl=farSide*smoothstep(97.36,97.57,p.y)*skin;
          pigment+=bar*curl*accent*(.16+glancing*.52)*vec3(.44,.237,.082);
        }
        float stage = (1.-smoothstep(-8.8,-3.75,p.z))*smoothstep(92.,96.,p.y);
        pigment += stage * (.028 + glancing*.72) *
          mix(vec3(.184,.006,.018),vec3(.041,.015,.149),smoothstep(-.59,.55,n.x));
      #else
        pigment += nPaint.y * vec3(.009,.013,.038) * smoothstep(.74,.82,k);
      #endif
      vec3 refl = reflect(-v,n);
      float glint = smoothstep(.957,.991,dot(refl,key));
      float horizon = (1. - smoothstep(.018,.071,abs(refl.y - .038)))
                    * smoothstep(.47,.82,nPaint.w);
      #ifdef INK_FINISH
        vec3 bronze=mix(vec3(.842,.912,1.),vec3(1.178,.679,.302),tarnish);
        float fresnel=pow(1.-nv,4.);
        float polishWeight=mix(.036,.368,alloy)+fresnel*(.132+.461*alloy);
        vec3 canopy=skyLight(refl,roughness);
        // Brass and the darker oxides absorb different wavelengths. Keep
        // the tarnish hue and the actual base metal in reflected lamps.
        float value=max(max(color.r,color.g),color.b);
        float oxide=(1.-smoothstep(.042,.29,value))*alloy;
        vec3 baseMetal=sqrt(clamp((color+.009)/(value+.009),vec3(.0),vec3(1.)));
        vec3 specularColor=mix(vec3(.936,.942,.981),mix(bronze,baseMetal,.43),alloy);
        specularColor*=mix(.816,1.,alloy)*(1.-.315*oxide);
        polishWeight*=mix(.84,1.15,alloy)*(1.-.338*oxide);
        pigment+=canopy*specularColor*polishWeight*(.164+.836*openSky);
        #ifdef INK_SCAN
          // Pale mineral seams and the worn lips of castings lift out of
          // the blue-black material even in a deep pool of shade.
          float reveal=max(marks.z-.093,0.)*.61;
          pigment+=mix(vec3(.049,.058,.08),specularColor*.057,alloy)
            *reveal*(.41+.79*skyward+.47*coolEdge)*(1.-nap*.84);
          pigment*=mix(.88,1.19,smoothstep(.18,.71,marks.y-.54));
        #endif
        pigment+=horizon*specularColor*vec3(.024,.017,.031)*alloy*.278;
        pigment+=vec3(.003,.008,.019)*fresnel*nap;
        float natural=polish(v,moonlight,dot(n,moonlight),nv,roughness);
        pigment+=vec3(.034,.051,.11)*natural*polishWeight*openSky;
      #else
        #ifdef INK_WET
          // Celestial light is a broad veil inside the city. The small
          // white cores belong to actual lamps, which move in reflection.
          float upperLight=smoothstep(-.32,.973,refl.y);
          pigment+=nPaint.w*vec3(.009,.021,.058)*(upperLight+.26*glint);
          #ifdef INK_BODY
            pigment*=mix(vec3(.572,.61,.689),vec3(1.),nPanel.w);
          #endif
        #else
        pigment += nPaint.w * (vec3(.42,.48,.77)*glint
                + vec3(.043,.029,.060)*horizon + vec3(.014,.021,.042)*up);
        #endif
      #endif
      #ifdef INK_LACQUER
        vec3 enamel=lacquer(p,refl,nv,color,pigment,n);
        #ifdef INK_BODY
          pigment=mix(pigment,enamel,.126+.874*nPanel.w);
        #else
          pigment=enamel;
        #endif
        #ifdef INK_WET
          // Curved chrome may turn through much of the environment inside
          // one pixel. Keep its broad sheen, attenuate the unresolved pin.
          vec3 raySpan=fwidth(refl);
          float definition=1.-smoothstep(.0016,.054,dot(raySpan,raySpan));
          float clarity=nPanel.w*(.137+.863*definition);
          waterFinish(p,n,v,nv,refl,pigment);
        #endif
      #endif
      #ifdef INK_DECK
        // A long, low row of windows sweeps over the polished gunwale. The
        // wood beneath remains warm even when the hull rolls into shadow.
        vec2 axis=normalize(refl.xz+vec2(.0001));
        vec2 bank=p.xz+axis*max(10.,min(48.,abs(268.-p.x)+13.));
        vec2 windowCoord=vec2((bank.x+bank.y*.71)*.248,refl.y*8.46);
        vec2 mask=abs(fract(windowCoord)-.5),aa=fwidth(windowCoord);
        float panes=(1.-smoothstep(.21,.37+aa.x,mask.x))*(1.-smoothstep(.21,.37+aa.y,mask.y));
        panes*=smoothstep(.06,.66,sin(dot(floor(windowCoord),vec2(7.72,18.117))));
        panes*=1.-smoothstep(.43,1.09,length(aa));
        float belt=1.-smoothstep(.05,.43,abs(refl.y-.138));
        float lip=1.-smoothstep(.009,.061,abs(refl.y-.088));
        float blue=1.-smoothstep(.022,.074,abs(refl.y-.39));
        float side=smoothstep(.02,.81,n.y);
        float angle=1.-nv;
        float edge=.154+.846*angle*angle;
        float copper=smoothstep(.006,.094,color.r-color.b);
        pigment*=mix(vec3(.82,.83,.92),vec3(.645,.431,.376),copper);
        pigment+=vec3(.071,.013,.004)*side*copper*(.36+.61*nv);
        pigment+=vec3(.48,.19,.064)*panes*belt*edge;
        pigment+=vec3(.146,.077,.048)*lip*edge;
        pigment+=vec3(.104,.172,.331)*(blue*.65+.26*smoothstep(.14,.47,refl.y))*edge;
        float flash=pow(max(0.,dot(refl,normalize(vec3(.175,.268,-1.)))),212.);
        pigment+=vec3(.45,.61,.96)*flash*(.14+.86*edge);
      #endif
      #if defined(OPAL) && defined(INK_PORTRAIT)
        vec4 localSource=vec4(-.26,.267,.194,.0);
        vec3 sourceDye=vec3(.0);
      #endif
      if (distance(p, cameraPosition) < 70.) {
        vec3 bounce = vec3(0.);
        vec3 spec = vec3(0.);
        for (int i=0; i<nLit; i++) {
          vec3 L = nLight[i].xyz - p;
          float dd = max(.0001, dot(L,L));
          float range2=dd*nLight[i].w;
          // Direct images in polished metal and wet paint stay visible
          // outside the lamp's pool of diffuse light.
          #ifdef INK_WET
            if(range2>=7.30)continue;
          #elif defined(INK_FINISH)
            if(range2>=1. && (range2>=5.33 || alloy<.118))continue;
          #else
            if(range2>=1.)continue;
          #endif
          float fall=max(0.,1.-range2);
          vec3 l = L * inversesqrt(dd);
          float incident = dot(n,l);
          vec3 flux = nPower[i] * fall * fall;
          #if defined(OPAL) && defined(INK_PORTRAIT)
            float intensity=dot(flux,vec3(.541,.371,.088));
            localSource+=vec4(l,1.)*intensity;
            sourceDye+=flux;
          #endif
          #ifdef INK_PORTRAIT
            float terminator = smoothstep(.478,.70,incident);
            bounce = max(bounce,flux*(.022 + .036*max(0.,incident) + .69*terminator));
          #elif defined(INK_FINISH)
            // The exposed metal gives less diffuse return than stone.
            bounce+=flux*(.021+(.632-.246*alloy)*max(.0,incident));
          #else
            bounce += flux * (.021 + .16*max(0.,incident) + .51*smoothstep(.37,.82,incident));
          #endif
          #ifdef INK_WET
            // A reflected bulb stays visible farther out than its pool on
            // the ground. Keep the centre sharp and shape the surrounding
            // area by angular distance so the reflections roll with the car.
            float spread=max(0.,1.-.137*dd*nLight[i].w);
            float angle=max(.0,1.-dot(refl,l));
            float cone=.0055/(.0055+angle);
            float clear=clarity*clamp(.438+2.22*incident,.291,1.);
            float satin=cone*(.291+.263*graze);
            float core=cone*cone;
            float glass=core*core*(.928+.434*graze);
            spec+=nPower[i]*(spread*spread*clear*(satin+glass));
          #else
          float pin = smoothstep(.963,.999,dot(refl,l));
          #ifdef INK_PORTRAIT
            pin *= .17 + graze*.53;
          #endif
          #ifdef INK_FINISH
            float glimmer=polish(v,l,incident,nv,roughness);
            float grazing=smoothstep(-.14,.491,incident)*fresnel;
            float finishPower=.103+alloy*.474+fresnel*.316;
            // Let one wide reflection travel across adjoining panels
            // while keeping the source core below white clipping.
            float gloss=1.-smoothstep(.41,.77,roughness);
            float lobeWidth=.006+.087*roughness*roughness+.019/(.341+dd);
            float miss=max(.0,1.-dot(refl,l));
            float streak=lobeWidth/(lobeWidth+miss);
            float halo=streak*streak*smoothstep(-.022,.353,incident);
            float wide=1.-smoothstep(.28,5.33,range2);
            float stripe=wide*halo*alloy*(.078+.124*gloss)/(.971+.011*dd);
            float core=glimmer/(1.+.396*glimmer);
            spec+=specularColor*(flux*(core*finishPower+grazing*nPaint.y*(.072+.061*alloy))+nPower[i]*stripe);
          #else
            spec += flux * (pin * (.037*nPaint.x + .54*nPaint.w)
                  + graze * nPaint.y * (.042 + .16*smoothstep(.08,.58,incident)));
          #endif
          #endif
        }
        #ifdef INK_WET
          bounce*=.708;
        #endif
        #ifdef INK_INSTRUMENT
          bounce *= vec3(.137,.124,.236);
          spec *= vec3(.68,.55,.65);
        #endif
        #ifdef INK_PORTRAIT
          bounce *= barFill;
        #endif
        pigment += nPaint.x * bounce * (color*1.49 + vec3(.008,.004,.005));
        pigment += spec;
      }
      #if defined(OPAL) && defined(INK_PORTRAIT)
        pigment=coatLight(p,color,n,v,nv,pigment,localSource,sourceDye);
      #endif
      #ifdef INK_KEYTOP
        pigment*=1.-vec3(.73,.78,.55)*handShadow(p);
      #endif
      #ifdef INK_CELEBRANT
        // A narrow line of honey along the satin and the crown of a hat.
        // The blue edge on the opposite side picks up the skyline.
        vec3 source=normalize(vec3(-.836,.547,.416));
        float satin=smoothstep(.016,.087,color.r-2.24*max(color.g,color.b));
        float pool=smoothstep(.37,1.54,p.y-96.);
        float velvet=smoothstep(.2,.87,dot(n,vec3(-.42,.86,-.34)));
        float selvedge=(1.-smoothstep(.04,.389,nv))*
                       smoothstep(-.43,.79,dot(n,source));
        pigment *= vec3(.58,.52,.54)+vec3(.37,.327,.215)*velvet;
        pigment += vec3(.162,.004,.011)*satin*(.20+velvet)*(.47+.72*pool);
        pigment += vec3(.89,.464,.143)*selvedge*(.07+.42*pool);
        pigment += vec3(.271,.123,.054)*pool*(.09+.36*graze)*velvet;
        pigment += vec3(.044,.031,.071)*smoothstep(.38,.84,k)*.14;
        vec3 glass=normalize(vec3(92.1,97.912,p.z< -4.?-6.78:-1.548)-p);
        float cheek=smoothstep(.2,.775,dot(n,glass))*smoothstep(97.27,97.537,p.y);
        float warmSkin=smoothstep(.027,.117,color.g);
        pigment+=vec3(.226,.129,.061)*cheek*(.64*warmSkin+.069);
      #endif
      #ifdef INK_VESSEL
        // Curved nickel and the gunwale pick up narrow bars from the
        // quayside. Leave a dark band between sky and the reflected flames.
        float rake=abs(refl.y-.114);
        float band=1.-smoothstep(.033,.281,rake);
        float wire=1.-smoothstep(.003,.052,rake);
        float tangent=1.-smoothstep(.02,.279,nv);
        float rise=smoothstep(.296,.864,n.y);
        float cable=1.-smoothstep(.018,.14,abs(refl.y-.431));
        float stroke=pow(max(.0,dot(refl,normalize(vec3(.251,.396,-1.)))),93.);
        float tile=(refl.x+.378*refl.z)*24.+p.z*.033;
        float seam=abs(fract(tile)-.5);
        float corridor=1.-smoothstep(.081,.279+min(.45,fwidth(tile)),seam);
        float gold=band*(.131+.819*corridor)+.639*wire;
        #ifdef INK_DECK
          pigment*=vec3(.873,.622,.491);
          pigment+=vec3(.074,.021,.004)*rise*smoothstep(.076,.44,color.r);
          pigment+=vec3(.132,.046,.014)*gold*(.38+.43*tangent);
          pigment+=vec3(.042,.064,.142)*cable*(.13+.76*tangent);
        #else
          float polished=smoothstep(.313,.731,nPaint.w);
          vec3 brass=vec3(.014,.012,.029)+color*vec3(.064,.047,.054);
          brass+=color*vec3(.181,.119,.046)*rise;
          brass+=vec3(.216,.129,.059)*(gold*.926+tangent*.76);
          brass+=vec3(.097,.142,.268)*cable;
          brass+=vec3(.602,.736,.968)*stroke;
          brass+=vec3(.496,.249,.079)*wire*(.1+.67*corridor);
          float hide=1.-smoothstep(.417,.526,nPaint.w);
          vec3 leather=pigment*mix(vec3(.593,.482,.469),vec3(.383,.42,.437),hide);
          leather+=vec3(.021,.005,.004)*rise;
          leather+=vec3(.044,.024,.016)*tangent*gold;
          pigment=mix(leather,brass,polished);
        #endif
      #endif
      if(nShow.w>.0001 && p.y>67.) {
        vec3 lightRay=normalize(nShow.xyz-p);
        float beam=smoothstep(-.13,.69,dot(n,lightRay));
        float accent=1.-smoothstep(.038,.34,nv);
        float edge=smoothstep(-.42,.27,dot(n,lightRay))*accent;
        float exposure=nShow.w*(1.-indoor*.832)*smoothstep(67.,96.,p.y);
        float flash=smoothstep(.914,.994,dot(refl,lightRay));
        vec3 shine=(.082*beam+.037)*color+.012*beam+
                   vec3(.137*edge*nPaint.y+.47*flash*nPaint.w);
        #ifdef INK_CELEBRANT
          float skin=smoothstep(.023,.087,color.g);
          float spill=smoothstep(-.86,.036,dot(n,lightRay));
          shine+=edge*.641+beam*(.063+color*.56);
          shine+=vec3(.277,.157,.093)*skin*(.097+.62*spill)*pool;
          shine+=vec3(.038,.062,.116)*spill*(.19+.33*up);
        #endif
        pigment+=nGlow*exposure*shine;
      }
      if(nSquall.y>.001){
        vec3 rayFlash=normalize(vec3(nSquall.z,1.16,nSquall.w));
        float faceLight=max(0.,dot(n,rayFlash));
        float rimFlash=pow(max(.0,dot(refl,rayFlash)),13.);
        float shade=max(.89*indoor,roofCover(p));
        pigment+=vec3(.48,.67,1.)*nSquall.y*(1.-shade)*(.22+.78*smoothstep(.0,38.,p.y))*
          ((color+.045)*(.25+faceLight)+nPaint.w*rimFlash*.51);
      }
      return pigment;
    }
  #endif
  vec3 paint(vec3 color) {
    #ifdef INK_LIT
      color = wash(nWorld, color);
    #endif
    #ifdef ahTilt
      color+=ahCornea*(vec3(.76,.79,.88)+min(vec3(.57),color));
    #endif
    return haze(color * (1. + .34*nPaint.z), nWorld, nPaint.z);
  }
`

function paintMaterial(material, param, uniforms, lacquer, portrait, instrument, keytop, dance, carmine) {
  const lit = param.x !== 0 || param.y !== 0 || param.w !== 0 || lacquer || portrait || dance
  if (lit) {
    material.defines = { ...material.defines, INK_LIT: 1 }
    if (art && !lacquer && !portrait && !dance && !instrument && !keytop && !carmine)
      material.defines.INK_FINISH=1
    if (lacquer) material.defines.INK_LACQUER=1
    if (art && (lacquer==='coach' || lacquer==='window')) {
      material.defines.INK_WET=1
      if(lacquer==='coach') {
        material.defines.INK_BODY=1
        // The motorbus uses the same enamel on its separate outer shell.
        material.defaultAttributeValues={nDry:[0]}
      }
    }
    if (portrait) material.defines.INK_PORTRAIT=1
    if (instrument) material.defines.INK_INSTRUMENT=1
    if (keytop) material.defines.INK_KEYTOP=1
    if (dance) material.defines.INK_DANCE=1
    if (carmine) material.defines.INK_CARMINE=1
  }
  material.customProgramCacheKey = () => lit ? 'nocturne:ink' : 'nocturne:wash'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms, { nPaint: { value: param } })
    shader.vertexShader = /* glsl */ `
      varying vec3 nWorld;
      #ifdef INK_SCULPT
        varying vec2 nBindUV;
      #endif
      #ifdef INK_SCAN
        varying vec2 nSurvey;
      #endif
      #ifdef INK_LIT
        varying vec3 nFace;
      #endif
      #ifdef INK_FINISH
        varying vec2 nFibre;
      #endif
      #ifdef INK_WET
        varying vec4 nPanel;
        varying vec3 nPanelAxis;
        #ifdef INK_BODY
          attribute float nDry;
        #endif
      #endif
    ` + shader.vertexShader
      .replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )',
               '#if defined( INK_LIT ) || defined( USE_ENVMAP ) || defined( USE_SKINNING )')
      .replace('#include <project_vertex>', /* glsl */ `
        #include <project_vertex>
        nWorld = cameraPosition + mvPosition.xyz * mat3(viewMatrix);
        #ifdef INK_SCULPT
          nBindUV=uv;
        #endif
        #ifdef INK_SCAN
          nSurvey=uv;
        #endif
        #ifdef INK_LIT
          nFace = normalize(transformedNormal * mat3(viewMatrix));
        #endif
        #ifdef INK_WET
          nPanel=vec4(position,1.);
          nPanelAxis=normal;
          #ifdef INK_BODY
            nPanel.w-=nDry;
            #ifndef USE_INSTANCING
              // The driver sees the underside of the same roof and door
              // skins used outside. Keep the bonnet beyond the windscreen wet.
              vec3 observer=-modelViewMatrix[3].xyz*mat3(modelViewMatrix);
              bool cabin=all(lessThan(abs(observer-vec3(0.,1.27,-.21)),vec3(.678,.324,.951)));
              if(cabin)nPanel.w*=smoothstep(.76,.847,position.z);
            #endif
          #endif
        #endif
        #ifdef INK_FINISH
          nFibre=vec2(position.x-.531*position.y-.469*position.z,.856*position.y-.892*position.z);
        #endif
      `)
    shader.fragmentShader = HAZE_GLSL + PAINT_GLSL + shader.fragmentShader
      .replace('#include <opaque_fragment>', /* glsl */ `
        outgoingLight = paint(outgoingLight);
        #include <opaque_fragment>
      `)
  }
}

export function createInk() {
  const materials = new Map()
  const lights = []
  const positions = Array.from({ length: LIGHT_COUNT }, () => new THREE.Vector4(0,0,0,1))
  const powers = Array.from({ length: LIGHT_COUNT }, () => new THREE.Color(0))
  const uniforms = { nBeads:art?makeBeads():{value:null},nScuff:art?workshop():{value:null},nLight: { value: positions }, nPower: { value: powers },
    nLit:{value:KEY_COUNT},nDoorIndex:{value:null},nDoorImage:{value:null},nSquall:weather,
    nShow:{value:new THREE.Vector4(0,0,0,0)},nGlow:{value:new THREE.Color(0)} }
  const expressions=new Map()
  let midnight
  function celebrate(clock) {
    midnight=clock
    uniforms.nGlow.value=clock.glow
  }

  function ink(hex = 0xffffff, opts = {}) {
    const { lit = 0, rim = 0, emissive = 0, metal = 0, lacquer = false, portrait = false,
      instrument = false, keytop = false, dance = false, carmine = false, celebrant=false,
      portraitRole='',portraitPart='',portraitSeat=0,deck=false,vessel=false,scan,profile,sculpt,...basic } = opts
    // Replace textures *before* stringifying. A replacer runs after
    // Texture.toJSON, which would eagerly encode a canvas as a data URL.
    const token = {}
    for (const [k,v] of Object.entries(opts)) token[k]=v?.isTexture?v.uuid:v
    const key = JSON.stringify([hex,token])
    if (materials.has(key)) return materials.get(key)
    const material = new THREE.MeshBasicMaterial({
      color: hex, toneMapped: false, fog: false, ...basic
    })
    let paint=uniforms
    if(art&&scan) {
      material.userData.veins=scan
      material.defines={...material.defines,INK_SCAN:1}
      paint={...uniforms,nScan:{value:scan},nScale:{value:new THREE.Vector4(...profile)}}
    }
    const subject=art&&(portrait||instrument)&&!dance&&!celebrant
    if(subject) {
      const sitter={value:new THREE.Vector2(roles[portraitRole]||(portraitRole?6:0),parts[portraitPart]||0)}
      paint={...paint,sitter}
      material.defines={...material.defines,OPAL:1}
      if(portraitPart==='metal')material.defines.INK_BROOCH=1
      if(basic.map&&basic.vertexColors&&sitter.value.x>4)material.defines.INK_COMPANY=1
    }
    if(sculpt) {
      paint={...paint,nSculpt:{value:sculpt}}
      material.defines={...material.defines,INK_SCULPT:1}
    }
    if(keytop) {
      const shadow=material.userData.handShadow={handPrint:{value:null},handWeight:{value:0}}
      paint={...uniforms,...shadow}
    }
    paintMaterial(material, new THREE.Vector4(deck&&!lit ? .72 : +lit,+rim,+emissive,+metal), paint, lacquer, portrait, instrument,keytop,dance,carmine)
    if(deck)material.defines={...material.defines,INK_DECK:1}
    if(deck||vessel)material.defines={...material.defines,INK_VESSEL:1}
    if(art&&portrait&&portraitRole&&basic.map) {
      // A conversation has one performance per sitter. Their skin maps,
      // shaders, and the remaining public wardrobe stay shared.
      const seat=portraitSeat ? portraitRole+'#'+portraitSeat : portraitRole
      if(!expressions.has(seat))expressions.set(seat,makeExpression(portraitRole))
      const performance=expressions.get(seat)
      if(performance) {
        material.userData.expression=performance
        const setup=material.onBeforeCompile
        material.customProgramCacheKey=()=> 'nocturne:expression:'+(performance.program||portraitRole)
        material.onBeforeCompile=shader=>{
          setup(shader)
          Object.assign(shader.uniforms,performance.uniforms)
          if(material.defines.INK_COMPANY)shader.vertexShader=shader.vertexShader.replace(
            '#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=cheekNormal(objectNormal,position*1000.);')
          shader.vertexShader=performance.vertex+'\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\ntransformed=expression(transformed);')
          // The cloth and its colour share the same cut and UV seams.
          const uv='#include <uv_pars_fragment>'
          shader.fragmentShader=uv+'\n'+performance.fragment+'\n'+shader.fragmentShader.replace(uv,'').replace(
            'outgoingLight = paint(outgoingLight);','outgoingLight = paint(expressionColor(outgoingLight));')
        }
      }
    }
    if(celebrant)material.defines={...material.defines,INK_CELEBRANT:1}
    materials.set(key, material)
    return material
  }

  const near = new Array(LIGHT_COUNT+1)
  const score = new Float32Array(LIGHT_COUNT+1)
  const active = new Array(KEY_COUNT).fill(null)
  const envelope = new Float32Array(KEY_COUNT)
  const prior = new THREE.Vector3(Infinity,0,0)
  function update(camera,dt=0,time=0) {
    for(const actor of expressions.values())actor?.update(time)
    if(midnight) {
      const p=midnight.origin
      uniforms.nShow.value.set(p.x,p.y,p.z,midnight.energy)
    }
    const eye = camera.position
    const mode=camera.userData??{}
    const limit=!art?KEY_COUNT:mode.cinematic?LIGHT_COUNT:mode.ultra?16:mode.reflectionSize>=896?10:KEY_COUNT
    const movement=prior.distanceToSquared(eye)
    const cut = !dt || movement>6.25
    // At walking speed give the six-light mode a gentler handoff.
    // Keep faster response on board a vehicle or during a camera move.
    const driving=limit>KEY_COUNT||cut?1:THREE.MathUtils.smoothstep(movement/(dt*dt),16,81)
    const fadeOut=dt*(4.6+3.8*driving),fadeIn=dt*(5.3+1.4*driving)
    prior.copy(eye)
    score.fill(Infinity)
    near.fill(null)
    for (const l of lights) {
      if (l.strength === 0 || !(l.radius>0&&l.radius<=128)) continue
      const dx = eye.x - l.x, dy = eye.y - l.y, dz = eye.z - l.z
      const d = (dx*dx + dy*dy + dz*dz) / Math.max(2,l.radius)
      if (!(d<score[limit])) continue
      let i = limit
      while (i > 0 && d < score[i-1]) {
        score[i] = score[i-1]
        near[i] = near[i-1]
        --i
      }
      score[i] = d
      near[i] = l
    }
    // Street poles and shop lamps can swap rank while the camera hardly
    // moves. Fade the outgoing reflection before assigning the vacant slot.
    for (let i=0;i<KEY_COUNT;i++) {
      if (cut) {
        active[i]=near[i]
        envelope[i]=1
      } else {
        const rank=near.indexOf(active[i])
        if (rank<0 || rank>=KEY_COUNT) {
          envelope[i]=Math.max(0,envelope[i]-fadeOut)
          if (envelope[i]===0)active[i]=null
        } else envelope[i]=Math.min(1,envelope[i]+fadeIn)
      }
    }
    for (let i = 0; i < KEY_COUNT; ++i) {
      if (!active[i]) {
        for(let j=0;j<KEY_COUNT;j++){
          const candidate=near[j]
          if (candidate && !active.includes(candidate)) {
            active[i]=candidate
            envelope[i]=Math.min(1,fadeIn)
            break
          }
        }
      }
      const l = active[i]
      if (!l || l.radius<=0) {
        powers[i].setRGB(0,0,0)
        continue
      }
      positions[i].set(l.x,l.y,l.z,1 / (l.radius*l.radius))
      const u=envelope[i]
      powers[i].set(l.color ?? palette.warm).multiplyScalar((l.strength??1)*u*u*(3-2*u))
    }
    // A key crossing a slot boundary used to go completely dark before
    // its successor could appear. Carry the missing fraction on the wider
    // bank while the key fades. Distance alone governs the falloff, so a
    // pan cannot relight the same window or the back of a passing coat.
    let next=KEY_COUNT
    const cutoff=score[limit]
    if(limit>KEY_COUNT)for(let i=0;i<limit&&near[i];i++){
      const l=near[i],slot=active.indexOf(l)
      const duty=slot<0?0:THREE.MathUtils.smoothstep(envelope[slot],0,1)
      if(duty>=1)continue
      // Hold full intensity throughout a lamp's real pool, regardless of
      // rank. A high mast still covers a street corner when its source
      // is much farther from the camera than the nearest shop lights.
      const d2=score[i]*Math.max(2,l.radius)-l.radius*l.radius
      const range=1-THREE.MathUtils.smoothstep(d2,39,547)
      const edge=1-THREE.MathUtils.smoothstep(score[i]/Math.max(.001,cutoff),.49,1)
      const horizon=1-.376*THREE.MathUtils.smoothstep(d2,21,159)
      const fill=(1-duty)*horizon*range*range*edge
      if(fill<.001)continue
      // A retiring key can be outside the list on a very fast turn.
      // Merge its fill into that slot instead of duplicating the source.
      if(slot>=0)powers[slot].set(l.color??palette.warm).multiplyScalar((l.strength??1)*(duty+fill))
      else if(next<limit){
        positions[next].set(l.x,l.y,l.z,1/(l.radius*l.radius))
        powers[next++].set(l.color??palette.warm).multiplyScalar((l.strength??1)*fill)
      }
    }
    for(let i=next;i<uniforms.nLit.value;i++)powers[i].setRGB(0,0,0)
    uniforms.nLit.value=next
  }

  // Link the variants that the asynchronous costumes will use while their
  // textures are decoding. Material keys are independent of the UV image
  // and bone matrices. A single triangle supplies the position and normal
  // declarations used by the program key without submitting a draw.
  function warmWardrobe() {
    if(!art)return null
    const group=new THREE.Group()
    const map=new THREE.Texture()
    map.colorSpace=THREE.SRGBColorSpace
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3))
    function skin(role,props) {
      const cloth=ink(0xffffff,{map,portrait:true,portraitRole:role,lit:1,
        rim:.73,side:THREE.DoubleSide,...props})
      const sample=new THREE.SkinnedMesh(geometry,cloth)
      group.add(sample)
      return sample
    }
    // The player's relief map changes the program even if the rest of
    // his uniform set is identical to the other concert attire.
    skin('hero',{sculpt:map})
    skin('sax')
    const extras=new THREE.InstancedMesh(geometry,ink(0xffffff,{lit:1,rim:.7,portrait:true,
      vertexColors:true,side:THREE.DoubleSide}),1)
    extras.setColorAt(0,new THREE.Color(0xffffff))
    group.add(extras)
    // The stage costume is also used while the principal's atlas decodes.
    skin('sax',{map:null,vertexColors:true})
    skin('salon',{vertexColors:true})
    // A passing umbrella can occlude the player. foreground.js softens
    // it with constant-alpha blending, which changes Three's OPAQUE
    // program key. It hangs from a wrist as an ordinary, unskinned mesh.
    const parcel=ink(0xffffff,{lit:1,rim:.83,portrait:true,vertexColors:true,
      side:THREE.DoubleSide,blending:THREE.CustomBlending})
    group.add(new THREE.Mesh(geometry,parcel))
    // Officers and their rotating lamp enter the scene only after the
    // first dispatch. Link these while the city is still being built.
    const officer=skin('porter',{vertexColors:true,portraitSeat:'patrol'})
    patrolLight(officer.material)
    officer.name='Dispatch • rehearsal'
    group.add(new THREE.Mesh(geometry,patrolLens(ink)))
    // Both dance costumes carry tangent-space sculpt maps. Compile their
    // actual keys here, while the shared bronze and city shaders link.
    skin('sentinel',{dance:true,sculpt:map})
    skin('carmine',{dance:true,carmine:true,sculpt:map})
    const gem=ink(0xffffff,{vertexColors:true,portrait:true,portraitRole:'lady',
      portraitPart:'metal',lit:1,rim:.73,metal:.83,side:THREE.DoubleSide})
    group.add(new THREE.Mesh(geometry,gem))
    const sax=ink(0xffffff,{lit:.65,rim:.64,metal:.92,instrument:true,vertexColors:true,side:THREE.DoubleSide})
    group.add(new THREE.Mesh(geometry,sax))
    return group
  }
  ink.lightUniforms = uniforms
  ink.danceShadow = { value:null }
  return { ink, palette, lights, update, materials, celebrate, warmWardrobe }
}
