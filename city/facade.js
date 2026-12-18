import * as THREE from 'three'
import { masonryScans, MASONRY_GLSL } from './masonryFinish.js'
import { HAZE_GLSL } from '../render/ink.js'
import { displays } from './display.js'
import { clerks, clerkGLSL } from './shopClerks.js'
import { fractureGLSL, fractureUniforms } from './fracture.js'
import { EAST_CUT, EAST_SASH, EAST_MIST } from './eastMasonry.js'

// A complete wall is one quadrilateral, including the thousands of lights in
// the distance. Window footprints are integrated before the distance wash.
const vertexShader = /* glsl */ `
  attribute vec4 course;
  attribute vec3 pigment;
  flat varying vec4 spec;
  varying vec3 world;
  varying vec3 paint;
  varying vec2 p;
  void main() {
    p=uv;
    spec=course;
    world=position;
    paint=pigment;
    gl_Position = projectionMatrix * viewMatrix * vec4(position,1.);
  }
`

const fragmentShader = /* glsl */ `
  ${HAZE_GLSL}
  ${MASONRY_GLSL}
  uniform sampler2D merchandise;
  uniform vec3 salute;
  uniform vec3 reflection;
  flat varying vec4 spec;
  varying vec3 world;
  varying vec3 paint;
  varying vec2 p;

  vec3 dice(vec2 p2) {
    vec3 p3=fract(p2.xyx * vec3(.1031,.11369,.13787));
    p3+=dot(p3,p3.yxz+19.19);
    return fract((p3.xxy+p3.yzz)*p3.zyx);
  }
  float ramp(float center,float delta,float d) {
    return smoothstep(center-d,center+d,delta);
  }
  vec2 intPane(vec2 t,vec2 halfSize) {
    vec2 base=floor(t);
    return base*halfSize*2. + clamp(t-base-.5+halfSize,vec2(0.),halfSize*2.);
  }
  float windowArea(vec2 t, vec2 fw, vec2 halfSize) {
    // Convolve each axis separately. A grazing view can lose the spacing
    // between windows but still distinguish the individual stories.
    vec2 footprint=fw*(1.+.364*smoothstep(vec2(.095),vec2(.411),fw));
    vec2 envelope=(intPane(t+footprint*.5,halfSize)-intPane(t-footprint*.5,halfSize))/footprint;
    envelope=mix(envelope,halfSize*2.,smoothstep(vec2(.376),vec2(.809),fw));
    return envelope.x*envelope.y;
  }

  // The glass itself sits in the brass frame. Look through it at the
  // wall cabinets and at a second, lower counter in the middle of the room.
  vec4 stockRoom(vec2 uv,vec2 width,float kind,float back){
    vec2 size=vec2(1.,.5+.5*back);
    vec2 corner=vec2(mod(kind,4.),(1.-floor(kind*.25))*size.y+back);
    vec2 tile=(corner+clamp(uv,vec2(.014),size-.014))/vec2(4.,3.);
    vec2 w=width*vec2(.25,.557);
    return textureGrad(merchandise,tile,vec2(w.x,0.),vec2(0.,w.y));
  }
  ${clerkGLSL}
  ${fractureGLSL}
  vec3 showcase(vec3 warm,float seed,vec2 tile,vec2 fw,float dist){
    vec2 block=world.xz-48.*floor(world.xz/48.+.5);
    vec2 normal=abs(block.x)>abs(block.y)?vec2(sign(block.x),0.):vec2(0.,sign(block.y));
    vec2 axis=vec2(normal.y,-normal.x);
    vec3 sight=world-cameraPosition;
    vec2 slope=vec2(dot(axis,sight.xz),sight.y)/max(.037,-dot(sight.xz,normal));
    float bay=floor(tile.x);
    float id=floor(spec.z-12.5);
    vec3 variation=dice(vec2(bay,seed+41.));
    vec2 glass=vec2((.5-fract(tile.x))*3.017,world.y);
    float depth=1.272+.714*variation.z;
    float side=(1.53-sign(slope.x)*glass.x)/max(.01,abs(slope.x));
    float cap=(slope.y<0.?glass.y-.146:4.493-glass.y)/max(.01,abs(slope.y));
    float trace=clamp(min(side,cap),.01,depth);
    vec2 pos=glass+slope*trace;
    float wall=1.-smoothstep(.022,.104,depth-trace);
    float turn=trace/depth;
    // Change the back room from one bay to the next. Some ends of a
    // counter fall into shade before the light of the next department.
    float group=mod(bay+floor(fract(seed*.731)*3.),3.);
    float choice=id;
    if(id<1.5&&group<.5)choice=7.;
    if(abs(id-2.)<.45&&group>1.5)choice=4.;
    if(abs(id-4.)<.45&&group<.5)choice=2.;
    if(abs(id-6.)<.45&&group>.5)choice=5.;
    float mirror=variation.x<.5?-1.:1.;
    vec2 uv=vec2(.5+.304*pos.x*mirror,pos.y*.243-.035);
    vec2 w=fw*(1.1+depth/max(dist,.1));
    vec3 rear=stockRoom(uv,w,choice,1.).rgb;
    float lampY=2.569+.377*variation.y;
    float lampX=.921*(variation.z-.5);
    vec2 under=pos-vec2(lampX,lampY);
    float beam=1.-smoothstep(.19,1.175,abs(under.x)+.28*under.y);
    float floorLight=smoothstep(.27,1.697,pos.y);
    float hood=1.-smoothstep(2.776,4.021,pos.y);
    float top=hood*(.212+.788*floorLight);
    // Recesses in the return of the case are fixed to its depth, so that
    // the counters and reveal turn naturally as we pass the window.
    float roll=trace*20.+pos.y*.421;
    float silk=.49+.197*cos(roll)+.113*sin(roll*1.681);
    float corner=min(trace,abs(depth-trace));
    float frame=smoothstep(.009,.167,corner);
    float shelf=pos.y-(.777+.183*variation.y);
    float join=1.-smoothstep(.017,.057+w.y,abs(shelf));
    float cove=smoothstep(.016,.16,abs(shelf));
    float timber=.348+.381*frame*cove+.048*cos(13.6*trace);
    float lining=mix(silk,timber,step(.42,variation.y));
    float facing=(.094+.53*lining)*(.19+.81*turn)*top;
    vec3 wash=mix(vec3(.024,.04,.089),warm,.896);
    vec3 sideWall=wash*facing*(.33+.67*frame)+vec3(.001,.002,.005);
    sideWall+=vec3(.053,.024,.007)*join*frame*(.3+.7*turn);
    float pool=exp2(-1.978*dot(under,under));
    vec3 counterLight=vec3(.134,.089,.049)+wash*1.57;
    vec3 detail=rear*counterLight*(.434+.369*beam+.23*top)+wash*(.038+.107*beam)*top;
    detail*=.59+.41*smoothstep(.012,.38,1.53-abs(pos.x));
    vec3 room=mix(sideWall,detail,wall);
    room+=counterLight*(.063*pool+.024*beam*top)*turn;
    // A single lit counter per side keeps the adjoining rooms legible.
    float staffBay=floor(fract(seed*.713+step(3.5,bay)*.563)*3.);
    if(dist<29.&&abs(min(bay,7.-bay)-staffBay)<.5&&trace>1.046){
      room=clerk(room,counterLight,variation,glass+slope*1.074,trace,dist,fw);
    }
    // A row of opal electric shades. The cord and the cap are nearer
    // the glass and occlude the pool of light behind them.
    vec2 lamp=glass+slope*.991-vec2(lampX,lampY);
    float f=abs(lamp.x);
    float q=f+.343*clamp(lamp.y,0.,.169);
    float edge=1.-smoothstep(.118,.139,q);
    float shade=edge*step(0.,lamp.y)*step(lamp.y,.169);
    float cord=(1.-smoothstep(.005,.012,f))*step(.162,lamp.y);
    float lit=step(.441,variation.x)*smoothstep(.971,1.047,trace);
    float disc=1.-smoothstep(.093,.133,length(lamp*vec2(1.,5.49)));
    float flare=exp2(-8.85*length(lamp));
    vec3 lead=vec3(.004,.006,.011)+vec3(.137,.075,.037)*(.772-.57*edge)*shade;
    room=mix(room,lead,max(shade,cord)*lit);
    room+=lit*(wash+vec3(.347,.228,.118))*(1.571*disc+.382*flare);
    if(dist<32.&&variation.y<.653){
      vec2 front=glass+slope*.522;
      front.x=(front.x-.371*(variation.z-.5))*mirror;
      front.y*=.893+.218*variation.y;
      vec2 peek=front/vec2(3.017,4.042)+vec2(.5,-.063);
      float margin=min(.5-abs(peek.x-.5),.5-abs(peek.y));
      float cover=smoothstep(.001,.026,margin)*smoothstep(.513,.561,trace);
      vec4 table=stockRoom(peek,fw,choice,0.);
      room=mix(room,table.rgb*(.095+counterLight*.491),cover*table.a*(1.-smoothstep(21.,32.,dist)));
    }
    room*=.583+.474*smoothstep(.072,.549,variation.z);
    return room;
  }

  void main() {
    float form=spec.z;
    float seed=spec.w;
    vec2 tile=p*spec.xy;
    vec2 fw=max(vec2(.0005),fwidth(tile));
    vec2 d=abs(fract(tile)-.5);
    vec2 edge=min(p,1.-p);
    vec3 pigment=paint;
    float incandescence=0.;
    float dist=length(world-cameraPosition);
    #ifdef WATERFRONT
      float quay=smoothstep(165.,211.,cameraPosition.x)*(1.-smoothstep(21.,47.,cameraPosition.y));
      quay*=smoothstep(132.,193.,world.x);
    #endif
    vec3 lantern=vec3(0.);
    float ceremony=0.,accent=0.;
    #ifdef CUT_STONE
      vec3 dxM=dFdx(world),dyM=dFdy(world);
      vec3 normM=normalize(cross(dxM,dyM)+vec3(1.e-12));
      vec3 rayM=(world-cameraPosition)/max(dist,.003);
    #endif
    ${EAST_CUT}
    if(form<7.5) {
      vec2 bay=floor(tile);
      vec3 pick=dice(bay+seed);
      float office=dice(vec2(floor(.5*bay.x),bay.y)+seed+77.).x;
      float hall=dice(vec2(seed+1.,bay.y)).x;
      // Less uniform occupancy in the residential boroughs beyond the ring.
      // A single pale row often marks a hotel lobby or a rooftop ballroom.
      float borough=smoothstep(205.,314.,max(abs(world.x),abs(world.z)));
      float vacancy=borough*(.065+.164*fract(seed*.853));
      float bright=step(.26+fract(seed*.133)*.19+vacancy,pick.y*.55+office*.21+hall*.24);
      vec2 opening=vec2(.196,.277);
      if(form<.5) opening=vec2(.139,.198);
      else if(form<1.5) opening=vec2(.157,.211);
      else if(form<2.5) opening=vec2(.277,.174);
      else if(form<3.5) opening=vec2(.186,.297);
      else if(form<4.5) opening=vec2(.146,.256);
      else if(form<5.5) opening=vec2(.26,.239);
      else if(form<6.5) opening=vec2(.184,.212);
      else if(form<7.1) opening=vec2(.152,.347);
      else opening=vec2(.178,.231);
      opening*=1.-borough*vec2(.17*fract(seed*.951),.12*fract(seed*.291));
      #ifdef WATERFRONT
        opening*=1.-quay*vec2(.103,.079);
        float narrow=min(1.,(1.-smoothstep(.014,.165,fw.x))*quay);
        // Deep jambs, a zinc lintel and reflected glass in the pilot houses.
        // Fine bars disappear before the individual openings fuse together.
        vec2 outer=opening+vec2(.063,.025);
        float jamb=windowArea(tile,fw,outer);
        float lintel=1.-smoothstep(.007,.028,abs(fract(tile.y)-.503+outer.y));
        float bayEnd=1.-smoothstep(.047,.129,abs(fract((tile.x+seed)*.333)-.5));
        float fillet=smoothstep(.421,.458,d.x)*(1.-smoothstep(.464,.475,d.x));
        pigment*=1.-narrow*(.513*jamb+.219*bayEnd);
        pigment+=narrow*(lintel*(1.-smoothstep(.22,.31,d.x))*vec3(.038,.023,.021)+fillet*vec3(.014,.014,.029));
        float randomShade=step(.146+vacancy*.073,pick.x*.73+.27*office);
        bright*=mix(1.,randomShade,quay);
      #endif
      float opacity=windowArea(tile,fw,opening);
      float lightShelf=1.-ramp(.9+.08*sin(seed),p.y,fw.y/spec.y);
      float fins=smoothstep(.33,.349,d.x)-smoothstep(.367,.398,d.x);
      float spine=1.-ramp(.045,edge.x*spec.x,fw.x);
      float corners=smoothstep(.00,.13,edge.x*spec.x);
      float taper=1.-smoothstep(.11,.32,fw.x);
      pigment*=.79+.21*corners;
      pigment+=taper*(.34*fins+.65*spine)*vec3(.015,.02,.054);
      pigment*=.8+.2*smoothstep(.0,.075,edge.y);
      float blind=step(.68,pick.z)*.44;
      float shutter=1.-blind*smoothstep(.45,.56,fract(tile.y)+.2*pick.y);
      float hue=pick.x*.76+hall*.24;
      vec3 gas=mix(vec3(.67,.133,.038),vec3(1.53,.892,.416),smoothstep(.031,.78,hue));
      gas*=mix(vec3(1.),vec3(.763,.887,1.273),borough*fract(seed*3.775));
      if (pick.z<.047) gas=vec3(.48,.451,.578);
      if (form>6.5) {
        bright=max(.8,bright);
        gas=vec3(1.41,.684,.247)*(.84+.27*pick.x);
        if(form>7.1) gas*=vec3(3.28,3.41,3.68);
      }
      float falloff=mix(1.19,.94,lightShelf)*(.57+.52*fract(seed*.8632));
      falloff*=mix(1.,.63,smoothstep(.71,.91,-normalize(world-cameraPosition).x));
      float mullion=1.;
      if (dist < 114.) {
        float near=(1.-smoothstep(57.,114.,dist))*(1.-smoothstep(.087,.238,max(fw.x,fw.y)));
        float shadow=1.-smoothstep(.0,.045,d.x);
        float transom=1.-smoothstep(.0,.036,abs(fract(tile.y)-.612));
        if (form>1.5 && form<6.5) mullion-=near*.76*max(transom,shadow);
        float arc=1.;
        if (form>2.5 && form<3.5) {
          vec2 crown=vec2(d.x,(fract(tile.y)-.64)*1.14);
          arc=1.-smoothstep(.182,.244,length(vec2(crown.x,max(crown.y,0.))));
        }
        float surround=windowArea(tile,fw,opening+vec2(.045,.024));
        pigment*=1.-.65*near*surround*arc;
        pigment+=near*.22*vec3(.06,.08,.145)*surround*(1.-opacity)*ramp(.47,d.y+.2,fw.y);
        opacity*=arc;
      }
      #ifdef WATERFRONT
        float sill=1.-smoothstep(.0,.025,abs(fract(tile.y)-.536));
        float crossbar=1.-smoothstep(.0,.042,d.x);
        mullion*=1.-.79*narrow*(.91*sill+.759*crossbar-.673*sill*crossbar);
        gas*=mix(vec3(1.),vec3(1.361,1.097,.831),quay);
        if(pick.z>.916)gas=mix(gas,vec3(.277,.207,.219),quay*.57);
        falloff*=1.+quay*.421*hall;
        shutter*=1.-.47*narrow*(1.-smoothstep(.16,.26,fract(tile.y)));
        ${EAST_SASH}
      #endif
      vec3 pane=mix(vec3(.002,.004,.013),gas*falloff*(.71+.69*office),bright);
      vec3 lamp=pane*shutter*mullion*(.78+.32*(1.-fract(tile.y)));
      // At distance an individual fragment can straddle several offices.
      // Their average occupancy keeps the light stable as the balloon moves.
      float combined=smoothstep(.203,.749,max(fw.x,fw.y));
      float occupancy=form>6.5?.956:max(.182,mix(.906,.591,fract(seed*.133))-vacancy*1.651);
      vec3 typical=form>6.5?vec3(1.317,.639,.23):vec3(1.119,.583,.283);
      if (salute.y>0.) {
        // The Observatory strikes first. Banks of lights travel outwards
        // along streets, then climb each shaft one floor at a time. Fade
        // to mean occupancy where one pixel spans several offices.
        float meters=length(world.xz-vec2(84.17,.58));
        float wave=2.86*meters/(231.+meters);
        float rise=.0042*min(world.y,159.);
        float age=salute.x-wave-rise-.081*hall-.073*office;
        float on=smoothstep(0.,.113,age)*salute.y;
        float gold=on*(1.-smoothstep(.042,.488,age));
        float answer=on*max(0.,1.-fract(age*(76./240.))*5.4);
        float glint=gold+.48*answer*answer+.14*salute.z;
        ceremony=on;
        accent=glint;
        vec3 yellow=vec3(1.91,.92,.276);
        float switched=on*(1.-bright)*smoothstep(.065,.21,pick.z);
        lamp+=(switched*(.36+.365*office)*shutter*mullion)*yellow;
        lamp*=1.+on*.27+glint*(1.01+hall);
        lamp+=reflection*.27*on*(.23+pick.x)*shutter;
        bright=max(bright,switched);
        typical=typical*(1.+on*.254+glint*1.12)+.19*on*reflection;
        occupancy=mix(occupancy,.942,on*.776);
        pigment+=on*(reflection*.029+vec3(.038,.014,.003)*glint)*smoothstep(21.,126.,world.y);
      }
      lamp=mix(lamp,typical*falloff*occupancy,combined);
      float scatter=1.-smoothstep(.62,2.4,fw.x);
      pigment=mix(pigment,mix(vec3(.072,.032,.023),lamp,scatter),opacity);
      incandescence=opacity*mix(bright,occupancy,combined);
      #ifdef WATERFRONT
        float farQuay=quay*smoothstep(87.,193.,dist)*(1.-smoothstep(188.,417.,dist));
        float lowQuay=1.-smoothstep(7.,28.,world.y);
        lantern+=mix(vec3(.178,.071,.022),vec3(.038,.028,.021),shore)*farQuay*incandescence*(1.+lowQuay);
        lantern+=mix(vec3(.103,.043,.012),vec3(.051,.034,.021),shore)*quay*lowQuay*incandescence*hall;
      #endif
      if(salute.y>0.) {
        float towers=smoothstep(93.,222.,dist)*(1.-smoothstep(357.,493.,dist));
        float heat=ceremony*(.77+.46*hall+.36*office)+.8*accent;
        lantern+=vec3(.43,.244,.099)*towers*incandescence*heat;
        float flanks=spine*.6+(1.-smoothstep(.002,.028,edge.y))*.216;
        lantern+=vec3(.092,.039,.011)*flanks*ceremony*towers;
      }
      float ledge=1.-ramp(.024,(1.-p.y)*spec.y,fw.y*.6);
      pigment+=.08*ledge*vec3(.24,.31,.52);
    } else if(form<8.5) {
      // Fanned setbacks with recessed strips fading into the night.
      float foil=windowArea(tile,fw,vec2(.312,.5));
      float tooth=smoothstep(.93,.971,p.y+d.x*.091);
      float flare=exp2(-6.1*p.y)*(.53+.65*foil);
      flare+=.48*(1.-ramp(.035,p.y,fw.y));
      vec3 filament=mix(vec3(.42,.057,.012),vec3(1.56,.832,.33),flare);
      pigment+=filament*flare+.008*tooth;
      incandescence=clamp(flare,0.,1.);
    } else if(form<9.5) {
      float foil=windowArea(tile,fw,vec2(.28,.5));
      float degree=1.-smoothstep(.02,.97,p.y);
      pigment+=vec3(.41,.112,.028)*foil*degree*degree;
      pigment+=vec3(.035,.021,.028)*(1.-foil);
    } else if(form<10.5) {
      float r=p.y*(1.-p.y);
      pigment*=.71+.98*r;
    } else if(form<11.5) {
      incandescence=1.;
      pigment*=.79+.21*p.y;
    } else if(form<12.5) {
      float seams=smoothstep(.47,.5,d.x)+smoothstep(.47,.5,d.y);
      pigment*=.92-.16*seams*(1.-smoothstep(.01,.4,fw.x));
    } else {
      // Dark, recessed sashes sit behind the actual stone reveals.
      float style=fract(form)*8.;
      vec2 glass=vec2((fract(tile.x)-.5)*3.017,world.y);
      float x=abs(glass.x),y=glass.y;
      float grain=.034*sin((world.x+world.z)*4.831-y*7.321+seed);
      vec2 width=clamp(fw*vec2(2.42,5.71),.002,.119);
      float foot=1.-.623*(1.-smoothstep(.03,.71,y));
      float q=style<.5?length(vec2(x,max(0.,y-2.923)))-1.107:
        max(x-(style<1.5?1.247:1.171),y-(style<1.5?4.024:3.883));
      float bottom=style>2.5?.947:.559;
      q=max(q,bottom-y);
      float aperture=(1.-smoothstep(-width.x,width.x,q))*step(1.5,spec.x);
      float recess=smoothstep(.114,.196,q)-smoothstep(.207,.242,q);
      float bevel=smoothstep(.198,.238,q)-smoothstep(.263,.289,q);
      vec3 ash=mix(vec3(.00341,.00698,.0158),paint*.813,.36);
      ash*=(1.-.783*recess+.624*bevel)*foot*(.924+grain);
      float joint=abs(fract(y*.986)-.5);
      ash*=1.-.342*(1.-smoothstep(.002,.019+width.y,joint));
      float jamb=abs(x-.824);
      float sash=style>2.5?x:abs(x-.546);
      float vertical=min(sash*.971,jamb);
      float horizontal=min(abs(y-(style>1.5?2.733:2.373)),abs(y-3.037));
      // Spun bronze lips on the glazing bars. Keep an unresolved bar's
      // coverage proportional to its width, especially across the street.
      vec2 bar=vec2(vertical,horizontal);
      vec2 radius=vec2(.013,.019);
      vec2 coverage=(1.-smoothstep(max(vec2(0.),radius-.46*width),radius+.54*width,bar))
                   *min(vec2(1.),2.*radius/width);
      float muntin=max(coverage.x,coverage.y);
      float bay=floor(tile.x);
      vec3 grouping=dice(vec2(floor((bay+.125)*.3333),seed+89.));
      vec3 local=dice(vec2(bay+1.,seed+7.));
      vec3 amber=vec3(.882,.427,.194)-vec3(.111,.121,.095)*grouping.z;
      vec3 claret=vec3(.583,.055,.081);
      vec3 pane=mix(amber,claret,step(.781,grouping.x));
      if(grouping.x<.128)pane=vec3(.127,.17,.344);
      float awake=smoothstep(.162,.368,grouping.y);
      float level=(.248+.752*awake)*(.616+.473*local.y);
      // The owner leaves a single low showcase lamp on in each run of
      // three, even after closing. Vary which side catches the warm spill.
      float focus=floor(fract(seed+.271*step(3.5,bay))*3.);
      float prize=1.-step(.4,abs(min(bay,7.-bay)-focus));
      vec3 tungsten=vec3(.714,.328,.137)+vec3(.097,.126,.149)*grouping.y;
      pane=mix(pane*level,tungsten,prize*(.792-.71*awake));
      if(aperture>0.){
        vec2 offset=(glass-vec2(.89*(.5-local.x),2.396+.332*local.z))*vec2(.779,.665);
        float pool=exp2(-1.76*dot(offset,offset));
        float shelf=smoothstep(.721,1.335,y)*(1.-smoothstep(2.923,4.337,y));
        vec3 farCase=pane*(.102+.137*shelf+.231*pool);
        if(dist<72.){
          vec3 room=showcase(pane,seed,tile,fw,dist);
          pane=mix(room,farCase,smoothstep(37.,72.,dist));
        } else pane=farCase;
        pane=fracturePane(pane,world);
        float reveal=smoothstep(.019,.282,-q);
        float shade=.39+.61*reveal;
        float glint=(1.-smoothstep(.002,.012+width.x,abs(q+.041)))
                     *min(1.,.017/width.x);
        pane=pane*shade+vec3(.078,.045,.024)*glint;
      }
      float lip=max(coverage.x*(1.-coverage.x),coverage.y*(1.-coverage.y));
      #ifdef CUT_STONE
        ash=cutFace(ash,world,dxM,dyM,normM,rayM,dist,seed,0.,1.-aperture);
      #endif
      vec3 bronze=ash*.827+vec3(.047,.023,.011)*lip;
      pigment=mix(ash,mix(pane,bronze,.983*muntin),aperture);
      incandescence=aperture*(1.-muntin)*(.38+.359*max(awake,.757*prize));
    }
    if(salute.y>0. && form>=7.5 && form<=12.5) {
      float glint=salute.z*smoothstep(49.,132.,world.y)*salute.y;
      pigment+=reflection*glint*(.062+.87*incandescence);
      float tower=smoothstep(120.,230.,dist)*(1.-smoothstep(369.,482.,dist));
      lantern+=vec3(.621,.306,.092)*salute.y*tower*incandescence;
    }
    if(salute.y>0.) {
      float glow=smoothstep(3.,6.,salute.x)*salute.y;
      float street=1.-smoothstep(42.,107.,world.y);
      float mist=smoothstep(76.,184.,dist)*(1.-smoothstep(318.,568.,dist));
      lantern+=vec3(.121,.018,.037)*glow*mist*street;
    }
    vec3 printed=haze(pigment,world,incandescence)+lantern;
    ${EAST_MIST}
    gl_FragColor=vec4(printed,1.);
    #include <colorspace_fragment>
  }
`

export function makeFacade(ctx) {
  const shopTime={value:0}
  ctx.updates.push((dt,t=0)=>{shopTime.value=t})
  const salute=new THREE.Vector3(),reflection=new THREE.Color(0)
  const clock=ctx.midnight
  if(clock)ctx.updates.push(()=>{
    const t=clock.time-240/76
    const fade=clock.active&&t>0?1-THREE.MathUtils.smoothstep(clock.time,clock.duration-2.11,clock.duration):0
    salute.set(t,fade,clock.energy||0)
    if(clock.glow)reflection.copy(clock.glow).multiplyScalar(clock.energy||0)
  })
  const scans=masonryScans(ctx)
  const defines=ctx.rivergate?{WATERFRONT:1}:{}
  if(Object.values(scans).every(u=>u.value?.isTexture))defines.CUT_STONE=1
  return new THREE.ShaderMaterial({
    vertexShader,fragmentShader,toneMapped:false,defines,
    uniforms:{...scans,...fractureUniforms,shopTime,clerkSheet:{value:clerks()},merchandise:{value:displays()},salute:{value:salute},reflection:{value:reflection}}
  })
}
