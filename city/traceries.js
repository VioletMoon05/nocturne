import * as THREE from 'three'
import { MASONRY_GLSL } from './masonryFinish.js'
import { tenementSheet, TENEMENT_GLSL } from './tenements.js'
import { HAZE_GLSL } from '../render/ink.js'
import { roomAtlas, RELIEF_GLSL } from './relief.js'

// The fanlight and archivolt are functions of the actual window opening.
// The raised jamb and horizontal return stay in silhouette at oblique angles.
const openings=/* glsl */ `
  float leadStrip(float u,float c,float w,float footprint){
    return moulding(u,c-w,c+w,footprint);
  }
  ${TENEMENT_GLSL}
  #ifdef ARCADE
  void arcadeLight(float type,float seed,vec2 tile,vec2 fw,vec2 local,vec2 p,vec3 ray,
                   vec3 zinc,float angle,float wave,float gate,float close,
                   inout vec4 casing,inout vec4 glazing,inout vec3 paint,inout float light) {
    float x=abs(local.x),y=local.y;
    float foot=max(fw.x,fw.y);
    float fine=1.-smoothstep(.041,.217,foot);
    float profile=1.-smoothstep(.112,.377,foot);

    float head=1.-smoothstep(.013,.153,min(p.y,1.-p.y));
    float highlight=.52+.48*angle;
    float diagonal=smoothstep(.125,.167,p.y+.343*p.x-.16*fract(seed*3.367));
    vec3 brass=vec3(.261,.105,.039)*(.346+.733*angle);
    vec3 rim=vec3(.082,.121,.246)*(.46+.57*highlight);
    vec3 dark=vec3(.0018,.0027,.007);
    float sun=clamp(.274+.513*angle+.242*diagonal,0.,1.);
    paint*=.467+.419*diagonal;
    if(type<28.5) {
      float hollow=1.-smoothstep(.106,.397,x);
      float lip=leadStrip(local.x,.321,.076,fw.x);
      float line=leadStrip(x,.418,.022,fw.x);
      float cinch=smoothstep(.0,.22,min(p.y,1.-p.y));
      paint*=.516+.521*cinch-.365*fine*hollow;
      paint+=zinc*(.281+.347*sun+fine*(.267*line+.664*lip));
      paint+=brass*fine*line*(1.-cinch)*.691;
      float fold=1.-smoothstep(.009,.023,abs(p.x-.271));
      paint+=zinc*sun*.168*fold;
    } else if(type<29.5) {
      float groove=leadStrip(x,.241,.093,fw.x);
      float drip=leadStrip(y,.207,.037,fw.y);
      float salt=leadStrip(y,-.352,.02,fw.y);
      float shade=moulding(y,-.27,.11,fw.y);
      float panel=smoothstep(.1,.4,x)*shade;
      paint+=zinc*(.46+.372*sun);
      paint*=.487+.284*p.y-.33*panel+.277*drip;
      paint+=brass*fine*(.265*groove*shade+salt*.817+drip);
    } else if(type<30.5) {
      float delta=abs(y*.63)-(.308-x);
      float gold=leadStrip(delta,.097,.023,foot);
      float little=leadStrip(delta,.006,.013,foot);
      float bars=leadStrip(x,.031,.003,fw.x);
      float limit=1.-smoothstep(.214,.327,x);
      float margin=leadStrip(abs(y),.423,.018,fw.y);
      paint=mix(dark,paint,.216);
      paint*=1.-.48*head;
      paint+=zinc*(.097+.427*limit);
      paint+=brass*profile*(.637*gold+.236*little+.317*margin+.24*bars);
    } else if(type<34.5) {
      // Plain, transomed, ruby and half-height warehouse clerestories.
      bool fan=type<31.5||abs(type-33.)<.49;
      bool ruby=abs(type-33.)<.49;
      bool grid=type>33.5;
      bool lancet=abs(type-32.)<.49;
      float width=grid?.317:lancet?.21:.287;
      float height=grid?.316:lancet?.378:.356;
      vec2 unit=vec2(width,height);
      vec2 edge=local/unit;
      vec2 ft=fw/unit;
      float fade=1.-smoothstep(.041,.369,-ray.z);
      float arch=fan?1.:0.;
      float raised=arch*max(0.,(edge.y-.393)/.607);
      float radius=sqrt(edge.x*edge.x+raised*raised);
      float shape=max(abs(edge.y),radius);
      float reveal=moulding(shape,.988,1.254,foot/width);
      float bevel=leadStrip(shape,1.203,.021,foot/width);
      float sill=leadStrip(local.y,-height-.047,.016,fw.y);
      float base=1.-smoothstep(width*1.129,width*1.323,x);
      paint*=.81-.34*head;
      paint+=zinc*(.229+sun*.176);
      paint*=1.-.747*reveal;
      paint+=rim*(.15*bevel+.125*base*sill)*fine;
      float outer=aperture(local,unit,fw);
      float hood=1.-smoothstep(.974-.5*ft.x,1.026+.5*ft.x,radius);
      float glass=outer*mix(1.,hood,arch);
      vec2 cell=floor(tile);
      float suite=die(cell+vec2(.418*seed,1.503*seed));
      float wing=die(vec2(floor(cell.x*.51),seed*2.));
      float floorKey=die(vec2(cell.y,seed-.84));
      float occupied=smoothstep(.219,.427,.504*suite+.29*wing+.206*floorKey);
      occupied=mix(occupied,1.,.784*gate);
      float warmth=(.411+.389*floorKey+.271*suite)*(1.+.54*wave+.126*gate);
      float power=occupied*warmth*(grid?.673:ruby?.566:lancet?.691:.867);
      vec2 slope=ray.xy/max(.069,-ray.z);
      vec2 enter=edge+slope*vec2(.177,.086);
      vec2 inside=1.-smoothstep(1.-ft*.5,1.+ft*.5,abs(enter));
      float shade=inside.x*inside.y;
      edge=mix(edge,enter,close);
      if(close>0.&&fan){
        float fanHeight=max(0.,(enter.y-.393)/.607);
        float fanRadius=length(vec2(enter.x,fanHeight));
        shade*=1.-close*smoothstep(.984-ft.x*.5,.984+ft.x*.5,fanRadius);
        raised=mix(raised,fanHeight,close);
        radius=mix(radius,fanRadius,close);
      }
      float upper=smoothstep(.27,1.,edge.y);
      float rail=leadStrip(edge.y,.367,.049,ft.y);
      float mullion=leadStrip(abs(edge.x),.039,.045,ft.x);
      float horizontal=leadStrip(edge.y,-.465,.029,ft.y);
      float radial=0.;
      if(grid) {
        mullion+=leadStrip(abs(edge.x),.578,.029,ft.x);
        horizontal+=leadStrip(edge.y,-.084,.027,ft.y);
      }
      if(lancet) {
        horizontal+=leadStrip(edge.y,-.067,.023,ft.y);
        rail+=leadStrip(edge.y,.731,.019,ft.y);
      }
      if(fan){
        float rose=smoothstep(.361,.411,edge.y);
        float divisions=abs(fract(atan(raised+.00008,edge.x)*2.228169+.5)-.5);
        float spokes=leadStrip(divisions,0.,.052,max(ft.x,ft.y)*2.);
        radial=rose*max(spokes,leadStrip(radius,.33,.041,ft.x));
        mullion*=1.-rose;
        mullion+=leadStrip(abs(edge.x),.56,.039,ft.x)*(1.-rose);
      }
      float opacity=clamp(max(max(mullion,horizontal),max(rail,radial)),0.,1.);
      vec2 lookup=.5+.471*edge+clamp(.063*slope,vec2(-.316),vec2(.316));
      vec3 amber=salon(lookup,.486*ft,suite);
      if(close>0.&&glass>0.)amber=drapery(amber,edge,ft,slope,suite,close*fine,
        fract(3.719*suite+.621*cell.y+.362*cell.x+.1351*seed));
      float bright=smoothstep(-.613,.723,edge.y);
      vec3 garnet=mix(vec3(.902,.109,.101),vec3(.274,.031,.119),.29+.63*bright);
      garnet+=vec3(.127,.018,.01)*(1.-upper);
      vec3 pane=ruby?amber*garnet+garnet*.117:amber;
      if(!ruby&&abs(type-31.)<.49)pane*=mix(vec3(1.),vec3(.654,.161,.339),.71*upper);
      vec3 lightColor=pane*power*(1.-.289*upper);
      lightColor+=zinc*(.12+.313*fade);
      vec3 returnLight=dark+lightColor*(.126+.167*(1.-upper));
      lightColor=mix(returnLight,lightColor,shade);
      if(close>0.){
        float high=smoothstep(.537,1.,edge.y);
        float lean=.67-.26*sign(slope.x);
        vec3 shine=zinc*(.31+.59*lean)+vec3(.11,.044,.014)*power;
        vec3 deep=mix(shine,shine*.284,1.-inside.y);
        returnLight=mix(returnLight,deep,close);
        lightColor=mix(lightColor,returnLight,close*(1.-shade));
        float sky=smoothstep(-.847,.613,edge.y+.137*edge.x);
        // A narrow reflected highlight falls across a patch of dusty
        // blue glass. The blinds are still legible in a dark oriel.
        float streak=.618*edge.y+.457*edge.x+.929*slope.x-.181*slope.y;
        float slash=1.-smoothstep(.057,.354,abs(streak-.184));
        float cold=(.064+.381*sky+.293*slash)*(.534+.391*min(1.,amber.r));
        lightColor+=vec3(.041,.083,.168)*close*shade*cold*(1.-occupied);
        lightColor*=1.-close*high*.19;
        opacity*=1.-close*(1.-shade);
      }
      lightColor=mix(lightColor,dark,.979*opacity);
      casing=vec4(unit,reveal,power);
      glazing=vec4(lightColor,glass);
      vec3 trim=brass*(.157+.289*arch)*bevel*sun*fine;
      paint+=trim;
      glazing.rgb+=trim;
      light=clamp(glass*occupied*(1.-.972*opacity)*(.29+.71*shade),0.,1.);
    } else if(type<35.5) {
      float blade=leadStrip(x,.38,.037,fw.x);
      float ring=leadStrip(x+.383*abs(y),.242,.036,foot);
      float lip=leadStrip(abs(y),.413,.043,fw.y);
      paint=dark+zinc*(.126+.594*profile*blade);
      paint+=brass*(.513*ring+.481*lip)*profile;
    } else if(type<36.5) {
      float cap=smoothstep(.68,.991,p.y);
      float rib=leadStrip(x,.327,.028,fw.x);
      float base=(1.-smoothstep(0.,.362,p.y))*.413;
      paint+=zinc*(.188+.338*sun+.118*diagonal);
      paint+=brass*(.426*rib*profile+.621*cap+.714*base);
    } else if(type<37.5 || abs(type-45.)<.4) {
      // Edge of a faceted brass lantern. A dark rib between neighboring
      // leaves provides the silhouette around the bright amber centre.
      float rib=1.-smoothstep(.049, .113,min(p.x,1.-p.x));
      float channel=leadStrip(y,.209,.019,fw.y);
      float crest=leadStrip(y,-.351,.019,fw.y);
      float fillet=leadStrip(abs(p.x-.5),.389,.031,fw.x);
      float fringe=clamp(max(rib,.27*max(channel,crest)),0.,1.);
      vec3 inner=mix(vec3(1.465,.584,.164),vec3(1.631,1.178,.648),.481+.43*p.y);
      if(type>44.5){
        // A single pierced spear tops the amber lantern. The black
        // diamond leads taper with the folded upper panes of glass.
        float lead=leadStrip(y-.816*local.x,.14,.044,foot)+
          leadStrip(y+.816*local.x,.14,.044,foot);
        fringe=max(rib*.831,min(lead,1.)*(.348+.591*fine));
        inner*=vec3(.978,.725,.456);
      }
      paint=mix(inner*(.73+.41*sun),dark,fringe*.973);
      paint+=brass*fine*fillet*.597;
      light=1.-fringe;
    } else if(type<38.5) {
      // Polished corner pilaster. The cold edge and dark backing follow
      // the jamb. A thin brass line sits beneath each stepped capital.
      float panel=leadStrip(p.x,.5,.437,fw.x*.31);
      float lip=leadStrip(x,.382,.063,fw.x);
      float darken=leadStrip(x,.176,.112,fw.x);
      float collar=leadStrip(abs(p.y-.5),.463,.009,fw.y);
      float shaft=leadStrip(abs(p.x-.5),.464,.014,fw.x*.313);
      float gloss=sin(.973*p.y+1.7*angle)*.5+.5;
      paint*=.347+.424*sun-.22*darken;
      paint+=zinc*profile*(.107+.17*panel+.373*lip);
      paint+=brass*(.174*shaft+.139*collar)*profile;
      paint+=rim*fine*.114*gloss*lip;
    } else if(type<39.5) {
      float angleCut=p.y+.313*p.x;
      float band=leadStrip(abs(y),.371,.035,fw.y);
      float groove=leadStrip(abs(y),.283,.015,fw.y);
      paint*=.34+.493*smoothstep(.286,.389,angleCut)+.216*sun;
      paint+=zinc*(.091+.247*band-.037*groove);
      paint+=brass*profile*.091*groove;
    } else if(type<40.5) {
      float metal=leadStrip(abs(y),.364,.048,fw.y);
      float crest=leadStrip(x,.39,.053,fw.x);
      float glint=.5+.5*sin(world.x*.941+world.z*1.279);
      paint*=.187+.56*sun;
      paint+=brass*profile*(metal*(.371+.627*glint)+.083*crest);
    } else if(type<42.5) {
      // The perforated screen over a pavement lamp acts as one source
      // from a block away. Looking up, the black ribs resolve individually.
      bool red=type>41.5;
      vec2 a=vec2(local.y,local.x*1.16);
      float rr=length(a);
      float key=rr+.113*(abs(a.x)+abs(a.y));
      float opening= 1.-smoothstep(.302-.5*foot,.32+.5*foot,key);
      float fillet=leadStrip(key,.367,.022,foot);
      float trimEdge=leadStrip(key,.438,.014,foot);
      float lead=leadStrip(min(abs(a.x),abs(a.y)),.0,.021,foot);
      float brace=leadStrip(abs(a.x)-abs(a.y),0.,.019,foot);
      float bulb=1.-smoothstep(.037,.184,key);
      vec3 flame=red?vec3(.867,.214,.096):vec3(1.173,.614,.241);
      paint=dark+zinc*(.094+.417*profile*trimEdge);
      paint+=brass*(.124+.461*profile*fillet);
      float exposed=opening*(1.-.881*max(lead,brace)*fine);
      vec3 core=flame*(.368+bulb*.713);
      paint=mix(paint,core,exposed);
      light=.837*exposed;
    } else if(type<44.5) {
      // Hammered sun disk held by two rows of winglets.
      float radius=length(local);
      float band=leadStrip(radius,.416,.029,foot);
      float hair=leadStrip(radius,.358,.009,foot);
      float jewel=1.-smoothstep(.081,.113,radius);
      float phase=atan(local.y+.000001,local.x)*2.864789;
      float feather=leadStrip(fract(phase),.5,.114,clamp(3.416*foot,.004,.65));
      float shell=1.-smoothstep(.283,.331,radius);
      float accent=type>43.5?1.:0.;
      paint=dark+brass*(.738*band+.417*hair)*fine;
      paint+=zinc*(.146+.591*shell)*sun;
      paint+=mix(brass,vec3(.471,.148,.083),accent)*feather*shell*profile*.948;
      paint+=vec3(1.061,.676,.226)*jewel;
      light=jewel*.73+.17*feather*shell;
    } else {
      paint*=.349+.476*sun;
      paint+=brass*(.263+.546*profile*leadStrip(y,.216,.068,fw.y));
    }
  }
  #endif
`

