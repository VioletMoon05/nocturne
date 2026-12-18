import { GAS_SHADOW } from './standards.js'

// The offices across the alley have the same blue-black stone as the close
// loggia. Their recessed amber sashes emerge through several colder layers
// of air before becoming pinpoints over the copper-lit streets below.
export const BOULEVARD=/* glsl */ `
  ${GAS_SHADOW}
  uniform sampler2D lanterns;
  vec3 suspendedLight(float z){
    // A half-size beam can straddle the dark side of a coat and the
    // illuminated shop behind it. Reconstruct the four participating
    // rays and weight only the light that reaches this surface.
    vec3 light=vec3(.0);
    if(!ultra||z>82.){
      light=textureLod(lanterns,vUv,0.).rgb;
    }else{
      vec2 size=vec2(textureSize(lanterns,0));
      vec2 t=vUv*size-.5;
      vec2 corner=floor(t),f=fract(t);
      float weight=.0;
      float reach=.131+.038*z;
      for(int i=0;i<4;i++){
        vec2 d=vec2(float(i%2),float(i/2));
        vec2 uv=(corner+d+.5)/size;
        vec2 k=mix(1.-f,f,d);
        float gap=abs(axialDistance(uv)-z);
        float w=k.x*k.y*(1.-smoothstep(reach,3.1*reach,gap));
        light+=textureLod(lanterns,uv,0.).rgb*w;
        weight+=w;
      }
      light/=max(.37,weight);
    }
    return light;
  }
  vec3 streetKey(vec3 c,vec3 world,float up,float gloss){
    for(int i=0;i<4;i++){
      vec4 light=standards[i];
      if(light.w<.001)continue;
      vec3 q=world-light.xyz;
      float radius=length(q.xz);
      if(radius>6.6||q.y>-.5)continue;
      float fade=light.w*(1.-smoothstep(2.6,6.6,radius));
      float shadow=lampBlock(q,i,1.35);
      float beam=1.-smoothstep(.19,1.21,radius/(-q.y));
      float angle=.29+.71*max(.0,up);
      float energy=8./(4.+dot(q,q));
      float strength=fade*(1.-.71*gloss);
      c*=1.-vec3(.61,.56,.39)*strength*shadow;
      c+=strength*angle*energy*beam*(1.-shadow)*(vec3(.076,.042,.017)+.65*c);
    }
    return c;
  }
  uniform sampler2D spillMap;
  uniform float raisedTrack;
  // The north viaduct cuts the moon into narrow bars across roofs and
  // pavement. Shadows land eight to twelve metres below the railway.
  float railShade(vec3 p) {
    if(raisedTrack<.5||abs(p.x+24.)>10.||p.y>13.42)return .0;
    float x=p.x+24.+.132*max(0.,12.1-p.y);
    float z=p.z-.017*(12.1-p.y);
    float ceiling=(1.-smoothstep(12.11,13.42,p.y))*(1.-smoothstep(177.,195.,abs(z)));
    float beam=1.-smoothstep(.13,.739,abs(fract(z*.5+.5)-.5)*2.);
    float span=1.-smoothstep(2.85,4.9,abs(x));
    float rail=1.-smoothstep(1.19,1.911,abs(abs(x)-1.74));
    float station=1.-smoothstep(10.26,13.,min(abs(z+48.),abs(z-96.)));
    float walk=1.-smoothstep(5.31,7.04,abs(x));
    return ceiling*mix(span*(.72+.23*beam+.05*rail),walk,station)*raisedTrack;
  }
  // A cold blue seam runs up the viaduct to the northern station. Scarlet
  // and honey are concentrated along the theatres opposite Star Avenue.
  float electric(vec2 xz) {
    float rails=1.-smoothstep(9.,45.,abs(xz.x+24.));
    float estuary=smoothstep(68.,161.,xz.x);
    float north=1.-smoothstep(-111.,-14.,xz.y);
    return clamp(.064+.296*estuary+.329*north+rails*.789+.151*sin(.034*xz.x+.017*xz.y),.0,1.);
  }
  float playhouse(vec2 xz){
    return 1.-smoothstep(7.1,43.61,length((xz-vec2(48.,33.61))*vec2(.87,1.2)));
  }
  vec3 nightStreets(vec3 color,vec3 p,float d,vec3 ink,float wind,float phase,float lit,float land){
    float cover=1.-smoothstep(16.,51.,p.y);
    if(cover<.001)return color;
    vec2 local=abs(p.xz-48.*floor((p.xz+24.)/48.));
    float foot=smoothstep(11.911,14.22,max(local.x,local.y));
    float gate=(1.-smoothstep(111.,227.,d))*cover;
    float shops=smoothstep(.8,2.7,p.y);
    float closed=1.-smoothstep(11.7,13.16,max(local.x,local.y));
    gate*=1.-closed*(1.-smoothstep(3.5,7.23,p.y));
    float cold=electric(p.xz);
    float warm=playhouse(p.xz);
    // Keep reflected tube light on the paving. Cloth, leather and tyres
    // immediately above it receive the much fainter diffuse return.
    float street=land*(1.-smoothstep(.072,.231,p.y));
    float m=smoothstep(5.1,29.,d);
    float bright=smoothstep(.136,.714,amount(ink));
    float lamp=smoothstep(.041,.349,ink.r-ink.b);
    float sun=clamp(bright*.82+lamp*.46,.0,1.);
    float glint=clamp(dot(ink,vec3(.962,1.107,.649)),.0,1.);
    float honey=smoothstep(.007,.039,ink.r-.903*ink.b);
    float frost=(1.-sun)*(.462+.538*cold)*(1.-.881*honey);
    vec3 coolTint=mix(vec3(.821,.947,1.04),vec3(.544,1.432,1.181),cold);
    vec3 shifted=color*mix(coolTint,vec3(1.124,.751,.749),warm*.716);
    // A small amount of the existing blue key is redirected into cyan.
    // Color restricted to the nonluminous surfaces below head level here.
    float moon=max(0.,color.b-color.r*.94);
    shifted+=vec3(.024,.321,.167)*moon*cold;
    vec3 c=mix(color,shifted,frost*(1.-lit*.849));
    float wallShade=railShade(p)*(1.-sun);
    float station=raisedTrack*(1.-smoothstep(2.7,5.212,abs(p.x+24.)))*smoothstep(11.767,12.419,p.y);
    c*=1.-.284*(1.-sun)*station*(1.-smoothstep(12.62,13.873,p.y));
    c*=mix(vec3(1.),vec3(.371,.442,.511),wallShade);
    float penumbra=exp2(-33.*max(.0,amount(ink)));
    float dull=(.926+.124*phase)*(.734+.391*wind);
    float lowMist=smoothstep(1.7,8.37,d)*(1.-smoothstep(4.56,20.1,p.y));
    c+=vec3(.00067,.00381,.00493)*cold*lowMist*m*(.4+.6*frost)*dull;
    c+=vec3(.0061,.00034,.00061)*warm*lowMist*.591*dull;
    // Through the car windows below the theatre, the ruby marquee throws
    // a narrow red rim in the stone behind the passing pools of amber.
    float line=1.-smoothstep(.24,1.31,abs((p.x-46.8)*.106));
    float parterre=warm*line*(1.-smoothstep(7.41,15.31,abs(p.z-35.1)));
    c+=vec3(.019,.0008,.00187)*parterre*foot*(.381+2.23*glint)*dull;
    float amber=lamp*(1.-.86*bright);
    c+=vec3(.197,.011,.002)*color.r*amber*(.618+.381*warm);
    // Light shed by tube glass. Fresnel glints and the copper grain of a
    // curb crest appear underneath the letters. Actual reflections remain.
    if(d<93. && p.y<7.51){
      // Keep the spatial falloff fixed to the stone. Only the wet surface
      // receives a slow distortion, below a tenth of a metre on either axis.
      float u=street>.004 ? texture2D(weather,p.xz*vec2(.128,.071)+vec2(.0069,-.009)*seconds).r : .5;
      vec2 smear=vec2(.178,.139)*(u-.5);
      vec3 neon=texture2D(spillMap,(p.xz+street*smear)/384.+.5).rgb;
      float height=1.-smoothstep(5.117,7.51,p.y);
      float deck=street*(.018+.204*glint+.026*wind+.043*u);
      float velvet=(1.-street)*(.0011+.109*glint+.017*penumbra*shops*foot)*(.227+.68*shops);
      float dynamic=(1.-smoothstep(59.,93.,d))*height;
      c+=neon*(deck+velvet)*dynamic*(.791+.409*u);
      c+=neon*color*.513*dynamic*(1.-.52*bright);
    }
    return mix(color,c,gate);
  }

  vec2 kerbLamp(vec2 p) {
    vec2 block=floor((p+24.)/48.);
    vec2 grid=p-48.*block;
    vec2 s=step(vec2(0.),grid);
    bool tram=abs(block.x)<3. && (block.y==0. && s.y>0. || block.y==1. && s.y==0.);
    bool along=mod(block.x+block.y+s.x+s.y,2.)==0. || tram;
    return 48.*block+(2.*s-1.)*(along?vec2(12.10,17.006):vec2(17.006,12.10));
  }
  vec3 granite(vec3 color,float z,float d,float phase,float wall,float rooms) {
    // A thin ink contour appears only on the occluded side of a reveal.
    // The facing edge of a sill picks up a blue line, broken by the paper.
    vec2 texel=pitch*clamp(.00091/pitch.y,.97,2.83);
    vec2 x=vec2(texel.x,.0),y=vec2(.0,texel.y);
    vec4 adjacent=vec4(axialDistance(vUv-x),axialDistance(vUv+x),
                        axialDistance(vUv+y),axialDistance(vUv-y));
    vec4 diff=adjacent-z;
    float width=.0092+.00093*z;
    vec4 stop=smoothstep(vec4(width),vec4(.081+.0077*z),-diff);
    vec4 face=smoothstep(vec4(width),vec4(.103+.0143*z),diff);
    float strength=(1.-smoothstep(52.,144.,z))*(.826+.267*phase);
    float screen=clamp((stop.x+stop.y)*.64+stop.z*.854+stop.w*.434,.0,1.);
    float bevel=clamp(.762*face.z+.263*face.w+.469*face.x+.291*face.y,.0,1.);
    float shine=.559*bevel+.297*face.z;
    // The dark frame catches a little blue light from the sky and a
    // reflected trace of the gold inside a window along the bottom edge.
    vec3 lamp=texture2D(closeGlow,vUv+y*1.92).rgb;
    vec3 head=vec3(.014,.024,.044)*shine*wall+
              min(vec3(.069,.027,.009),lamp*vec3(.481,.279,.156))*screen;
    color*=1.-strength*(.489+.163*wall)*screen;
    color+=head*strength*(1.-rooms);
    return color;
  }
  // The back wall is lit below each bottle. In front, the pendant cones
  // touch a single low volume of cigarette smoke over the white marble.
  // The film at the Opal Room bar uses this same pale blue occlusion.
  vec3 june(vec3 c,vec3 eyePos,vec3 world,vec3 ray,float d,float phase) {
    vec3 size=vec3(.131,.923,.662);
    vec3 center=vec3(.0,1.856,42.994);
    vec3 o=(eyePos-center)*size;
    vec3 v=ray*size;
    float inv=1./max(.0001,dot(v,v));
    float at=-dot(o,v)*inv;
    vec3 hit=o+v*at;
    float stripe=dot(hit,hit);
    if(stripe<1.417) {
      float run=sqrt(max(.0,(1.417-stripe)*inv));
      float a=max(0.,at-run),b=min(d,at+run);
      if(b>a) {
        vec3 spot=eyePos+ray*(a+.537*(b-a));
        vec2 drift=vec2(.00341,-.00637)*seconds;
        vec2 q=vec2(.168*spot.x+.19*spot.z,.341*spot.y-.106*spot.z);
        float billow=texture2D(weather,q+drift).r;
        float puff=texture2D(weather,q*1.82-.168*billow+drift*1.369).r;
        float rolls=.463*billow+.426*puff+.111*phase;
        float height=smoothstep(.327,1.291,spot.y)*(1.-smoothstep(2.476,3.179,spot.y));
        float density=height*(1.-smoothstep(.14,1.397,stripe));
        float opacity=1.-exp2(-.179*(b-a)*density*(.371+1.341*rolls));
        vec3 vapor=vec3(.044,.063,.127)*(.711+.579*rolls);
        c=mix(c,vapor,opacity*(1.-.711*smoothstep(.116,.419,amount(c))));
      }
    }
    vec3 s=world-center;
    if(abs(s.x)>9.||abs(s.z)>6.1||world.y>5.81)return c;
    float y=world.y;
    float z=world.z;
    float x=world.x;
    float busy=1.-smoothstep(5.29,6.241,abs(x));
    float overhead=1.-smoothstep(2.50,2.829,y);
    float plinth=1.-smoothstep(1.139,1.297,y);
    float bracket=1.-smoothstep(.731,1.098,abs(z-43.126));
    float bronze=busy*plinth*bracket;
    float recline=1.-smoothstep(.061,.183,abs(y-.906));
    float stool=1.-smoothstep(.31,.49,abs(z-41.671));
    // A small outcrop in the stone lip shades the lower brass and leaves
    // a slender red edge on the seat nearest the gallery window.
    float shade=1.-smoothstep(41.585,41.629,z-.109*cos(x*2.447));
    float overhang=plinth*busy*stool*(.317+.509*shade);
    c*=1.-bronze*vec3(.46,.39,.28);
    c*=1.-vec3(.78,.74,.52)*overhang;
    c+=busy*stool*recline*(1.-shade)*vec3(.013,.003,.017);
    float lower=1.-smoothstep(.111,.201,y);
    float floorUnder=busy*lower*(1.-smoothstep(.229,1.276,abs(z-42.112)));
    c*=1.-.553*floorUnder;
    float band=1.-smoothstep(2.66,5.617,abs(s.z));
    float tip=exp2(-2.24*abs(z-45.121));
    float slit=abs(fract((y-1.68)/.724+.5)-.5);
    float strip=exp2(-5.731*slit)*smoothstep(1.411,1.641,y)*(1.-smoothstep(3.23,3.66,y));
    float intensity=smoothstep(.03,.131,c.r);
    c+=vec3(.074,.038,.018)*strip*tip*intensity*busy;
    float lit=exp2(-2.687*abs(fract(x/1.721+.5)-.5));
    float beam=exp2(-1.968*abs(z-42.843));
    c+=vec3(.002,.004,.011)*busy*overhead*lit*beam*(1.-plinth);
    return c;
  }
  vec3 boulevard(vec3 inputColor,vec3 emulsion,float phase,vec2 contact,float surfaceUp) {
    float z=axialDistance(vUv);
    vec3 lightRay=mat3(eye)*viewPoint(vUv,z);
    float d=length(lightRay);
    vec3 ray=lightRay/max(.007,d);
    vec3 start=eye[3].xyz;
    vec3 p=start+lightRay;
    // Use the surface normal from the lighting pass to separate raised
    // heels and tyre sidewalls from level or gently inclined paving.
    float up=max(.0,surfaceUp);
    float upright=smoothstep(.19,.823,up*up);
    float paving=(.071+.929*upright)*(1.-contact.y*.931);
    float land=mix(paving,1.,smoothstep(8.4,15.3,d));
    float inkAmount=amount(inputColor);
    float lower=1.-smoothstep(.136,.43,p.y);
    float streetLevel=1.-smoothstep(3.81,7.63,p.y);
    float wall=smoothstep(4.71,8.17,p.y);
    float near=1.-smoothstep(11.,24.,d);
    float canyon=smoothstep(42.,161.,d);
    float mid=smoothstep(18.,72.,d);
    float far=smoothstep(87.,221.,d);
    float offices=wall*smoothstep(3.1,15.,d);
    float tungsten=smoothstep(.016,.144,inputColor.r-inputColor.b);
    float rooms=smoothstep(.082,.384,inkAmount);
    float lit=smoothstep(.321,.796,inkAmount);
    float trim=smoothstep(.016,.122,inkAmount);
    float shade=1.-smoothstep(.027,.134,inkAmount);
    float desk=1.-smoothstep(.21,2.36,p.y);
    vec2 bulb=kerbLamp(p.xz);
    float pool=1.-smoothstep(.92,6.81,length(p.xz-bulb));
    // Only suppress this bulb's direct pool. Other light still reflects
    // from the same stretch of pavement after a standard goes out.
    if(max(abs(bulb.x),abs(bulb.y))>178.)pool=0.;
    if(pool>.001)for(int k=0;k<unlitCount;k++){
      vec3 off=unlitStandards[k];
      if(distance(bulb,off.xy)<.89)pool*=off.z;
    }
    // One measured footprint for both diffusion and fine contrast.
    // Measure in the untouched negative. Reapply to the lit surface so
    // light from neighbouring pixels cannot fill a window recess.
    vec3 local=tap(source,clamp(.00127/pitch.y,.817,2.18)*(.94+.191*mid));
    const vec3 response=vec3(.262,.649,.089);
    float key=dot(response,emulsion);
    float average=dot(response,local);
    float cut=(key-average)/(.013+key+average);
    float steel=smoothstep(.441,1.54,p.y)*(1.-.731*lit);
    float strength=mix(.085,.345,steel)*smoothstep(1.51,8.79,d);
    float opacity=(.039+.055*mid+.019*offices)*(1.-.731*rooms);
    vec3 ink=mix(inputColor,local,opacity);
    ink*=1.+strength*cut;
    vec3 stone=mix(vec3(.469,.576,.727),vec3(.431,.624,.794),offices);
    stone=mix(stone,vec3(.471,.568,.672),lower);
    vec3 printColor=ink*stone+vec3(.00047,.00192,.00367)*shade;
    // The glass is yellow at its source, then burnt orange in the stone.
    // Umbers remain visible in darker frames without tinting the whole wall.
    vec3 heated=ink*vec3(.966,.996,.716);
    float amber=tungsten*(.34+.49*trim);
    printColor=mix(printColor,heated,amber*(.61+.39*rooms));
    printColor=mix(printColor,ink*vec3(.951,.948,.859),rooms*(1.-.283*wall));
    printColor*=1.-.111*wall*rooms;
    printColor+=ink*vec3(.135,.097,.047)*desk*trim;
    printColor+=ink*vec3(.132,.084,.042)*pool*pool*streetLevel;
    float wet=lower*tungsten*smoothstep(.028,.246,inkAmount);
    printColor+=vec3(.091,.041,.012)*ink.r*wet;
    if(d<144. && lower<.981) printColor=granite(printColor,z,d,phase,wall,rooms);
    // Finger-like rose light comes up between the roofs, while the towers
    // at either side stay dark enough to read the sashes and piers.
    vec2 drift=vec2(.00184,.00267)*seconds;
    vec3 sampleP=start+lightRay*.669;
    vec2 cloudUV=vec2(sampleP.x+.594*sampleP.z,.781*sampleP.y+.113*sampleP.x);
    float air=texture2D(weather,cloudUV*vec2(.017,.027)+drift).r;
    float twist=texture2D(weather,cloudUV*vec2(.036,.021)+.057*air-drift*.33).r;
    float lint=texture2D(weather,cloudUV*vec2(.208,.031)+.067*twist-drift*.163).r;
    float wisp=clamp((.481*air+.327*twist+.147*lint+.045*phase-.391)*3.1,.0,1.);
    float filament=smoothstep(.316,.811,lint-.09*twist+.073*phase);
    float plume=.678+.556*wisp;
    float abyss=exp2(-abs(ray.y+.019)*16.3);
    float slope=ray.y;
    float ridge=exp2(-abs(slope-.027+(.063*air-.034))*7.3);
    float tall=smoothstep(.123,.697,slope);
    float down=smoothstep(-.151,.031,slope);
    // Keep a gap in the mist between each nearby block and the next.
    float range=smoothstep(176.,422.,d);
    float suspended=.038*mid+.074*canyon+.175*far+.238*range;
    float haze=suspended*plume*(.321+.679*down)*(1.-.82*rooms);
    vec3 frost=mix(vec3(.112,.161,.228),vec3(.089,.138,.209),tall);
    frost+=vec3(.046,.038,.073)*(wisp-.126);
    float streetSide=electric(start.xz+min(42.,d*.346)*ray.xz);
    float dew=streetSide*(1.-smoothstep(.021,.33,slope));
    frost=mix(frost,vec3(.063,.188,.249)*(.76+.297*plume),dew);
    vec3 wine=vec3(.086,.016,.034)*(.207+1.096*filament)*ridge*(1.-.752*dew);
    vec3 rose=vec3(.142,.041,.012)*ridge*ridge*far*plume*(1.-.781*dew);
    // Keep the near faces cool against the more distant pools of gaslight.
    // The colder air under the railway and by the quay takes less red.
    float line=mid*(1.-.682*range)*(1.-tall);
    vec3 dusk=frost+wine+rose;
    dusk+=vec3(-.017,.031,.015)*line*(.46+.54*dew);
    if(z<optics.w*.96) {
      vec3 pigment=sqrt(max(vec3(.0),printColor));
      float profile=(1.-rooms)*smoothstep(99.,277.,d);
      // The bands of reflected blue are deepest across roofs and
      // lintels. Leave small, distant incandescent panes in front of it.
      float panes=smoothstep(.003,.129,ink.r-ink.b*.81);
      float stonework=mid*(1.-.573*range)*(1.-lower);
      vec3 base=mix(vec3(.823,.933,.952),vec3(.972,1.012,1.011),tall);
      pigment*=mix(vec3(1.),mix(base,vec3(1.173,1.096,1.034),panes),stonework);
      pigment*=1.-profile*vec3(.297,.134,.126)*(.431+.569*tall);
      pigment=mix(pigment,dusk,clamp(haze,.0,.719));
      pigment+=vec3(.078,.017,.012)*profile*abyss*filament;
      printColor=pigment*pigment;
    }
    // High above the eaves only a very cold seam of blue remains. The
    // warmer air in the long perspective is bounded by the last rooftops.
    if(z>=optics.w*.96) {
      float crown=1.-smoothstep(.026,.444,ray.y);
      vec3 opening=mix(vec3(.006,.012,.034),vec3(.022,.029,.083),crown);
      opening+=vec3(.035,.004,.011)*abyss*plume;
      opening*=.885+.239*wisp;
      float star=smoothstep(.076,.32,amount(inputColor));
      // Keep the cyclorama's cloud motion and the lunar halo in the gaps
      // between offices. Scattered avenue light falls off above the canyon.
      float streetHaze=(.095+.41*crown)*(1.-.927*star);
      printColor=mix(inputColor,opening,streetHaze);
    }
    if(z<optics.w*.96)printColor=nightStreets(printColor,p,d,ink,wisp,phase,lit,land);
    // The warm footlight on dry stone is much softer than a reflected
    // sign. Leave white specular highlights above the copper wash.
    float copper=smoothstep(.03,.24,printColor.r-printColor.b);
    printColor*=1.-vec3(.42,.38,.27)*lower*copper*(1.-lit)*land;
    vec3 pavement=groundLight(printColor,p,d);
    printColor=mix(pavement,printColor,.734*galleryMask(p));
    printColor=streetKey(printColor,p,surfaceUp,rooms);
    printColor=roadShadow(printColor,p,d,paving);
    vec3 lamplight=suspendedLight(z)*.25;
    float welcome=1.-smoothstep(.079,.36,inkAmount);
    float scatter=1.-exp2(-32.*amount(lamplight));
    printColor*=1.-scatter*.161;
    printColor+=lamplight*(.381+.619*welcome)*(.921+.158*phase);
    printColor+=vec3(.0091,.0044,.0023)*pool*pool*shade*desk*(.3+.7*wisp);
    if(abs(start.x)<22. && abs(start.z-43.)<16.37)
      printColor=june(printColor,start,p,ray,d,phase);
    printColor=galleryStone(printColor,p,ray,upright,d,phase);
    // The cast of a heel interrupts even the light reflected from a sign.
    printColor*=1.-contact.x*(.706+.27*land);
    // Preserve the calibrated projection and full-color harbor view.
    float theatre=1.-smoothstep(6.62,12.26,length(start.xz-vec2(48.,48.)));
    return mix(printColor,inputColor*(1.-contact.x),theatre);
  }
`
