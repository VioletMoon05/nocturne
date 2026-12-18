import { FALL, afterRain } from '../render/afterRain.js'
import { stormRain, weather } from '../render/squall.js'
import { FLOOR_AIR } from '../render/strata.js'
import { riverX, riverRadius } from './river.js'
import * as THREE from 'three'
import {drawScene} from '../render/sceneDepth.js'
import { HAZE_GLSL, ROAD_LIGHTS_GLSL } from '../render/ink.js'
import { Draft, rounded, random, BLUE } from './draft.js'
import { AXES, WALK, eachTerminus } from './navigation.js'
import { terminalPaving } from './terminalPlan.js'
import { aggregate, mineral } from './roadGrit.js'
import { passingFeet } from './rainFoot.js'
import { dressEdge } from './roadCut.js'
import { layApron, apronUniforms, apronGLSL } from './aprons.js'
import { paving, pavingMaps, pavingPaint } from './flagstones.js'
import { pavingScans, petrography, stoneGrain, wetCourse, stoneFace } from './pavingScans.js'

const SEED=/* glsl */ `
  float hash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
`

const vertexShader=/* glsl */`
  uniform mat4 mirror;
  varying vec3 world;
  varying vec4 projection;
  varying float curb;
  void main() {
    world=position;
    curb=normal.y;
    // The walk is higher than the mirror camera's road plane. Aim the
    // reflected ray lower by the height of the stone, so the sign above
    // the opposite shop breaks at the step instead of sliding across it.
    projection=mirror*vec4(position.x,-.74*position.y,position.z,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`