// Street and upper floors share a vertex layout and the same clock. A
// separate material keeps the high windows out of the shop-window shader.
const fragmentShader=/* glsl */ `
  ${HAZE_GLSL}
  ${MASONRY_GLSL}
  ${RELIEF_GLSL}
  varying vec3 world;
  ${openings}
  uniform vec3 salute;
  uniform vec3 reflection;
  flat varying vec4 spec;
  varying vec3 paint;
  varying vec2 p;

  #ifndef ARCADE
  vec2 lintel(float family) {
    if(family<.5)return vec2(.126,.202);
    if(family<1.5)return vec2(.153,.211);
    if(family<2.5)return vec2(.188,.238);
    if(family<3.5)return vec2(.19,.317);
    if(family<4.5)return vec2(.134,.26);
    if(family<5.5)return vec2(.224,.261);
    if(family<6.5)return vec2(.118,.183);
    return vec2(.165,.318);
  }

  // A three-pixel-wide window viewed up the avenue can still stand many
  // pixels tall. Filter the horizontal and vertical bars independently.
  // The solid reveal remains darker than the light behind the blinds.
  vec3 avenueRoom(vec3 light,vec2 pos,vec2 opening,vec2 fw,
                  float choice,float floorStyle,float side,float detail) {
    vec2 q=pos/opening;
    vec2 span=fw/opening;
    vec2 clear=1.-smoothstep(vec2(.25),vec2(.93),span);
    float rail=mix(.097,.467,step(.48,floorStyle));
    float divider=leadStrip(q.y,rail,.059,span.y);
    float split=step(.523,choice);
    float mullion=leadStrip(q.x,0.,.094,span.x);
    float jamb=leadStrip(abs(q.x),.887,.129,span.x);
    float cap=leadStrip(abs(q.y),.898,.071,span.y);
    float vertical=clear.x*max(.637*jamb,mullion*(.532+.427*split));
    float horizontal=clear.y*max(.57*cap,.899*divider);
    float shaft=mix(q.x,-q.x,step(.5,choice));
    float beam=smoothstep(.679,.821,q.y+.311*shaft+.331*choice);
    float drape=smoothstep(.24,.94,shaft+.369*choice)*clear.x;
    float bottom=smoothstep(-.823,-.437,q.y);
    // Compensate the small area occupied by the dark metal. In the
    // aggregate the same room reads equally bright either side of the fade.
    float scale=1.+clear.x*(.334-.396*drape)+clear.y*(.281-.577*beam-.269*(1.-bottom));
    float sash=1.-.923*max(vertical,horizontal);
    vec3 glow=max(.163,scale)*light;
    glow*=mix(vec3(1.044,1.001,.926),vec3(.923,1.051,1.151),choice);
    glow+=vec3(.011,.024,.064)*side*(.206+.231*beam);
    return mix(light,glow*sash,detail);
  }

  // Angular reveals, beaded transoms and the view into the next room.
  // Reverse horizontal course coordinates for an observer outside the wall.
  vec3 throughGlass(vec3 stone,vec3 inward,vec3 light,vec2 v,vec2 opening,
                    vec2 fw,float suite,float family,float brightness,float detail,float close,
                    float pattern,inout float frame) {
    vec2 jamb=v/opening;
    vec2 span=fw/opening;
    float tall=step(2.5,family)*step(family,5.7);
    float arch=1.-step(.21,abs(family-3.));
    float face=max(.017,-inward.z);
    vec2 slope=clamp(inward.xy/face,vec2(-6.),vec2(6.));
    float hood=0.;
    if(arch>.5) {
      float radius=length(vec2(jamb.x,1.539*max(0.,jamb.y-.352)));
      float edge=max(span.x,span.y)*.5;
      frame*=1.-smoothstep(1.-edge,1.+edge,radius);
      hood=moulding(radius,.956,1.023,2.*edge)*(.69+.211*jamb.x);
    }
    // A course of masonry lies in front of the sash. Project the eye
    // through it before laying out the bars, cloth and illuminated rooms.
    vec2 shift=slope*vec2(.062,.039)*close*(.87+.26*arch);
    v+=shift;
    jamb=v/opening;
    vec2 seams=abs(v);
    float stile=moulding(v.x,-.011,.011,fw.x);
    float bars=moulding(v.y,.014,.029,fw.y);
    if(tall>.5) {
      float height=opening.y*(arch>.5?.423:.527);
      bars+=moulding(abs(v.y),height-.011,height+.009,fw.y);
    }
    if(abs(family-5.)<.33) {
      stile+=moulding(seams.x,.101,.121,fw.x);
    }
    // The two stepped planes keep the aperture fixed as the viewer walks
    // past. Grazing light first catches an arris, then the opposite reveal.
    vec2 returnEdge=jamb+slope*vec2(.211,.131)*(1.-close);
    vec2 border=1.-smoothstep(1.-span*.5,1.+span*.5,abs(returnEdge));
    float glimpse=border.x*border.y;
    float brass=0.;
    if(close>0.){
      float top=leadStrip(jamb.y,.612,.034,span.y);
      float sides=leadStrip(abs(jamb.x),.583,.039,span.x);
      float split=step(1.5,family)*step(family,2.5);
      float extra=step(3.5,family)*step(family,5.5);
      float head=smoothstep(.457,.554,jamb.y);
      float upper=step(.524,family);
      bars+=(top*(1.-tall)*upper+sides*head*extra)*close;
      stile=mix(stile,sides,close*split);
      if(arch>.5){
        float radius=length(vec2(jamb.x,1.539*max(0.,jamb.y-.352)));
        float rose=leadStrip(jamb.y-.393,abs(jamb.x)*.474,.037,max(span.x,span.y));
        glimpse*=1.-close*smoothstep(.974-.5*span.x,.974+.5*span.x,radius);
        stile+=rose*close;
      }
      float bead=leadStrip(abs(jamb.x),.935,.073,span.x);
      float cap=leadStrip(abs(jamb.y),.966,.053,span.y);
      bars+=max(bead,cap)*close;
      brass=close*max(bead,leadStrip(jamb.x,-.056,.026,span.x)*(1.-split));
    }
    float side=1.-smoothstep(.021,.387,face);
    float lintelShadow=1.-smoothstep(.55,.987,returnEdge.y);
    float hardware=1.-.986*clamp(max(stile,bars)+hood,0.,1.);
    float sun=smoothstep(.017,.511,brightness);
    vec2 lookup=.5+.468*jamb+clamp(slope*.069,vec2(-.273),vec2(.273));
    vec3 interior=salon(lookup,.53*span,suite);
    if(close>0.&&sun>0.)interior=drapery(interior,jamb,span,slope,suite,close,pattern);
    float dusk=1.-smoothstep(.11,.827,abs(jamb.x));
    interior*=.731+.341*lintelShadow+.056*dusk;
    vec3 amber=interior*brightness;
    float lead=moulding(abs(returnEdge.x),.927,1.051,span.x);
    vec3 reveal=mix(stone,vec3(.003,.004,.012),.68);
    reveal+=vec3(.012,.016,.038)*side;
    reveal+=sun*interior*(.077+.164*lead)*lintelShadow;
    float glassMist=side*(.03+.017*jamb.y);
    vec3 pane=mix(vec3(.003,.006,.011),amber,sun);
    pane+=vec3(.074,.144,.387)*glassMist;
    // The black windows still catch some sky as the eye turns the corner.
    float streak=.193*jamb.y+.27*jamb.x+dot(slope,vec2(.833,-.219));
    float sheen=1.-smoothstep(.077,.212,abs(streak-.419));
    pane+=close*vec3(.009,.018,.041)*(.153+.297*sheen)*(1.-sun);
    vec3 barsColor=mix(stone,vec3(.0012,.002,.009),.838);
    if(close>0.){
      // Slender reflected slashes cross only the glass. The neighbouring
      // iron sash stays in silhouette, even in the unoccupied rooms.
      float shadow=smoothstep(.29,1.03,returnEdge.y);
      float sky=smoothstep(-.89,.63,jamb.y+.13*jamb.x);
      float fold=smoothstep(.14,.319,abs(fract(.391*suite+streak*.316)-.5));
      float cold=(.258+.492*suite+.463*fold)*(1.-.926*sun);
      pane+=close*vec3(.041,.079,.141)*cold*(.094+.46*sky+.31*sheen);
      pane*=1.-close*(.186*shadow+.217*smoothstep(.57,1.,abs(jamb.x)));
      float faceLight=clamp(.519-.39*sign(slope.x),.11,1.);
      float cap=1.-border.y;
      float reach=1.-smoothstep(1.,1.53,max(abs(jamb.x),abs(jamb.y)));
      vec3 sideWall=stone*.473+vec3(.017,.025,.041)*(.184+.83*faceLight);
      sideWall+=vec3(.369,.184,.073)*brightness*(.23+.397*reach);
      reveal=mix(reveal,sideWall*(1.-.644*cap),close);
      barsColor+=vec3(.171,.093,.056)*brass*(.173+.433*sun);
      hardware=mix(hardware,1.,close*(1.-glimpse));
    }
    vec3 inner=mix(barsColor,mix(reveal,pane,glimpse),hardware);
    return mix(light,inner,detail);
  }
  #endif

  void main() {
    float family=spec.z;
    float seed=spec.w;
    float district=die(vec2(floor(seed*.59),seed-11.09));
    vec2 tile=p*spec.xy;
    vec2 fw=clamp(fwidth(tile),.000163,4.);
    vec2 block=floor(tile);
    vec2 phase=fract(tile);
    vec2 v=(phase-.5)*vec2(-1.,1.);
    vec2 b=abs(v);
    vec2 edge=min(p,1.-p);
    float foot=max(fw.x,fw.y);
    vec3 delta=world-cameraPosition;
    float dist=max(.005,length(delta));
    vec3 sight=delta/dist;
    vec3 dx=dFdx(world),dy=dFdy(world);
    vec3 normal=normalize(cross(dx,dy)+vec3(.000000001));
    // Keep the cast surround in place as the observer climbs. Thin
    // details fall away when the bay is foreshortened, never simply
    // because its windows are upstairs.
    float nearCase=1.-smoothstep(34.,54.,world.y);
    nearCase*=1.-smoothstep(16.,46.,cameraPosition.y);
    float reading=1.-smoothstep(.024,.128,max(fw.x,fw.y*.67));
    float close=streetStone*(1.-smoothstep(43.,97.,dist))*
      max(nearCase,reading*(.882-.143*smoothstep(34.,85.,dist)));
    close*=smoothstep(6.71,7.57,world.y);
    vec4 casing=vec4(0.),glazing=vec4(0.);
    vec3 slope=vec3(dot(sight.xz,vec2(normal.z,-normal.x)),sight.y,dot(sight,normal));
    float height=smoothstep(1.,117.,world.y);
    float top=1.-smoothstep(.038,.176,edge.y*spec.y);
    float angle=clamp(.31+.48*normal.x+.26*normal.z,.04,.961);
    float corner=1.-smoothstep(.011,.357,edge.x*spec.x);
    float seam=1.-smoothstep(.001,.035,edge.x*spec.x);
    float reveal=1.-smoothstep(.053,.331,foot);
    if(family<7.5)close*=reveal;
    float side=1.-smoothstep(.013,.341,-slope.z);
    vec3 zinc=mix(vec3(.008,.019,.056),vec3(.025,.041,.109),angle);
    vec3 recess=vec3(.0012,.0021,.0069);
    vec3 wall=paint;
    vec3 lantern=vec3(0.);
    float emission=0.;
    float gate=0.;
    float wave=0.;
    if(salute.y>.0){
      float meters=length(world.xz-vec2(84.17,.58));
      float age=salute.x-2.86*meters/(231.+meters)-.0042*min(world.y,159.);
      gate=salute.y*smoothstep(.0,.117,age);
      float answer=gate*max(0.,1.-fract(age*(76./240.))*5.4);
      wave=gate*(1.-smoothstep(.042,.488,age))+.48*answer*answer+.14*salute.z;
    }
    #ifdef ARCADE
      arcadeLight(family,seed,tile,fw,v,p,slope,zinc,angle,wave,gate,close,casing,glazing,wall,emission);
    #else
    float avenue=(1.-smoothstep(98.,202.,dist))*(1.-smoothstep(.13,.38,min(fw.x,fw.y)));
    if(family<7.5) {
      float suite=die(block+vec2(6.39*seed,12.89));
      float room=die(block+vec2(1.0312*seed+3.97,seed));
      float hall=die(vec2(seed+1.,block.y));
      float column=die(vec2(block.x,seed+.11));
      float row=die(vec2(block.x*.37,seed+7.15));
      float office=die(floor(block*vec2(.49,.916))+seed+77.);
      float nearest=1.-smoothstep(.022,.096,foot);
      float fade=smoothstep(.217,.739,foot);
      float suburb=smoothstep(205.,337.,max(abs(world.x),abs(world.z)));
      float crown=step(6.5,family);
      float residential=1.-step(.431,abs(family-6.));
      float gallery=1.-step(.44,abs(family-3.));
      float aisle=step(.916,column)*step(5.62,spec.x);
      // A floor can share a lease, but only a few neighboring suites are
      // lit together. Protect the occupied dining floor and crown galleries.
      vec2 lease=floor((block+vec2(2.913*district,1.17*row))/vec2(2.751,2.037));
      float wing=die(lease+seed*1.77);
      float officeFloors=smoothstep(11.,25.,world.y)*smoothstep(2.,6.,spec.y);
      float vacant=.167+district*.218+suburb*.067+residential*.059-gallery*.089+.078*officeFloors;
      float lowerCity=(1.-smoothstep(36.,82.,world.y))*(1.-suburb);
      float bundled=smoothstep(.376,.647,.439*wing+.29*office+.271*hall);
      vacant+=lowerCity*(.151-.086*bundled)*(1.-crown);
      float available=.472*room+.252*office+.117*hall+.159*wing;
      float lit=smoothstep(vacant-.023,vacant+.053,available);
      lit*=1.-officeFloors*(1.-smoothstep(.031,.184,wing))*.893;
      lit=max(crown,mix(lit,1.,gate*.863));
      float occupancy=clamp(.903-.472*district-.167*suburb-.169*residential+.109*gallery,.241,.91);
      float average=max(crown,mix(occupancy,.938,gate*.831));
      float lux=mix(.467,1.291,.74*room+.26*office)*(.741+.61*hall);
      float dimmer=1.-.664*aisle;
      dimmer*=.821+.282*column;
      dimmer*=mix(.752,1.08,1.-suburb);
      dimmer*=1.-.224*step(.872,row)*(1.-crown);
      float vacantFloor=smoothstep(.843,.974,hall)*officeFloors*(1.-crown);
      dimmer*=1.-(.641+.282*row)*vacantFloor;
      dimmer*=1.-(.529-.389*room)*step(.937,wing)*officeFloors;
      float pedestrian=(1.-smoothstep(12.,49.,world.y))*(1.-suburb);
      float suiteVacancy=smoothstep(.148,.519,.35*wing+.29*hall+.36*office);
      float lightGroup=mix(.189,1.,suiteVacancy)*(.791+.277*hall);
      dimmer*=mix(1.,lightGroup,pedestrian*(1.-.69*gate));
      float power=(1.+.42*crown+2.563*step(7.1,family))*dimmer;
      power*=1.+gate*.26+wave*(.99+hall);
      // A run of offices is lit together. A circulation bay and its
      // adjacent stacks make quieter vertical cuts through the dispersed
      // lamps. Only a few uninterrupted galleries sit above the shadows.
      float shaft=officeFloors*(1.-crown)*(1.-.68*suburb);
      float stack=die(vec2(seed+.816,floor((block.x+3.31*district)/2.097)));
      float landing=smoothstep(.841,.938,hall)*smoothstep(.32,.69,district);
      float core=smoothstep(.716,.955,stack)*(1.-landing)*step(5.,spec.x);
      float drape=shaft*(1.-gate);
      float service=smoothstep(.664,.796,stack)*smoothstep(.638,.761,office);
      float occupied=mix(.798,1.297,bundled)*(.59+.65*wing);
      power*=mix(1.,occupied*(1.-.754*core)*(1.-.581*service),drape);
      lit=mix(lit,.847+.141*room,landing*shaft);
      average*=1.-.217*shaft;
      vec2 opening=lintel(family);
      opening*=1.-vec2(.132,.087)*suburb;
      opening.y*=.91+.113*hall;
      opening.x*=.937+.089*column;
      opening*=1.-vec2(.084,.037)*lowerCity*(1.-crown);
      opening*=1.+vec2(.138*step(.59,stack)-.076*column-.187*core,
                         .169*landing-.109*smoothstep(.837,.97,column))*shaft;
      if(close>0.){
        // A pair of taller, wider bays periodically interrupts a shaft of
        // narrow offices. Scale only the street-facing detail range.
        float pair=step(.482,fract(block.x*.339+.415*district));
        float wide=.123+.151*pair+.052*step(.627,column)-.055*gallery;
        float high=.039+.094*step(.587,hall);
        opening*=1.+vec2(wide,high)*close;
      }
      if(family>7.3)opening=vec2(.333,.396);
      float frame=aperture(v,opening,fw);
      float heat=lit*lux*power;
      vec3 candle=mix(vec3(.737,.153,.066),vec3(1.19,.727,.381),.269+.731*suite);
      candle=mix(candle,vec3(1.144,.99,.764),step(.813,wing)*office*.648);
      candle=mix(candle,vec3(1.04,.283,.183),officeFloors*step(.792,column)*wing*.527);
      candle=mix(candle,vec3(.983,.379,.162),.533*shaft*service);
      candle=mix(candle,vec3(1.133,.812,.547),.432*shaft*step(.616,wing));
      // Daylight lamps in a few late shifts run through the whole office.
      // Their pale glass sets off the warmer, brighter upper dining rooms.
      float late=shaft*step(.786,wing)*step(.37,column);
      candle=mix(candle,vec3(.419,.568,.858),late*(.61+.28*hall));
      if(family>7.3){
        float opal=step(7.4,family);
        vec3 roofLight=mix(vec3(1.31,.531,.153),vec3(.665,.867,1.061),opal);
        candle=mix(roofLight,vec3(1.62,.935,.487),.164+.241*room);
        float lamp=1.-smoothstep(.073,.421,b.y+.316*b.x);
        heat=(.344+.416*room+.147*office+.379*lamp)*(1.+.354*gate+.618*wave);
      }
      vec3 light=candle*heat;
      // Cool structural planes. The diagonal is fixed to the architecture,
      // so a stroll or a flight never slides its shadow across the screen.
      float rake=smoothstep(.009,.043,p.y+.273*p.x-(.129+.418*district));
      float lightSide=.249+.752*angle;
      float panel=moulding(b.x,.286,.361,fw.x);
      float ridge=moulding(b.x,.412,.444,fw.x);
      float slot=moulding(b.x,.394,.412,fw.x);
      float rail=moulding(b.y,.417,.451,fw.y);
      float bracket=moulding(b.y,.447,.499,fw.y);
      float stringer=moulding(b.x,.469,.497,fw.x);
      if(gallery>.5)panel*=.197;
      float bays=(.256+.73*step(.381,row))*(1.-fade);
      wall*=mix(.549,1.164,rake)*(.786+.269*height);
      wall*=1.-.61*corner;
      wall*=.578+.401*lightSide;
      wall*=.781+.33*column;
      if(close<.982&&foot<.189&&streetStone>0.) {
        // The masonry continues above the foreground texture. Offset a
        // whole patch by address, preserving the direction of each course.
        vec2 faceUV=abs(normal.x)>.77?world.zy:world.xy;
        vec2 st=fract(faceUV*vec2(.144,.132)+district)*.46875;
        st+=vec2(.015625+.5*step(.673,district),.015625);
        vec2 span=vec2(max(.001,fw.x*.159),max(.001,fw.y*.223));
        vec3 clay=textureGrad(tenements,st,vec2(span.x,0.),vec2(0.,span.y)).rgb;
        vec3 tone=.589+1.441*clay*clay;
        wall*=mix(vec3(1.),tone,(1.-close)*(1.-smoothstep(.026,.189,foot)));
      }
      wall+=zinc*(.074+.121*height+.223*lightSide);
      wall*=1.-reveal*(.209*panel+.493*slot+.298*bracket);
      wall+=zinc*reveal*(.183*rail+.51*ridge*bays+.128*stringer);
      // The deep wall of a service stack takes almost no light except on
      // the folded return. The transom over a high gallery catches the sky.
      float drift=smoothstep(.377,.583,p.y+.256*p.x+.371*district);
      wall*=1.-.426*top;
      wall*=1.-shaft*(.384*core+.163*(1.-rake)+.108*(1.-drift));
      wall+=shaft*zinc*reveal*(.413*core*ridge+.413*rail*landing);
      wall+=zinc*seam*.84*reveal;
      // Rooftop floodlights pick up the alternating deep piers. Fade the
      // flutes to their mean as the row recedes beyond the next block.
      float beam=shaft*smoothstep(28.,92.,world.y)*smoothstep(.65,1.,p.y);
      float wash=beam*(.076+.63*step(.574,district))*(.296+.704*column);
      wall+=vec3(.097,.034,.017)*wash*(.85+reveal*(.417*ridge-.251*panel));
      wall+=zinc*beam*(.178+.641*core)*angle;
      if(reveal>.002) {
        float caseMask=aperture(v,opening+vec2(.049,.051),fw);
        float sill=aperture(v+vec2(.0,opening.y+.041),opening*vec2(1.419,.117),fw);
        float sillShadow=aperture(v+vec2(.014,opening.y+.101),opening*vec2(1.36,.148),fw);
        float brow=aperture(v-vec2(0.,opening.y+.062),opening*vec2(1.369,.124),fw);
        float surround=aperture(v,opening+vec2(.111,.116),fw);
        wall*=1.-.267*reveal*surround;
        wall*=1.-reveal*(.47*sillShadow+.296*brow);
        wall=mix(wall,recess,caseMask*reveal*.81);
        wall+=reveal*zinc*(.678*sill+.243*brow)*(.82+.281*height);
        wall+=vec3(.083,.027,.014)*lit*reveal*(.087*caseMask+.048*sill);
        casing=vec4(opening,caseMask,heat);
        if(avenue>.0&&frame>.0&&nearest<1.)
          light=avenueRoom(light,v,opening,fw,suite,office,side,avenue);
        if(nearest>.0&&frame>.0)light=throughGlass(wall,slope,light,v,opening,fw,suite,family>7.3?3.:family,heat,nearest,close,
          fract(2.773*suite+.351*column+room+.173*hall),frame);
      }
      // Preserve a cluster's mean radiance once its stories become smaller
      // than one pixel and the individual room hashes begin to sparkle.
      vec3 cluster=mix(vec3(.753,.398,.193),vec3(1.184,.621,.311),crown)*average;
      cluster*=1.+gate*.23+wave*1.03;
      float ink=1.-smoothstep(.617,2.448,fw.x);
      light=mix(light,cluster,fade);
      light=mix(vec3(.064,.031,.029),light,ink);
      light+=reflection*gate*(.113+.273*room);
      glazing=vec4(light*(.858+.172*angle+.083*rake),frame);
      emission=frame*mix(lit,average,fade);
      if(gate>0.){
        float towers=smoothstep(93.,222.,dist)*(1.-smoothstep(357.,493.,dist));
        float glow=gate*(.74+.46*hall+.36*office)+.83*wave;
        lantern+=vec3(.431,.242,.103)*towers*emission*glow;
        lantern+=vec3(.084,.035,.012)*(seam*.61+top*.219)*gate*towers;
      }
    }else if(family<8.5) {
      // Comb of warm light grazing a folded, unlit copper roof.
      float foil=aperture(v,vec2(.311,.477),fw);
      float line=moulding(p.y,.0,.027,fw.y/spec.y);
      float blade=exp2(-6.881*p.y)*(.443+.669*foil);
      blade+=.326*line;
      float rim=moulding(b.x,.39,.482,fw.x);
      vec3 gas=mix(vec3(.474,.059,.027),vec3(1.35,.879,.497),blade);
      wall*=.867-.42*corner;
      wall+=blade*gas+.363*rim*zinc*reveal;
      emission=clamp(blade,0.,1.);
    }else if(family<9.5) {
      float panel=aperture(v,vec2(.307,.462),fw);
      float streak=moulding(v.x,-.357,-.266,fw.x);
      float strip=moulding(p.y,.053,.111,fw.y/spec.y);
      wall*=.881-.381*panel-.123*top;
      wall+=zinc*reveal*(streak*.629+strip*.311);
      wall+=vec3(.221,.067,.026)*panel*exp2(-6.133*p.y)*(.146+.891*step(.61,district));
    }else if(family<10.5) {
      float fold=moulding(p.y,.741,.851,fw.y/spec.y);
      wall*=.713+1.041*p.y*(1.-p.y);
      wall+=zinc*(.138+.227*fold);
    }else if(family<11.5) {
      emission=1.;
      wall*=.694+.283*p.y;
    }else if(family<12.5) {
      float groove=moulding(b.x,.481,.504,fw.x)+moulding(b.y,.481,.504,fw.y);
      float overhang=1.-smoothstep(.001,.127,phase.y);
      float graze=smoothstep(.677,.735,fract(.037*world.x-.032*world.z));
      // Each ledge has a water table and darker tarred stone beside it.
      float seamShade=smoothstep(.02,.177,min(edge.x,edge.y)*1.74);
      wall*=.483+.122*graze+.151*seamShade-reveal*(.136*groove+.178*overhang);
      wall+=zinc*.163;
    }else if(family<20.5) {
      float chisel=moulding(b.x,.208,.418,fw.x);
      float glint=moulding(v.x,-.488,-.378,fw.x);
      float crown=moulding(p.y,.927,.969,fw.y/spec.y);
      wall*=.881-.381*chisel*reveal;
      wall+=zinc*(.153+.094*height+.591*glint*reveal+.269*crown*reveal);
    }else if(family<21.5) {
      float fillet=moulding(p.y,.662,.819,fw.y/spec.y);
      float grain=moulding(b.x,.35,.432,fw.x);
      wall*=.463+.811*p.y-.279*grain*reveal;
      wall+=zinc*fillet*.78;
    }else if(family<22.5) {
      float toe=moulding(p.x,.07,.181,fw.x/spec.x);
      float stepShade=step(0.,p.y+.167*p.x-.314);
      wall*=.54+.581*stepShade;
      wall+=zinc*(.082+.083*height+.344*toe*reveal);
    }else if(family<23.5) {
      float x=abs(v.x);
      float arch=smoothstep(.006,.124,p.y+.31*x);
      float fillet=moulding(x,.216,.288,fw.x);
      float flank=1.-smoothstep(.373,.416,x);
      wall*=.77-.343*flank;
      wall+=zinc*.359*fillet;
      float bar=aperture(v,vec2(.14,.268),fw);
      float gas=bar*(1.-.81*smoothstep(.457,.84,p.y))*arch;
      wall+=vec3(.673,.323,.123)*gas;
      emission=gas;
    }else if(family>45.5||(family>24.5&&family<25.5)){
      // Offices, paired returns and lanterns above the distant wards.
      // The occupants of one office share a colour temperature. An unlit
      // lift bank or stair interrupts even the busiest flights of windows.
      float bay=die(vec2(block.x,seed*1.743));
      float hall=die(vec2(block.y,seed+.087));
      float face=.231+.732*angle;
      float rake=smoothstep(.071,.089,p.y+.34*p.x-.358*district);
      float revealSide=.397+.603*angle;
      float dry=.857+.296*bay;
      float litEdge=1.-smoothstep(.329,1.337,foot);
      // As individual bays approach the pixel grid, stop resolving
      // per-room hashes before the glazing becomes a single strip.
      // Keep the floor spacing in the other axis, even edge-on.
      float fade=smoothstep(.236,.776,foot);
      float ridge=leadStrip(v.x,.392,.041,fw.x)*reveal;
      float shadow=leadStrip(v.x,-.356,.077,fw.x)*reveal;
      float edgeLight=.316+.684*angle;
      // Uneven courses of glazed terra cotta flank the service shafts.
      // A sharp return lies in shade even as the next receives moonlight.
      float pier=smoothstep(.226,.307,b.x);
      float banding=(.679+.412*rake)*dry;
      wall*=face*(1.-.736*corner)*(1.-.536*shadow)*banding;
      wall*=1.-.392*top-.303*reveal*(1.-pier);
      wall+=zinc*(.074+.093*edgeLight+.708*ridge)*banding;
      wall+=vec3(.016,.017,.036)*seam*litEdge*revealSide;
      if(foot<.211&&streetStone>0.) {
        vec2 faceUV=abs(normal.x)>.73?world.zy:world.xy;
        vec2 st=fract(faceUV*vec2(.109,.118)+district)*.46875+.015625;
        vec2 span=vec2(max(.001,fw.x*.102),max(.001,fw.y*.171));
        float grain=textureGrad(tenements,st,vec2(span.x,0.),vec2(0.,span.y)).r;
        wall*=1.+(.96*grain-.491)*(1.-smoothstep(.06,.211,foot));
      }
      if(family<49.5){
        float suite=die(block+vec2(seed,seed*.76));
        vec2 bank=floor((block+vec2(3.191*district,1.89*bay))/vec2(2.77,1.93));
        float office=die(bank+seed*1.113);
        float old=1.-step(45.5,family);
        float cool=(1.-step(46.5,family))*(1.-old);
        float paired=step(47.5,family);
        float chapel=step(48.5,family);
        float shafts=step(.806,bay)*step(5.5,spec.x)*(1.-paired);
        float closed=.264+.141*old+.241*cool+.159*paired-.167*chapel+.067*district;
        float occupancy=.471*suite+.273*office+.168*hall+.088*bay;
        float occupied=smoothstep(closed-.037,closed+.059,occupancy);
        float service=smoothstep(.032,.116+.055*cool,hall);
        occupied*=1.-.797*shafts;
        occupied*=.174+.826*service;
        float bankFloor=smoothstep(4.,11.,spec.y)*(1.-fade);
        float quiet=1.-smoothstep(.081,.284,office);
        occupied*=1.-bankFloor*(.711*quiet+.253*step(.788,hall));
        occupied=max(occupied,.516*chapel*step(.57,bay));
        occupied=mix(occupied,1.,gate*.846);
        float watts=(.461+.741*suite+.468*hall)*(.617+.683*office);
        watts*=1.109+.271*paired+.198*chapel-.139*cool;
        watts*=.736+.392*revealSide+.166*rake;
        float average=.723-.291*old-.501*cool-.167*paired+.621*chapel;
        float energy=mix(occupied*watts,average+.37*gate,fade)*(1.+.27*gate+.872*wave);
        vec2 opening=mix(vec2(.148,.202),vec2(.161,.331),paired);
        opening+=vec2(.022*bay,.041*hall)-vec2(.016,.042)*cool;
        opening+=vec2(.082,.011)*chapel;
        opening*=1.-vec2(.157,.019)*district;
        vec2 footprint=fw*(1.+.31*smoothstep(vec2(.086),vec2(.446),fw));
        opening=mix(opening,vec2(.159,.222)+vec2(.013,.115)*paired
          +vec2(.082,.011)*chapel-vec2(.016,.042)*cool,fade);
        float pane=aperture(v,opening,footprint);
        float transom=leadStrip(v.y,.023,.017,fw.y)*reveal*paired;
        float mullion=leadStrip(v.x,.0,.019,fw.x)*reveal*chapel;
        float bar=1.-.868*max(mullion,transom);
        // Light catches the bottom sash. Keep lintels and flutes crisp as
        // the visitor approaches a return from below.
        float sill=leadStrip(v.y,-opening.y-.038,.028,fw.y)*reveal;
        float recess=aperture(v,opening+vec2(.062,.079),fw);
        wall*=1.-.572*recess*reveal;
        wall+=vec3(.173,.064,.018)*sill*energy*(1.-pier);
        float pools=1.-smoothstep(.046,opening.y+.086,v.y);
        energy*=1.+reveal*(.361*pools-.252);
        vec3 lit=mix(vec3(1.08,.257,.087),vec3(1.708,1.037,.473),.171+.453*office+.362*hall);
        lit=mix(lit,vec3(.943,.868,.793),cool*(.309+.379*hall));
        lit=mix(lit,vec3(.314,.497,.863),bankFloor*step(.827,office)*(.427+.385*bay));
        lit=mix(lit,vec3(2.103,.829,.237),chapel*.813);
        // Amber uplight at the shoulder of the shaft, cooler zinc along
        // recessed stairs. Keep the adjoining residential floors in shade.
        float shoulder=smoothstep(.54,1.,p.y)*smoothstep(17.,83.,world.y);
        wall+=mix(zinc,vec3(.082,.024,.016),step(.61,district))*shoulder*
          (.113+.733*bay)*(.717+.339*angle)*smoothstep(3.,8.,spec.y);
        wall*=1.-.396*shafts*reveal;
        wall+=vec3(.124,.043,.006)*chapel*energy*(1.-smoothstep(.04,.64,b.y));
        vec3 behind=mix(lit,vec3(1.35,.692,.311),fade)*energy;
        if(avenue>.0&&pane>.0)
          behind=avenueRoom(behind,v,opening,fw,suite,office,side,avenue);
        glazing=vec4(behind*bar,pane);
        emission=pane*min(1.,mix(occupied,average,fade))*bar;
        lantern+=lit*emission*energy*(.02+.038*chapel+.017*shoulder)*smoothstep(151.,411.,dist);
      }else{
        // Broad bronze fins taper over a lamp hidden below the sill.
        // The white-hot foot cools through amber into dark copper.
        float y=phase.y;
        float flare=1.-smoothstep(.43,.975,y);
        float tooth=.229+.138*flare-.104*smoothstep(.672,1.,y);
        float pane=aperture(v+vec2(0.,.013),vec2(tooth,.417),fw);
        float band=leadStrip(y,.219,.016,fw.y)*reveal;
        float crown=leadStrip(y,.782,.014,fw.y)*reveal;
        float base=leadStrip(y,.051,.024,fw.y)*reveal;
        float heat=.316+.846*(1.-smoothstep(.147,.857,y));
        float energy=heat*(.977+.323*bay)*(1.+.236*gate+.61*wave);
        vec3 light=mix(vec3(1.01,.183,.039),vec3(2.263,1.418,.661),heat*.827);
        wall+=vec3(.638,.171,.027)*heat*heat*(.157+.193*ridge+.469*base);
        glazing=vec4(light*energy*(1.-.577*band-.714*crown),pane);
        emission=pane*min(1.,energy);
        lantern+=light*emission*.119*smoothstep(127.,371.,dist);
      }
    }else if(family>25.5){
      float line=die(vec2(block.y,seed+.087));
      float bay=die(vec2(block.x,seed*1.743));
      float floorShade=.021+.273*step(.731,line);
      float face=.42+.59*angle;
      wall*=face*(1.-.514*corner);
      // The gallery is lit from inside. The light reaches the lower edge
      // of the copper fins and dies away before it reaches the skyline.
      float spike=step(26.51,family);
      float rib=aperture(vec2(v.x,0.),vec2(.319-.086*spike,.5),fw);
      float footLight=1.-smoothstep(.161+.236*bay,.997,p.y);
      float lower=smoothstep(.0,.227,p.y);
      float gleam=mix(.076,1.,min(1.,lower+.352));
      float wax=smoothstep(.592,.89,bay)*.461;
      float fin=mix(.133,.913,rib);
      float fall=footLight*(.867+.236*face)*gleam;
      float amber=mix(fin,.714+.277*fin,spike);
      float glow=amber*fall*(1.141-floorShade-wax)+.036;
      vec3 edge=mix(vec3(1.,.193,.067),vec3(1.756,1.187,.532),fall*.943);
      wall+=edge*glow*(1.046+.713*spike);
      wall+=wall*(.317*wave+.224*gate);
      emission=clamp(glow,0.,1.);
      float farPeak=smoothstep(147.,488.,dist);
      lantern+=edge*glow*(.096+.067*spike)*farPeak;
    }else{
      wall*=.41+.484*angle;
    }
    #endif
    // Apply the millwork before the glazing so the masonry grain and
    // sign light end at the exact inside edge of each opening.
    if(close>0.&&glazing.a<1.&&(casing.x>0.||family>=19.5&&family<24.5||family>=27.5&&family<36.5))
      wall=tenement(wall,normal,family,v,casing,fw,close,dx,dy,block);
    #ifdef CUT_STONE
      float alloy=(family>=7.5&&family<9.5||family>=19.5&&family<20.5||family>=27.5)?1.:0.;
      float exposed=(1.-glazing.a)*(1.-clamp(emission*1.58,0.,1.));
      wall=cutFace(wall,world,dx,dy,normal,sight,dist,seed,alloy,exposed);
    #endif
    wall=mix(wall,glazing.rgb,glazing.a);
    if(salute.y>0.){
      float glint=salute.z*height*salute.y;
      wall+=reflection*glint*(.042+.57*emission);
      wall+=gate*(reflection*.019+vec3(.033,.016,.007)*wave)*height;
      float close=1.-smoothstep(42.,107.,world.y);
      float mist=smoothstep(76.,184.,dist)*(1.-smoothstep(318.,568.,dist));
      lantern+=vec3(.121,.018,.037)*smoothstep(3.,6.,salute.x)*salute.y*mist*close;
    }
    gl_FragColor=vec4(haze(max(wall,vec3(0.)),world,emission)+lantern,1.);
    #ifdef DISTRICT_CROSSING
      if(streetTransmission<.871)
        gl_FragColor.rgb=crossLight(gl_FragColor.rgb,streetTransmission);
    #endif
    #include <colorspace_fragment>
  }
`

// The lower arcades and upper floors share textures and weather, but each
// only needs its own window profiles. Link both while building the city.
export function makeTracery(facade,arcade=false) {
  const {salute,reflection,wallsAshlar,wallsCasting,wallsRender}=facade.uniforms
  const shader=new THREE.ShaderMaterial({
    uniforms:{salute,reflection,wallsAshlar,wallsCasting,wallsRender,apartments:{value:roomAtlas()},...tenementSheet()},
    vertexShader:facade.vertexShader,fragmentShader,toneMapped:false
  })
  if(arcade)shader.defines.ARCADE=1
  if(facade.defines.CUT_STONE)shader.defines.CUT_STONE=1
  shader.name=arcade?'Bronze arcade and fanlights':'Indigo stone and divided lights'
  return shader
}
