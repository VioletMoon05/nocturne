import { INVERSION } from './vapour.js'

// A shallow layer of pigment, print softness and scattered light in the
// Opal Room. Atmospheric features are anchored to the eye rays or to the
// architecture. Only the very finest tooth lives on the film itself.
export const PRINT=/* glsl */ `
  float paper(vec2 q) {
    vec2 p=mod(q,256.);
    vec2 tile=floor(p);
    vec2 a=fract(p);
    a*=a*(3.-2.*a);
    vec2 b=vec2(1.,0.);
    return mix(mix(grain(tile),grain(tile+b.xy),a.x),mix(grain(tile+b.yx),grain(tile+1.),a.x),a.y);
  }
  float amount(vec3 c) { return max(max(c.r,c.g),c.b); }
  ${INVERSION}
  // Integrate the softly illuminated smoke behind the horn. The depth at
  // every actual surface cuts the wisp as the camera passes the horn.
  vec3 lanternSmoke(vec3 c,vec3 dir,float d,float phase) {
    vec3 center=vec3(-3.316,97.483,-14.537);
    vec3 q=eye[3].xyz-center;
    if(dot(q,q)>337.)return c;
    vec3 lo=vec3(-.599,.0,-.711);
    vec3 hi=vec3(1.46,3.17,.381);
    vec3 inv=1./(dir+mix(vec3(-.00001),vec3(.00001),step(vec3(0.),dir)));
    vec3 end0=(lo-q)*inv,end1=(hi-q)*inv;
    vec3 nearP=min(end0,end1),farP=max(end0,end1);
    float a=max(.051,max(max(nearP.x,nearP.y),nearP.z));
    float b=min(d,min(min(farP.x,farP.y),farP.z));
    if(b<=a)return c;
    float dt=(b-a)/12.;
    float trans=1.;
    vec3 source=vec3(.0);
    vec2 lift=vec2(.027,-.081)*seconds;
    for(int j=0;j<12;++j) {
      vec3 p=q+dir*(a+(float(j)+.32+.36*phase)*dt);
      float h=p.y;
      // Two interleaving rolls shear a softly rising filament where it
      // clears the brickwork. Drift and extinction use metres, not pixels.
      float turn=10.34*h-1.15*seconds+.721*p.z;
      float roll=21.85*h-2.48*seconds+.94*sin(turn);
      float spiral=sin(turn);
      float billow=cos(roll);
      vec2 axis=vec2(.241*h+.061*spiral+.014*billow,-.114*h+.064*cos(turn));
      vec2 delta=p.xz-axis;
      vec2 uv=vec2(delta.x+.26*delta.y,p.y-.35*delta.y);
      vec2 cloudUV=vec2(p.x-.231*h+.417*p.z,h-.39*delta.y);
      float low=textureLod(weather,cloudUV*vec2(1.143,.844)+lift*1.12,.0).r;
      float med=textureLod(weather,uv*1.548+vec2(.186,-.147)*low+lift*2.21,.0).r;
      vec2 warp=vec2(med-.5,low-.5);
      float small=textureLod(weather,cloudUV*2.59+lift*3.74+warp*.297,.0).r;
      float fine=.413*low+.329*med+.258*small;
      float width=(.043+.044*h)*(1.+.138*billow+.088*spiral);
      vec2 q=delta/width+1.038*warp;
      vec2 fold=vec2(.68*cos(roll*.75),.39*sin(roll*.75));
      float column=length(q)-.393*(.5+.5*billow);
      float fringe=1.051*length(q+fold)+.19;
      float taper=smoothstep(.012,.316,h)*(1.-smoothstep(1.631,3.061,h));
      float mass=min(column,fringe)+(.541-fine)*3.311;
      float density=(1.-smoothstep(.183,1.31,mass))*(.061+1.378*med)*taper;
      float glow=1.-smoothstep(.046,.346,abs(h-.323));
      float spark=1.-smoothstep(.0,.51,abs(h-.647));
      vec3 hot=vec3(.131,.008,.014)*glow+vec3(.053,.008,.002)*spark;
      vec3 cold=vec3(.042,.043,.129)*(.32+.75*small);
      float facing=clamp(.155+1.541*fine+.103*sin(roll)-.244*q.y,.11,1.37);
      vec3 cloud=(cold+hot)*facing;
      float extinction=exp(-5.01*density*dt);
      source+=cloud*trans*(1.-extinction);
      trans*=extinction;
    }
    return c*trans+source;
  }
  vec3 atmosphereLayer(vec3 c,vec3 p,vec3 ray,float d,float phase) {
    vec3 o=eye[3].xyz;
    float west=smoothstep(.63,.98,-ray.x);
    float night=smoothstep(.2,3.86,o.x)*smoothstep(.26,.86,-ray.z);
    float sax=(1.-smoothstep(-1.1,1.3,o.x))*smoothstep(.48,.86,-ray.z);
    float farAway=smoothstep(24.,141.,d);
    float rise=1.-smoothstep(97.,140.,p.y);
    float gully=1.-smoothstep(43.,123.,p.y);
    float haze=1.-smoothstep(.017,.162,amount(c));
    vec2 q=vec2(ray.x+.63*ray.z,ray.y)+vec2(-.00067*seconds,.0);
    vec2 tide=q*vec2(2.73,1.15);
    float low=texture2D(weather,tide*.186).r;
    float f=texture2D(weather,tide+.142*low).r;
    float tall=texture2D(weather,tide*vec2(4.11,.256)).r;
    float high=texture2D(weather,tide*vec2(.67,2.122)+phase*.03).r;
    float column=smoothstep(.234,.77,tall*.56+high*.19+low*.25);
    float brush=.47*f+.2*low+.157*high+.173*phase;
    float fog=clamp((brush-.291)*2.45,.0,1.);
    // Over the roofs the coldest wash falls into the base of a tower.
    // Broken slivers of claret rise out of the streets behind the spires.
    float valley=smoothstep(11.,67.,p.y)*(1.-smoothstep(87.,157.,p.y));
    float wall=night*(.21+.79*farAway);
    vec3 berry=vec3(.186,.012,.054);
    vec3 blue=vec3(.018,.029,.101);
    float purpleHaze=clamp(column*.87+.44*fog-.21,.0,1.);
    float cap=1.-smoothstep(184.,315.,p.y);
    float openSky=smoothstep(697.,997.,d);
    if(openSky<.999) {
      c*=1.-haze*vec3(.35,.44,.235)*wall*(1.-.26*column);
      c+=berry*(.042+.29*valley)*purpleHaze*haze*wall*(.28+.47*farAway)*cap;
      c+=blue*(.15+.39*fog)*wall*(.39+.51*gully)*cap;
      c=mix(c,c*vec3(.729,.831,.943)+vec3(.001,.003,.007),sax*rise*.823*haze);
      c=mix(c,vec3(.021,.047,.118),(.061+.194*fog)*sax*gully);
      c*=1.-west*haze*(.11+.26*farAway);
      c+=vec3(.037,.009,.024)*west*rise*column*.93;
      c+=vec3(.018,.018,.043)*west*(.13+.44*valley)*fog;
    } else {
      float moonlit=smoothstep(.053,.48,c.b);
      c*=1.-sax*vec3(.53,.463,.426)*smoothstep(.016,.23,ray.y)*(1.-moonlit);
      c+=sax*vec3(.094,.16,.295)*moonlit;
      float lip=exp2(-abs(ray.y-.007)*73.);
      float scatter=exp2(-abs(ray.y-.019)*36.);
      c+=sax*(vec3(.039,.008,.013)*lip+vec3(.002,.003,.014)*scatter)
          *(.295+.61*fog);
      c=mix(c,vec3(.014,.03,.078),wall*clamp(.27+.59*fog,.0,1.));
    }
    return c;
  }
  // A single optical depth calculation for smoke floating below the five
  // shades. A near arm blocks only the light that was behind it.
  vec3 glints(vec3 c,vec3 p,float phase) {
    if(p.x<7.934||p.x>12.57||p.z<1.914||p.z>11.11||p.y<96.87||p.y>99.37)return c;
    float noise=phase-.5;
    if(p.x>9.88){
      // Only the arch returns are hot. The pale labels and blue glass
      // stay legible in the colder light rising from the bottles below.
      float bank=smoothstep(9.88,10.94,p.x)*smoothstep(96.87,97.29,p.y)*
                 (1.-smoothstep(99.113,99.37,p.y))*smoothstep(1.914,2.219,p.z)*
                 (1.-smoothstep(10.69,11.11,p.z));
      float warm=smoothstep(.019,.097,c.r-c.b*.546);
      float upper=smoothstep(97.39,98.39,p.y);
      c*=mix(vec3(1.),mix(vec3(.658,.718,.91),vec3(.488,.624,.792),upper),bank*warm);
      c+=bank*vec3(.0009,.0034,.0164)*(1.-upper*.793)*(.67+.81*noise);
      return c;
    }
    if(p.x>8.123&&p.x<8.939&&p.z>3.291&&p.z<7.288&&p.y>98.492){
      float index=clamp(floor((p.z-3.2)/.83),0.,4.);
      vec2 center=vec2(8.41+.047*index,3.615+.83*index);
      vec2 q=(p.xz-center)/((.229-.009*index)*vec2(1.,.463+.015*index));
      float tail=index*.25;
      if(p.y<98.549){
        // A small white core under the amber shade and a darker rim.
        float bulb=1.-smoothstep(.029,.093,dot(q,q));
        c*=mix(vec3(.727,.731,.736),vec3(.884,.866,.84),bulb);
        c+=vec3(.267,.249,.208)*bulb;
      } else {
        float lip=exp2(-39.*abs(p.y-98.553));
        float gleam=exp2(-12.*abs(q.x+.786-.52*(p.y-98.55)));
        c+=vec3(.0091,.0131,.024)*(.13+.87*tail)*(.273+.943*gleam+.376*lip);
        c+=vec3(.048,.037,.024)*lip*(.13+.46*tail);
      }
      return c;
    }
    if(p.x<8.632&&p.y>96.894&&p.y<97.106){
      // A sliver of light runs around the curved brass nosing, fading
      // between the five reflected pools from the lamps above.
      vec2 rail=vec2(p.x-8.295,max(0.,abs(p.z-6.626)-4.046));
      float r=length(rail);
      float pool=.753+.247*cos(7.57*(p.z-3.61));
      float glint=exp2(-125.*abs(p.y-97.0495))+.256*exp2(-124.*abs(p.y-96.985));
      float band=1.-smoothstep(.007,.035,abs(r-.317));
      c+=vec3(.037,.061,.102)*band*pool*glint*(.9+noise);
      if(abs(p.x-8.57)<.013 && p.y>97.099)c+=vec3(.077,.107,.158)*pool;
    }
    return c;
  }
  vec3 barAir(vec3 c,vec3 ray,float d,float phase) {
    c=glints(c,eye[3].xyz+ray*d,phase);
    vec3 center=vec3(8.718,97.791,5.68);
    vec3 inv=vec3(1.042,1.14,.318);
    vec3 origin=(eye[3].xyz-center)*inv;
    vec3 slope=ray*inv;
    float t=clamp(-dot(slope,origin)/max(.001,dot(slope,slope)),.0,d);
    vec3 smog=origin+slope*t;
    float r=dot(smog,smog);
    if(r>3.14 || t<.03)return c;
    vec3 world=smog/inv+center;
    vec2 q=vec2(world.x*.411+world.z*.071,world.y*.461);
    vec2 wind=vec2(seconds*.0021,-seconds*.0071);
    float f=texture2D(weather,q+wind).r;
    float g=texture2D(weather,1.58*q+wind*1.86-.115*f).r;
    float cotton=.46*f+.39*g+.15*phase;
    float dim=1.-smoothstep(.073,.42,amount(c));
    float envelope=1.-smoothstep(.022,1.65,r);
    float mass=envelope*envelope*(.18+.38*cotton);
    mass*=smoothstep(2.38,4.51,d)*smoothstep(.51,2.81,t)*dim;
    vec3 smoke=vec3(.046,.061,.155)*(1.21+.25*smoothstep(.29,.61,cotton));
    return mix(c,smoke,mass);
  }
  vec3 edgeGilding(vec3 c,vec3 p,float z,float d,float phase) {
    if(p.y<96.05 || p.y>98.171)return c;
    float sax=1.-smoothstep(.41,.73,length(p.xz-vec2(-3.,-14.16)));
    float blonde=1.-smoothstep(.402,.637,length(p.xz-vec2(8.69,3.79)));
    float ruby=1.-smoothstep(.414,.792,length(p.xz-vec2(7.594,3.405)));
    float lady=max(blonde,ruby);
    float watch=1.-smoothstep(.352,.661,length(p.xz-vec2(6.,-15.87)));
    if(sax+lady+watch<=.001) return c;
    vec2 delta=pitch*clamp(.00107/pitch.y,.72,2.39);
    vec2 x=vec2(delta.x,.0),y=vec2(.0,delta.y);
    vec4 nearDepth=vec4(axialDistance(vUv-x),axialDistance(vUv+x),
                        axialDistance(vUv+y),axialDistance(vUv-y));
    vec4 stop=smoothstep(vec4(.029),vec4(.218),nearDepth-z);
    vec2 rim=vec2(stop.y-stop.x,stop.z-stop.w);
    float contour=clamp(length(rim),.0,1.);
    float up=clamp(rim.y,.0,1.);
    vec3 light=vec3(0.);
    if(lady>0.) {
      vec2 side=normalize(vec2(mix(-.807,.723,blonde),.757));
      float warm=smoothstep(.21,.86,dot(rim,side));
      float hair=smoothstep(97.061,97.717,p.y);
      light+=vec3(.508,.213,.131)*warm*(.12+.68*hair);
      light+=vec3(.179,.244,.374)*up*hair*warm;
      float edgeHair=smoothstep(97.357,97.59,p.y);
      light+=vec3(.103,.183,.296)*up*edgeHair*(.133+.641*warm+.169*contour);
      light+=vec3(.011,.022,.084)*contour*(1.-warm)*(.448+.132*edgeHair);
      light*=lady;
    }
    if(sax>0.) {
      vec2 a=vec2(-.94,.32), b=vec2(.94,.32);
      float rimred=smoothstep(.01,.86,dot(a,rim));
      float rimblue=smoothstep(.03,.68,dot(b,rim));
      float face=smoothstep(97.426,97.622,p.y);
      light+=sax*(vec3(.208,.032,.011)*rimred+vec3(.032,.071,.221)*rimblue)
                 *(.617+.45*face);
    }
    light+=vec3(.019,.031,.087)*watch*contour*(.11+.36*up);
    return c+light*(.30+.93*phase)*smoothstep(.28,.97,d);
  }
  // A distant cornice catches one hairline of cobalt. The shadow just
  // behind it is darker than a flat black perimeter, and disappears across
  // the glass where two adjacent pieces are at the same depth.
  vec3 etchedDistrict(vec3 c,vec3 ray,float z,float phase) {
    if(z>893.)return c;
    float thin=clamp(.00074/pitch.y,.84,1.986);
    vec2 v=pitch*thin;
    vec2 nearOffset=vec2(v.x,v.y*.246);
    vec2 topOffset=vec2(v.x*.131,v.y);
    float bound=1./max(z,.03);
    vec4 jumps=vec4(axialDistance(vUv-nearOffset),axialDistance(vUv+nearOffset),
                      axialDistance(vUv+topOffset),axialDistance(vUv-topOffset));
    jumps=jumps*bound-1.;
    vec4 rims=smoothstep(vec4(.011),vec4(.121),jumps);
    vec4 shadows=smoothstep(vec4(.032),vec4(.18),-jumps);
    float rear=max(shadows.x*.82,shadows.y);
    float edge=clamp(.17*rims.y+.48*rims.x+.732*rims.z-.21*rims.w,.0,1.);
    float quiet=1.-smoothstep(.03,.146,amount(c));
    float dist=1.-smoothstep(184.,496.,z);
    float grade=.48+.581*phase;
    float footing=1.-smoothstep(.13,.44,-ray.y);
    vec3 edgeLight=vec3(.003,.009,.029)*(.42+.58*footing);
    float incision=.29*rear+.19*shadows.z-.087*shadows.w;
    c*=1.-min(.51,incision)*dist*grade;
    c+=edgeLight*grade*dist*edge*quiet;
    return c;
  }
  // The scarlet fanlight is set into the oblique wall of the Crown Room.
  // Intersect a ray from a warm pendant inside the room with the real
  // seven-leaf grille. Its projection follows the nosings and risers of
  // each marble step, with softer edges farther from the reveal.
  vec3 crownLight(vec3 c,vec3 p,vec3 n,vec3 ray){
    vec3 q=p-vec3(4.105,96.324,-16.233);
    q.xz=mat2(.982936,.183947,-.183947,.982936)*q.xz;
    if(abs(q.x)>2.37||q.z<-.35||q.z>4.62||q.y<-.39||q.y>5.36)return c;
    float spread=max(.0,q.z-.118);
    vec2 sourceXY=vec2(-.227,2.31);
    vec2 crossing=mix(sourceXY,q.xy,2.48/(2.48+spread));
    float top=length(vec2(crossing.x,max(.0,crossing.y-2.792)));
    float blur=.005+.022*spread;
    float edge=max(top-.644,.087-crossing.y);
    float frame=1.-smoothstep(-blur,blur,edge);
    float upright=abs(fract(crossing.x/.181)-.5)*.181;
    float rail=min(abs(crossing.y-1.164),abs(crossing.y-.375));
    rail=min(rail,abs(crossing.y-2.115));
    float mullion=smoothstep(.020-blur,.020+blur,upright);
    float bars=smoothstep(.032-blur,.032+blur,rail)*mullion;
    float tread=(1.-smoothstep(.09,.23,q.y))*smoothstep(.0,.924,n.y);
    float overlap=smoothstep(.218,.562,spread)*(1.-smoothstep(2.78,4.62,spread));
    float spill=frame*overlap*tread*(.12+.88*bars)/(1.+.43*spread*spread);
    c+=vec3(.044,.0022,.0071)*spill;
    // A hint of the room shows through the individual panes. Keep the
    // bronze glazing bars opaque and the spectator in silhouette.
    float pane=frame*(1.-smoothstep(.004,.015,abs(q.z-.083)));
    float wine=.35+.65*smoothstep(.68,2.68,q.y);
    float slice=exp2(-11.*abs(q.x+.152*q.y-.348));
    c+=vec3(.042,.0012,.0069)*pane*wine*(.52+slice);
    vec3 toLamp=vec3(5.243,99.952,-15.716)-p;
    float d2=max(.0001,dot(toLamp,toLamp));
    vec3 L=toLamp*inversesqrt(d2);
    float incidence=max(.0,dot(n,L));
    float returnLight=pow(max(.0,dot(reflect(ray,n),L)),21.);
    float casing=1.-smoothstep(.168,.71,spread);
    float pool=(.14+.714*incidence+.711*returnLight)/(.318+d2);
    c+=vec3(.051,.022,.0052)*pool*casing*(1.-pane);
    return c;
  }
  vec3 negative(vec3 c,float phase) {
    float z=axialDistance(vUv);
    vec3 ray=mat3(eye)*viewPoint(vUv,z);
    float d=length(ray);
    vec3 p=ray+eye[3].xyz;
    vec3 face=cross(dFdx(p),dFdy(p));
    vec3 normal=face*inversesqrt(max(1.e-24,dot(face,face)));
    ray/=max(.042,d);
    float focus=smoothstep(9.,66.,z);
    float farAway=smoothstep(72.,239.,z);
    float frost=smoothstep(4.,19.,z);
    // The far windows disappear into one another a little before the
    // charcoal risers of the nearest cornices lose their definition.
    float height=clamp(.00062/pitch.y,.74,1.623);
    float panorama=survey(ray);
    float scope=smoothstep(12.,28.,z)*panorama;
    vec2 b=pitch*height*(.61+.39*focus+.31*farAway+.21*phase);
    b*=mix(1.,.886+.113*phase,scope);
    // Keep subpixel roof lights together around the centre sample.
    float remote=scope*smoothstep(62.,186.,z);
    b*=1.-.417*remote;
    vec2 a=vec2(b.x,-b.y);
    vec3 ink=.25*(texture2D(source,vUv+b).rgb+texture2D(source,vUv-b).rgb+
                    texture2D(source,vUv+a).rgb+texture2D(source,vUv-a).rgb);
    float brighter=smoothstep(.02,.38,amount(ink)-amount(c));
    float bleed=(.49+.12*frost+.11*farAway)*(1.-.62*brighter);
    bleed*=1.-scope*(.062+.43*brighter);
    c=mix(c,ink,bleed);
    if(z>13.) {
      vec3 soot=c;
      if(scope<.999)c=atmosphereLayer(c,p,ray,d,phase);
      if(scope>.001)c=mix(c,inversion(etchedDistrict(soot,ray,z,phase),ray,d),scope);
    }
    else {
      float strength=1.-smoothstep(.068,.257,amount(c));
      float floor=(1.-smoothstep(96.037,96.423,p.y))*smoothstep(95.78,96.,p.y);
      float west=1.-smoothstep(-8.,-3.11,p.x);
      float south=smoothstep(5.79,8.281,p.x)*smoothstep(-.01,.84,p.z);
      float atRail=1.-smoothstep(-13.,-7.,p.z);
      c*=1.-strength*(.116+.161*atRail+.218*floor+.139*west);
      c=counterReflection(c,p,phase);
      c=castShades(c,p);
      if(p.x>2.21&&p.x<7.56&&p.z< -10.87)c=crownLight(c,p,normal,ray);
      if(p.y<96.78&&p.x>6.2&&p.x<10.4&&p.z>1.64&&p.z<11.4){
        float lamp=.5+.5*cos((p.z-3.615)*7.57);
        float shade=exp2(-4.35*abs(p.x-7.91));
        float low=1.-smoothstep(96.024,96.74,p.y);
        float edge=smoothstep(1.65,2.56,p.z)*(1.-smoothstep(10.24,11.37,p.z));
        float glow=exp2(-1.92*abs(p.x-7.46));
        c*=1.-shade*low*edge*.53;
        c+=vec3(.014,.0027,.0031)*glow*(.29+.71*lamp)*low*edge;
      }
      float bar=smoothstep(.47,2.49,eye[3].x)*(1.-smoothstep(10.39,12.99,z));
      if(bar>.001)c=mix(c,barAir(c,ray,d,phase),bar);
      c=edgeGilding(c,p,z,d,phase);
    }
    if(eye[3].z<1.79&&eye[3].x<4.17)c=lanternSmoke(c,ray,d,phase);
    return c;
  }
  vec3 silverPrint(vec3 c,float phase) {
    float peak=amount(c);
    float k=smoothstep(.065,.275,peak);
    vec3 floor=vec3(.0108,.0305,.047);
    float cool=1.-smoothstep(.061,.209,peak);
    float shadow=1.-smoothstep(.018,.146,peak);
    // Narrow the whites. A cool blue-black base is visible even where
    // there is no reflected light at all.
    vec3 deep=floor+vec3(.927,.885,.923)*max(vec3(0.),c-vec3(.031,.045,.054));
    vec3 dye=max(vec3(0.),(c-.032)*1.017);
    vec3 ink=mix(dye,deep,cool);
    ink=mix(ink,c*.987,smoothstep(.341,.91,peak));
    float neutral=dot(ink,vec3(.28,.59,.13));
    ink=mix(ink,vec3(neutral),.044*k);
    float emulsion=phase-.5;
    ink*=1.+emulsion*(.071+.086*cool);
    return ink;
  }
`