const fragmentShader=/* glsl */`
  ${FLOOR_AIR}
  ${HAZE_GLSL}
  ${ROAD_LIGHTS_GLSL}
  uniform sampler2D reflection;
  uniform sampler2D marks;
  uniform float wet;
  uniform vec4 nSquall;
  uniform bool polished;
  uniform float clock;
  varying vec3 world;
  varying vec4 projection;
  varying float curb;
  float stroke(float d,float width,float fuzz) {
    return 1.-smoothstep(width-fuzz,width+fuzz,d);
  }
  ${FALL}
  ${SEED}
  ${apronGLSL}
  #ifdef STREET_PATINA
    ${petrography}
  #endif
  // The camera sees each bead for less than a second. A sharp
  // first wave races across the water, followed by a low second
  // crest and a few short glints from spray near the impact.
  vec3 strikeDrop(vec2 coord,vec2 site,float phase,float grain,float width){
    float age=phase/.793;
    if(age>1.)return vec3(.0);
    vec2 delta=coord-site;
    float r=length(delta);
    float spread=age*(.364-.142*age);
    float gap=r-spread+.0047*grain;
    float width0=.004+.009*age+width;
    float q=gap/width0,q2=q+2.75;
    float primary=exp2(-q*q);
    float echo=exp2(-q2*q2);
    float slope=q*primary+.46*q2*echo;
    float rise=smoothstep(.0,.049,age);
    float fall=1.-smoothstep(.064,.94,age);
    float pulse=.774*rise*fall*min(1.,.012/width0);
    float flash=(1.-smoothstep(.0,.128,age))*(1.-smoothstep(.002,.029+width,r));
    vec2 wave=delta/max(.007,r)*slope*pulse;
    return vec3(wave,(primary+.391*echo)*pulse+flash);
  }
  vec2 trafficPair(float along,float crossroad,float orientation) {
    float lane=mod(crossroad,48.)-24.;
    float offset=abs(lane);
    if(offset>7.5)return vec2(0.);
    float run=sign(lane)*orientation;
    float row=floor(crossroad/48.)*45.+run+orientation*18.41;
    float speed=4.21+hash(vec2(row,2.584))*6.628;
    float gap=34.+hash(vec2(row,5.128))*45.;
    float car=mod(along-run*clock*speed+row*4.814,gap)-gap*.5;
    float lateral=offset-3.171;
    float mask=smoothstep(.15,1.39,offset)*(1.-smoothstep(5.614,7.46,offset));
    float front=1./(1.+lateral*lateral*1.12+car*car*.32);
    float tail=1./(1.+lateral*lateral*1.12+(car+run*4.6)*(car+run*4.6)*.51);
    return mask*vec2(front,tail);
  }
  void main() {
    vec2 p=world.xz;
    vec2 k=abs(mod(p+24.,48.)-24.);
    float strip=max(k.x,k.y);
    vec3 apron=apronEdgeInfo(p,k);
    float rimDistance=apron.x;
    float edge=abs(rimDistance);
    bool sidewalk=world.y>.02;
    bool tram=abs(world.z-24.)<7.;
    vec2 up=normalize(cameraPosition-world).xz;
    float h=distance(world,cameraPosition);
    float close=1.-smoothstep(22.,84.,h);
    float graze=1.-abs(normalize(cameraPosition-world).y);
    vec2 tangent=normalize(up+vec2(.001));
    vec2 across=vec2(-tangent.y,tangent.x);
    vec4 gravel=texture2D(marks,p*.0726);
    vec3 patches=texture2D(marks,p*.00263).rgb;
    vec4 wetness=texture2D(marks,p*.0153);
    vec4 grit=texture2D(marks,p*.866);
    float tide=.61*patches.x+.23*wetness.x+.16*gravel.z;
    float puddle=smoothstep(.346,.582,tide);
    float lip=1.-smoothstep(.004,.036,abs(tide-.502));
    float curbWidth=clamp(fwidth(rimDistance),.00053,.135);
    float lineWidth=max(.00053,fwidth(p.y));
    float foot=stroke(edge,.214,curbWidth);
    float seam=0.;
    vec3 paint=vec3(.007,.010,.029);
    float gloss=.42;
    float stone=0.;
    float rails=0.,stoneRim=0.,laneWeight=0.;
    vec2 pixel=fwidth(p);
    vec2 slab=vec2(.0),slabSize=vec2(1.545,1.097);
    float outward=1.;
    bool crosswise=k.x>k.y;
    if(sidewalk) {
      // Set the stretcher course along each frontage. The bond turns
      // through a mitre at the corner and stops at the separate coping.
      vec2 home=floor((p+24.)/48.);
      vec2 loc=p-48.*home;
      vec2 run=crosswise?loc.yx:loc;
      outward=run.y<.0?-1.:1.;
      float face=hash(home+vec2(crosswise?3.5:1.5,outward));
      bool yard=home.x==-1.&&abs(p.x+24.)<13.;
      bool avenue=abs(p.y-24.)<12.;
      slabSize=yard?vec2(.803,.511):avenue?vec2(1.371,.891):
         face>.53?vec2(1.126,.728):vec2(1.583,1.041);
      slab=vec2(run.x,abs(run.y)-13.012)/slabSize;
      slab.x+=.5*mod(floor(slab.y),2.);
      vec2 cell=abs(fract(slab+.5)-.5)*slabSize;
      vec2 path=crosswise?pixel.yx:pixel;
      vec2 joints=smoothstep(vec2(.006),vec2(.013)+.673*path,cell);
      float mitre=1.-smoothstep(.008,.019+.486*(pixel.x+pixel.y),abs(k.x-k.y));
      seam=max(mitre,1.-min(joints.x,joints.y))*smoothstep(.341,.387,rimDistance);
      stone=hash(floor(slab)+14.719*face);
      paint=(yard?vec3(.017,.023,.041):vec3(.026,.029,.054))*(.632+.714*stone);
      paint*=mix(1.,.36,seam*close);
      paint+=foot*vec3(.013,.016,.025);
      paint*=.47+.53*curb;
      gloss=.263+.331*puddle;
    } else {
      float track=abs(abs(world.z-24.)-3.3);
      float railDistance=abs(track-.7175);
      float lane=1.-smoothstep(.94,.992,track);
      vec2 size=vec2(.271,.156);
      vec2 grid=p/size;
      grid.x+=.5*mod(floor(grid.y),2.);
      grid+=(gravel.gb-.5)*.049+.027*(grit.rb-.5);
      stone=hash(floor(grid));
      float sets=tram?lane:0.;
      laneWeight=sets;
      if(sets>.0){
        // Rounded setts with an eroded shoulder and a darker gap at the
        // foot. The stagger in alternate rows never enters the screen
        // derivative, so the transverse joints stay put during a turn.
        vec2 d=(fract(grid)-.5)*size;
        float r=.013+.016*stone;
        vec2 q=abs(d)-.5*size+r;
        vec2 outside=max(q,.0);
        float inset=r-length(outside)-min(max(q.x,q.y),.0);
        float width=clamp(.47*max(pixel.x,pixel.y),.001,.057);
        float cut=.0049+.0031*stone+.0076*(gravel.w-.5);
        float gap=1.-smoothstep(cut-width,cut+width,inset);
        float lip=smoothstep(cut-.003-width,cut+.005+width,inset)*
          (1.-smoothstep(cut+.006,cut+.022+width,inset));
        vec2 face=sign(d)*outside/max(.004,length(outside));
        float key=dot(face,.523*tangent+vec2(.413,-.386));
        float fade=sets*close*(1.-smoothstep(.022,.057,width));
        stoneRim=fade*lip*key;
        paint+=sets*vec3(.019,.016,.018)*(.352+stone*1.172);
        seam=gap*fade;
        paint*=1.-.739*seam;
      }
      float edgeMark=stroke(abs(edge-.236),.022,curbWidth);
      paint+=edgeMark*vec3(.022,.029,.041);
      paint*=1.-.39*foot;
      if (tram) {
        float broad=stroke(railDistance,.089,lineWidth);
        float rail=stroke(railDistance,.045,lineWidth);
        float flange=stroke(abs(railDistance-.067),.019,lineWidth);
        paint*=1.-broad*.67;
        paint+=vec3(.061,.057,.076)*rail;
        paint+=vec3(.133,.106,.091)*stroke(abs(railDistance-.042),.009,lineWidth);
        paint*=1.-.94*flange;
        rails=rail;
      }
      gloss=.193+.528*puddle+.34*rails;
    }
    // Use the same relief for the waterline, blur, reflection strength
    // and rain impacts. The projecting aggregate dries before the joints.
    float nearWet=0.,water=0.,damp=0.,lake=0.,aa=.01,contact=.0;
    vec4 etch=vec4(.5);
    vec2 slope=vec2(.0),swell=vec2(.0);
    float spray=.0;
    float wheelFilm=.0,bead=.0;
    #ifdef STREET_PATINA
    vec4 strata=vec4(.0);
    vec3 edgeRadiance=vec3(.0);
    float survey=.0;
    vec3 stepX=dFdx(world),stepY=dFdy(world);
    nearWet=(1.-smoothstep(11.,31.,h))*(1.-smoothstep(10.,18.,cameraPosition.y));
    nearWet*=1.-smoothstep(155.,161.,p.x);
    if(nearWet>0.&&max(abs(p.x),abs(p.y))<181.) {
      vec2 uv=curb<.5?vec2(min(k.x,k.y),world.y*1.85):p;
      vec2 warp=.048*(wetness.yz-.5)+.473*(patches.xy-.5);
      etch=texture2D(hollows,mat2(.829,.559,-.559,.829)*(uv+warp)*.1973);
      slope=mat2(.829,-.559,.559,.829)*(etch.ag-.5)*vec2(1.,1.12);
      float edgeDistance=rimDistance;
      float drain=1.-smoothstep(.035,.47,abs(edgeDistance+.24));
      float lark=abs(world.x+24.);
      float shelter=1.-smoothstep(2.997,4.422,lark);
      float drips=1.-smoothstep(.04,.697,abs(lark-3.735));
      lake=etch.r-.557+.631*(tide-.5)+.041*(wetness.b-.5)+.066*(gravel.g-.5);
      lake+=.041*(stone-.5)+.093*drain+.073*drips-.082*shelter-.156*rails;
      if(sidewalk)lake-=.028;
      // Rutting under repeated traffic traps two shallow ribbons of water.
      // Keep tram setts, stops and the open centre of junctions clear.
      if(!sidewalk && laneWeight<1.) {
        float wander=.093*sin(.262*(crosswise?p.y:p.x))+.181*(wetness.r-.5);
        float wheel=abs(abs(24.-strip-3.172-wander)-.794);
        float scar=wheel+.051*(gravel.r-.5)+.016*(grit.g-.5);
        float lane=(1.-laneWeight)*(1.-smoothstep(10.,18.,min(k.x,k.y)));
        wheelFilm=lane*(1.-smoothstep(.074,.234,scar))*nearWet;
        lake+=wheelFilm*.101;
      }
      aa=clamp(.53*fwidth(lake),.004,.058);
      water=smoothstep(-aa-.024,aa+.031,lake);
      damp=smoothstep(-.209,.041,lake);
      // The surface tension rim catches light on the side facing the
      // nearest street lamp. It disappears as the waterline goes subpixel.
      float grazing=clamp(dot(slope,normalize(stoneLamp.xz-p+vec2(.001)))*2.4,.0,1.);
      bead=(1.-smoothstep(.003,.019+aa,abs(lake)))*
        (1.-smoothstep(.009,.05,aa))*grazing*nearWet*curb;
      contact=nearWet*(1.-.96*rails)*curb;
      float rough=sidewalk?.129:.091;
      float mirror=sidewalk?.762:.896;
      gloss=mix(gloss,mix(rough+.174*damp,mirror,water),contact);
      gloss*=1.-.336*wheelFilm;
      paint*=1.-.22*wheelFilm;
      ${stoneGrain}
      puddle=mix(puddle,.587*water+.214*damp+.199*puddle,contact);
      // Each drop deflects the same four reflection rays. Tilt the wave
      // towards the eye on one half of the ring and away on the other.
      if(h<10.&&water>.05&&curb>.5){
        float open=smoothstep(.628,.976,texture2D(canopy,p/384.+.5).r);
        vec2 hit=p*.802;
        vec2 cell=floor(hit);
        float width=clamp(.476*max(fwidth(p.x),fwidth(p.y)),.001,.026);
        float seed=hash(cell);
        float fall=rainPhase(seed,clock);
        vec2 aim=rainCentre(seed,floor(fall));
        float dt=fract(fall)/(.179+.196*seed);
        vec3 ring=strikeDrop(fract(hit),aim,dt,gravel.r-.5,width);
        if(h<7.) {
          seed=hash(cell+vec2(31.,-71.));
          fall=rainPhase(seed,clock);
          aim=rainCentre(seed,floor(fall));
          dt=fract(fall)/(.179+.196*seed);
          ring+=strikeDrop(fract(hit),aim,dt,gravel.g-.5,width)*(.683-.683*smoothstep(4.,7.,h));
          if(h<5.&&polished){
            seed=hash(cell+vec2(62.,-142.));
            fall=rainPhase(seed,clock);
            aim=rainCentre(seed,floor(fall));
            dt=fract(fall)/(.179+.196*seed);
            ring+=strikeDrop(fract(hit),aim,dt,gravel.b-.5,width)*.52*(1.-smoothstep(3.,5.,h));
          }
        }
        float lift=water*(1.-smoothstep(6.,10.,h))*open;
        swell=ring.xy*(lift*3.16);
        float glint=clamp(.61+dot(ring.xy,tangent)*3.62,.137,1.1);
        spray=ring.z*lift*glint*(.673+.777*grit.w);
      }
    }
    #endif
    vec2 l=abs(k-vec2(12.10,16.04));
    vec2 ll=abs(k.yx-vec2(12.10,16.04));
    vec2 lamp=length(l)<length(ll) ? l : ll;
    float warm=1.-smoothstep(1.1,6.6,length(lamp));
    float wash=1.-smoothstep(.41,3.4,strip-13.);
    float shimmer=.26+.81*gravel.y+.57*grit.b;
    float storefront=1.-smoothstep(.1,2.1,abs(fract(min(k.x,k.y)/3.016)-.5)*5.31);
    float saffron=1.-smoothstep(1.541,7.47,abs(strip-13.));
    float rose=pow(patches.z,3.)*(.67+.33*wetness.x);
    paint*=.74+.26*shimmer;
    paint+=vec3(.096,.047,.019)*warm*warm*shimmer;
    paint+=vec3(.113,.044,.014)*wash*shimmer;
    paint+=vec3(.102,.031,.008)*saffron*storefront*puddle*shimmer;
    paint+=vec3(.044,.007,.045)*rose*puddle*shimmer;
    paint+=vec3(.058,.071,.126)*lip*close*gravel.x*gravel.y;
    paint+=vec3(.012,.006,.038)*patches.y*puddle;
    paint+=vec3(.023,.006,.012)*(1.-smoothstep(.14,.59,abs(edge-.44)));
    // Wet stone has a darker body colour. Reserve the clear return for
    // the top of the water, above the painted markings and dust below.
    paint*=1.-contact*(.131*damp+.172*water);
    #ifdef STREET_PATINA
    if(contact>0.) {
      ${mineral}
      paint+=bead*(vec3(.015,.018,.04)+.51*paint);
    }
    #endif
    vec3 clearReturn=vec3(.0);
    if(wet>.001) {
      vec2 uv=projection.xy/projection.w*.5+.5;
      vec2 ripple=gravel.xy-.5;
      vec2 grain=grit.xy-.5;
      float wave=(.91+.29*close)*(1.-.62*puddle);
      float t=dot(ripple,tangent);
      float n=dot(grain,across);
      float s=(t*.72+grain.x*.28);
      float still=contact*water;
      wave*=(1.-.748*still)*(1.-.386*contact*(1.-graze));
      wave*=1.+.54*wheelFilm;
      float rift=contact*(1.-.877*water);
      n+=rift*.547*dot(slope,across);
      s+=rift*.331*dot(slope,tangent);
      uv+=vec2(n*.007+s*.013,s*.053+n*.032)*wave;
      uv+=vec2(.005*dot(swell,across),.014*dot(swell,tangent));
      uv.y+=(stone-.5)*.009*seam+.017*stoneRim*(1.-.9*water);
      if(sidewalk){
        // Wet flags tip slightly in their bedding. The offset stops at
        // mortar joints and is smoothed out by deep standing water.
        float tip=(stone-.5)*contact*(1.-.76*water)*smoothstep(.38,.5,rimDistance);
        uv+=tip*vec2(.005,.016);
      }
      #ifdef STREET_PATINA
        ${wetCourse}
      #endif
      vec2 dy=vec2(n*.00171*rift,.009+.022*wave-.0069*still);
      vec3 sheen;
      if(polished){
        // Filter along the receding streak with a continuous central lobe.
        // Rainwater in the hollows is smoother than the stone above it.
        vec2 spread=dy*(.72-.45*still);
        vec3 film=texture2D(reflection,uv).rgb*.26;
        for(int i=1;i<=5;i++){
          float k=float(i);
          vec2 off=spread*k*(.196+.045*k);
          float w=.131-.019*k;
          film+=w*(texture2D(reflection,uv+off).rgb+texture2D(reflection,uv-off).rgb);
        }
        sheen=film;
        float skim=clamp(.85*water+.15*damp,.0,1.);
        gloss*=1.+contact*mix(-.42,.44,skim);
        paint*=1.-.175*contact*skim;
      }else{
        sheen=.46*texture2D(reflection,uv).rgb;
        sheen+=.24*texture2D(reflection,uv+dy).rgb;
        sheen+=.20*texture2D(reflection,uv-dy).rgb;
        sheen+=.10*texture2D(reflection,uv-2.36*dy).rgb;
      }
      float fade=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
      fade=smoothstep(-.007,.042,fade)*step(.01,projection.w);
      float spec=wet*gloss*mix(.29,1.,graze*graze)*fade*curb;
      spec*=mix(1.,.45,seam)*(.62+.59*shimmer);
      spec*=1.-contact*(.06+.352*(1.-graze)*(1.-graze));
      spec=mix(spec,min(.93,spec),contact);
      sheen*=vec3(1.25,1.093,1.029);
      vec3 reflected=mix(vec3(.018,.021,.045),sheen,clamp(graze+.26,0.,1.))*spec;
      clearReturn=reflected*(.619*still+.128*contact);
      paint+=reflected-clearReturn;
    }
    if (h<84. && cameraPosition.y<18.) {
      vec3 pools = roadLight(world,tangent,across,puddle,shimmer);
      pools*=1.+contact*clamp((.392*water-.21)+(.69-.55*water)*dot(slope,tangent),-.617,.48);
      paint += pools * curb * close * (1.-.57*seam) * (1.-smoothstep(9.,18.,cameraPosition.y));
    }
    float incandescence=0.;
    #ifdef STREET_PATINA
      ${stoneFace}
    #endif
    paint+=clearReturn;
    // Refraction along the upwind lip flashes for an instant where a bead
    // meets the film of water. Its colour belongs to the reflected shop.
    paint+=wet*spray*(1.+1.41*nSquall.x)*(vec3(.024,.037,.056)+min(paint,vec3(.31))*.589);
    paint+=nSquall.y*wet*vec3(.044,.071,.114)*(.52+puddle+shimmer*.31);
    if(cameraPosition.y>57.) {
      // A warm ribbon of light at the foot of each canyon. From the basket,
      // distant headlights are smaller than the geometry of the cars.
      float elevated=smoothstep(57.,122.,cameraPosition.y)*smoothstep(.047,.27,1.-graze);
      // Match the alternating standards at the pavement corners. Both rows
      // on the central tram avenue face the tracks.
      vec2 block=floor((p+24.)/48.);
      vec2 side=step(vec2(0.),p-48.*block);
      bool avenue=abs(block.x)<3. && (block.y==0. && side.y>0. || block.y==1. && side.y==0.);
      bool eastWest=mod(block.x+block.y+side.x+side.y,2.)==0. || avenue;
      vec2 underLamp=k-(eastWest ? vec2(12.10,17.006):vec2(17.006,12.10));
      float line=1.-smoothstep(.2,5.5,abs(strip-16.83));
      float spill=1.-smoothstep(1.8,7.01,length(underLamp));
      float glow=1./(1.+dot(underLamp,underLamp)*1.51);
      float boulevard=1.-smoothstep(9.1,25.,abs(world.z-24.));
      // The north avenue leads the eye to Aurora on the first ascent.
      float northern=(1.-smoothstep(8.1,21.,abs(world.x-24.)))*(1.-smoothstep(-144.,-53.,world.z));
      boulevard=max(boulevard,1.48*northern);
      float traffic=smoothstep(174.,205.,max(abs(p.x),abs(p.y)));
      vec2 cars=vec2(0.);
      if(traffic>0.)cars=traffic*(trafficPair(p.x,p.y,1.)+trafficPair(p.y,p.x,-1.));
      float gilded=(glow*3.19+.281*spill+.174*line)*(.58+.27*shimmer+.319*patches.z);
      gilded*=.68+.52*hash(floor(p/48.))+.76*boulevard;
      gilded*=1.+2.53*northern*smoothstep(176.,314.,h);
      paint+=elevated*(vec3(1.,.401,.127)*gilded+vec3(.117,.035,.017)*boulevard);
      paint+=elevated*(1.+.65*northern)*(vec3(2.61,1.32,.394)*cars.x+vec3(1.621,.053,.025)*cars.y);
      incandescence=clamp(elevated*(gilded*3.+cars.x),0.,1.);
    }
    vec3 colour=haze(paint,world,incandescence);
    // Below the distant roof line the cyclorama has the same indigo cast.
    if(h>531.){
      vec3 indigo=vec3(.236,.199,.33);
      #ifdef RISING_AIR
        float rising=smoothstep(18.,51.,length(cameraPosition-vec3(0.,97.,0.)));
        indigo=shoreAir((world-cameraPosition)/h,rising);
      #endif
      colour=mix(colour,indigo*indigo,smoothstep(531.,911.,h));
    }
    gl_FragColor=vec4(colour,1.);
    #include <colorspace_fragment>
  }
`

function grains() {
  const n=256, bytes=new Uint8Array(n*n*4)
  const r=random(945650)
  for(let i=0;i<bytes.length;i+=4) {
    bytes[i]=r()*256; bytes[i+1]=r()*256; bytes[i+2]=r()*256; bytes[i+3]=255
  }
  aggregate(bytes,n)
  const noise=new THREE.DataTexture(bytes,n,n)
  noise.magFilter=THREE.LinearFilter
  noise.minFilter=THREE.LinearMipmapLinearFilter
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping
  noise.generateMipmaps=true
  noise.needsUpdate=true
  return noise
}

export function buildBoulevards(ctx) {
  const mirror=new THREE.PerspectiveCamera()
  mirror.userData.nocturneReflection=true
  const target=new THREE.WebGLRenderTarget(512,288,{type:THREE.UnsignedByteType})
  const matrix=new THREE.Matrix4()
  const uniforms={...ctx.ink.lightUniforms,reflection:{value:target.texture},wet:{value:0},polished:{value:false},marks:{value:grains()},mirror:{value:matrix},clock:{value:0}}
  ctx.updates.push((dt,t)=>{uniforms.clock.value=t})
  const inlaid=ctx.art
  Object.assign(uniforms,apronUniforms(ctx))
  if(inlaid)Object.assign(uniforms,paving(ctx,uniforms),pavingScans(ctx))
  ctx.ink.roadWater={uniforms,hide:mesh=>ctx.reflectionLimits.push({mesh})}
  uniforms.nSquall=weather
  const fragment=inlaid?pavingMaps+fragmentShader.replace('    float incandescence=0.;',pavingPaint+'\n    float incandescence=0.;'):fragmentShader
  const road=new THREE.ShaderMaterial({defines:ctx.art?{RISING_AIR:1}:{},vertexShader,fragmentShader:fragment,uniforms,toneMapped:false})
  const d=new Draft({road},'Wet flagstones and cobbles')
  const corners=rounded(34,34,1.8,5)
  const cover=rounded(34,34,1.8,9).map(([x,z])=>({x,z}))
  for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++) {
    if(ctx.art&&Math.abs(i)<4&&Math.abs(j)<4){
      if(!layApron(d,i,j,dressEdge))d.at(i*48,0,j*48,0,()=>dressEdge(d,cover))
    }else d.solid(i*48,-.011,j*48,corners,.011+WALK,BLUE,'road')
  }
  // Join the outside curb with the exact five chords of its two corner
  // arcs. A separate capping rectangle would flicker on the cobbles.
  eachTerminus((x,z,a,i,k)=>d.at(x,0,z,a,()=>{
    d.panel(0,0,0,17.6,WALK,BLUE,'road')
    // At the four outer corners two perpendicular closures share a
    // quarter-round fillet. The north and south strips own that wedge.
    const trimLeft=i%2===1&&k===AXES.length-1
    const trimRight=i%2===1&&k===0
    const curve=i=>{
      const t=i*Math.PI/10
      const w=i>5?7:8.8-1.8*Math.sin(t)
      const v=i>5?-4.25:1.8*(Math.cos(t)-1)
      return [[trimLeft?-7:-w,WALK,v],[trimRight?7:w,WALK,v]]
    }
    for(let i=0;i<=5;i++)d.face([...curve(i),...curve(i+1).reverse()],BLUE,'road')
  }))
  // A strip from the horizon to the river is over 1.5 km long. Clipping a
  // triangle that narrow at a grazing angle makes the reflected projection
  // jump across an entire sign as the eye moves millimetres. Keep the
  // playable street on a four-metre grid, in the same batch as the walks.
  function course(z,v,x,from,to){
    if(v>-232&&z<232){
      const end=Math.min(210,from-.08,to-.08)
      for(let u=Math.max(-224,4*Math.ceil((x+.08)/4));u<end;u+=4){
        d.face([[x,0,v],[u,0,v],[u,0,z],[x,0,z]],0xffffff,'road')
        x=u
      }
    }
    d.face([[x,0,v],[to,0,v],[from,0,z],[x,0,z]],0xffffff,'road')
  }
  // The walks go first for early depth rejection. Preserve the exact
  // opening over the station stairs and both banks at each river bend.
  for(let z=-1360;z<1360;){
    const v=z< -524?-524:z>=524?1360:z+4
    const a=ctx.rivergate?riverX(z)-riverRadius:1360
    const b=ctx.rivergate?riverX(v)-riverRadius:1360
    if(!ctx.art||!terminalPaving(d,z,v,a,b,course))course(z,v,-1360,a,b)
    if(ctx.rivergate)d.face([[b+2*riverRadius,0,v],[1360,0,v],[1360,0,z],[a+2*riverRadius,0,z]],0xffffff,'road')
    z=v
  }
  const ground=d.finish(ctx.scene)
  const direction=new THREE.Vector3()
  const aim=new THREE.Vector3()
  const up=new THREE.Vector3()
  const eye=new THREE.Vector3()
  const suspended=[]
  let busy=false,last=-1
  if(inlaid){
    uniforms.canopy.value=afterRain(ctx,uniforms.clock,SEED)
    if(uniforms.canopy.value)stormRain(ctx,uniforms.clock,uniforms.canopy.value)
    ctx.ink.roadWater.steps=passingFeet(ctx,ctx.ink.roadWater)
  }
  // All public shopfronts open onto Star Avenue. When every ray goes farther
  // into a room the pavement is hidden behind its floor and rear wall.
  const rooms=Array.from(ctx.rooms.values(),s=>({
    x:s.i*48,z:s.j*48,side:s.turn===0?1:-1,back:s.role==='cinema'?-11.37:2.31
  }))
  function sheltered(camera) {
    if(eye.y>6.34)return false
    const m=camera.matrixWorld.elements
    const span=(Math.abs(m[2])*camera.aspect+Math.abs(m[6]))/camera.projectionMatrix.elements[5]
    for(const room of rooms) {
      if(Math.abs(eye.x-room.x)>11.67)continue
      const z=room.side*(eye.z-room.z)
      if(z>room.back && z<12.51 && room.side*m[10]>span)return true
    }
    return false
  }
  function reduceDetail() {
    const radius=Math.max(Math.abs(eye.x),Math.abs(eye.z))
    for(const rule of ctx.reflectionLimits) {
      const mesh=rule.mesh
      if(!mesh.visible)continue
      if(rule.count!==undefined) {
        if(rule.count>=mesh.count)continue
        rule.before=mesh.count
        mesh.count=rule.count
        if(!rule.count)mesh.visible=false
      } else {
        if(rule.border!==undefined && radius>=rule.border)continue
        if(rule.range!==undefined && (eye.x-rule.x)**2+(eye.z-rule.z)**2<rule.range**2)continue
        mesh.visible=false
      }
      suspended.push(rule)
    }
  }
  function restoreDetail() {
    for(const rule of suspended) {
      rule.mesh.visible=true
      if(rule.count!==undefined)rule.mesh.count=rule.before
    }
    suspended.length=0
  }
  // Reflection capture at the virtual eye behind the pavement. World projection
  // continues to reproject the plate between refreshes as the player moves.
  ground.children[0].onBeforeRender=(renderer,scene,camera)=>{
    if (busy || camera.userData.nocturneReflection || !camera.isPerspectiveCamera) return
    camera.getWorldPosition(eye)
    uniforms.wet.value=1-THREE.MathUtils.smoothstep(eye.y,5.9,14.6)
    if (uniforms.wet.value<.001 || (ctx.rivergate&&eye.x>202.7) || sheltered(camera)) {
      uniforms.wet.value=0
      last=-1
      return
    }
    // Highest point in the image where rays can meet the horizontal road.
    // Include roll and leave space for the largest ripple and the blur taps.
    const m=camera.matrixWorld.elements
    const horizon=m[5]>.04 ? (m[9]*camera.projectionMatrix.elements[5]+Math.abs(m[1])*camera.aspect)/m[5] : 1
    if(horizon<=-1.01) {uniforms.wet.value=0;last=-1;return}
    const now=performance.now()
    const width=camera.userData.reflectionSize||512
    const height=Math.max(1,Math.min(1792,Math.round(width/camera.aspect)))
    const ultra=camera.userData.ultra===true
    if(target.width!==width||target.height!==height||uniforms.polished.value!==ultra) {
      uniforms.polished.value=ultra
      target.samples=ultra?Math.min(2,renderer.capabilities.maxSamples):0
      target.setSize(width,height)
      last=-1
    }
    if (!ultra && now-last<30 && last>0) return
    last=now
    busy=true
    camera.getWorldDirection(direction)
    up.set(0,1,0).transformDirection(camera.matrixWorld)
    direction.y=-direction.y
    up.y=-up.y
    mirror.position.set(eye.x,-eye.y,eye.z)
    mirror.up.copy(up)
    mirror.lookAt(aim.copy(mirror.position).add(direction))
    mirror.fov=camera.fov
    mirror.aspect=camera.aspect
    mirror.zoom=camera.zoom
    mirror.near=.053
    mirror.far=91
    mirror.clearViewOffset()
    mirror.updateMatrixWorld()
    // Retain the full, uncropped projection for later reprojection. The
    // narrowed frustum and viewport cancel precisely in texture space.
    matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const rows=Math.min(target.height,Math.ceil(target.height*(.623+.5*horizon)))
    const fraction=rows/target.height
    if(rows<target.height)mirror.setViewOffset(camera.aspect,1,0,1-fraction,camera.aspect,fraction)
    target.viewport.set(0,0,target.width,rows)
    const old=renderer.getRenderTarget()
    const face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate
    const auto=scene.matrixWorldAutoUpdate
    try {
      renderer.xr.enabled=false
      renderer.shadowMap.autoUpdate=false
      scene.matrixWorldAutoUpdate=false
      ground.visible=false
      reduceDetail()
      renderer.setRenderTarget(target)
      if (!renderer.autoClear) renderer.clear()
      drawScene(renderer,scene,mirror)
    } finally {
      renderer.setRenderTarget(old,face,mip)
      restoreDetail()
      ground.visible=true
      scene.matrixWorldAutoUpdate=auto
      renderer.xr.enabled=xr
      renderer.shadowMap.autoUpdate=shadow
      busy=false
    }
  }
}
