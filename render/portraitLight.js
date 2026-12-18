import { COMPLEXION } from './complexion.js'
import { SITTING_LIGHT } from './roomLight.js'

// Selective colour separations for the terrace and the Opal Room.
// Each plane is keyed in world space, so that the turn of a head or the
// lift of a wrist moves the pool of colour across the actual silhouette.
export const PORTRAIT=/* glsl */ `
  #if defined(OPAL) && (defined(INK_PORTRAIT) || defined(INK_INSTRUMENT))
    uniform vec2 sitter;
    #if defined(ahTilt) && defined(INK_PORTRAIT) && !defined(INK_COMPANY)
      uniform sampler2D nScuff;
    #endif
    ${COMPLEXION}
    ${SITTING_LIGHT}
    float plane(float a,float b,float t) {
      float w=clamp(fwidth(t)*.44,.0,.074);
      return smoothstep(a-w,b+w,t);
    }
    vec3 brassBand(vec3 p,vec3 pigment,vec3 n,vec3 v,float nv) {
      vec3 ray=reflect(-v,n);
      float plane=smoothstep(.0014,.067,pigment.r);
      vec3 metal=vec3(.0013,.0031,.0060)+pigment*vec3(.057,.039,.079);
      float lamp=pow(max(.0,dot(ray,normalize(vec3(-.79,.47,-.29)))),6.);
      float bar=1.-smoothstep(.01,.075,abs(ray.x+.536));
      float moon=1.-smoothstep(.008,.048,abs(ray.y-.19));
      float sash=1.-smoothstep(.011,.044,abs(ray.z+.227));
      float glint=pow(max(.0,dot(ray,normalize(vec3(-.12,.95,.216)))),54.);
      float edge=1.-smoothstep(.02,.194,nv);
      metal+=vec3(.368,.042,.028)*(bar*.56+lamp*.14+edge*.07)*plane;
      metal+=vec3(.083,.108,.213)*(moon*.86+sash*.59)*(.20+.80*plane);
      metal+=vec3(.462,.296,.161)*(sash*.41+glint*.67)*plane;
      metal+=vec3(.487,.329,.225)*plane*smoothstep(.51,.886,n.y);
      return metal;
    }
    vec3 silhouette(vec3 p,vec3 pigment,vec3 n,vec3 v,float nv,float sax) {
      vec3 toMoon=normalize(vec3(.43,.17,-1.));
      vec3 toWindow=normalize(vec3(-3.533,98.455,-15.117)-p);
      vec3 silver=normalize(vec3(-.93,.26,.15));
      float slope=dot(n,toMoon);
      float turn=dot(n,toWindow);
      float rim=1.-plane(.018,.144,nv);
      float broad=1.-plane(.033,.37,nv);
      float lit=plane(.352,.762,slope);
      float ice=plane(.31,.92,dot(n,silver));
      float lamp=plane(.485,.89,turn);
      float collar=plane(.107,.387,min(pigment.r,pigment.b));
      // Keep the dark side of the face joined to the hat and coat. Cobalt
      // catches the side of the brim and the long outside sleeve seam.
      vec3 black=vec3(.0013,.00312,.0058);
      black+=min(pigment,vec3(.075))*vec3(.013,.019,.044);
      black+=vec3(.0025,.0043,.0091)*plane(.65,.975,n.y);
      black+=vec3(.009,.016,.046)*collar*(.09+.28*lit+.24*lamp);
      black+=vec3(.014,.027,.086)*(.43*rim+.14*broad)*ice*(1.-sax);
      black+=vec3(.013,.038,.119)*(.84*rim+.19*broad*lit)*lit*sax;
      float shoulder=plane(97.15,97.44,p.y)*(1.-plane(97.51,97.66,p.y));
      black+=vec3(.179,.019,.021)*lamp*sax*(.033+.39*rim+.199*broad+.226*shoulder);
      if(sax>.5) {
        float face=plane(97.335,97.59,p.y)*(1.-plane(97.692,97.803,p.y));
        float high=plane(97.19,97.38,p.y);
        float cuff=1.-plane(.057,.163,abs(p.y-97.034));
        vec3 red=normalize(vec3(-.883,.613,.251));
        vec3 violet=normalize(vec3(.797,.761,-.138));
        float rouge=plane(.412,.827,dot(n,red));
        float lift=plane(.68,.881,dot(n,violet));
        float hat=plane(97.641,97.718,p.y);
        float planeRed=plane(.26,.868,turn);
        float fold=plane(.46,.73,n.y);
        float panel=plane(.274,.522,n.x-.21*n.z)*lift;
        float warmPlane=plane(.203,.668,-n.x+.33*n.y);
        float neck=plane(97.412,97.498,p.y)*(1.-plane(97.552,97.67,p.y))
                     *(1.-plane(.1,.142,abs(p.z+14.16)));
        float back=1.-smoothstep(-3.057,-2.968,p.x);
        float cut=plane(.455,.93,dot(n,normalize(vec3(-.77,.26,.512))));
        float lapel=plane(-3.116,-3.054,p.x);
        float seam=plane(.19,.56,n.y)*(1.-plane(.32,.43,nv));
        black+=vec3(.161,.005,.014)*rouge*(.025+.34*high+.22*rim)*(.108+.731*broad+.51*fold);
        black+=vec3(.225,.011,.019)*shoulder*warmPlane*back*(.151+.694*fold+.28*seam);
        black+=vec3(.428,.121,.034)*back*cut*neck;
        black+=vec3(.273,.016,.027)*planeRed*planeRed*(.011+.27*face+.28*shoulder)*(.091+.94*broad);
        black+=vec3(.027,.044,.143)*panel*(.016+.384*broad+.49*shoulder+.32*hat+.31*cuff);
        black+=vec3(.017,.027,.063)*(collar*(.066+.32*lapel)+.24*face*fold);
        black+=vec3(.163,.034,.029)*plane(97.47,97.589,p.y)*(1.-hat)*broad*lift;
        black+=vec3(.072,.131,.254)*lift*rim;
        black+=vec3(.024,.009,.047)*face*(.087+.162*plane(.053,.46,n.x));
        float edgeKey=plane(.27,.94,dot(n,normalize(vec3(.714,.13,-.65))));
        float cheek=face*(1.-plane(97.658,97.723,p.y));
        black+=vec3(.101,.014,.036)*cheek*edgeKey*(.036+.381*rim+.22*broad);
        black+=vec3(.158,.014,.023)*lamp*shoulder*smoothstep(.11,.81,n.y);
        black*=1.-.31*plane(.253,.623,nv)*(1.-neck)*(1.-.86*panel);
      }
      #if defined(ahTilt) && defined(INK_PORTRAIT)
        black=portraitFinish(black,pigment,n,v,nv,toMoon,distance(cameraPosition,p));
      #endif
      return black;
    }
    vec3 enamel(vec3 pigment,vec3 n,vec3 v) {
      float white=plane(.52,.91,abs(n.y));
      vec3 key=normalize(vec3(1.,.871,.061));
      float nickel=plane(.722,.977,dot(n,normalize(key+v)));
      vec3 gem=vec3(.046,.082,.189)+vec3(.092,.137,.34)*white;
      vec3 clasp=vec3(.137,.092,.046)+vec3(.361,.282,.175)*white;
      return (pigment.b>pigment.r?gem:clasp)+vec3(.631,.518,.373)*nickel;
    }
    vec3 glassPortrait(vec3 p,vec3 pigment,vec3 n,vec3 v,float nv,float blonde) {
      // A long key running down the row of shades. Use a clean alternation
      // of ink, violet half tone, warm skin and the narrow cream edge.
      vec3 key=normalize(mix(vec3(1.,.871,.061),vec3(-.818,1.,.17),blonde));
      vec3 strip=normalize(mix(vec3(.612,.466,.412),vec3(-.642,.57,-.105),blonde));
      vec3 cool=normalize(vec3(-.69,.35,.71));
      float cap=dot(n,key);
      float turn=dot(n,strip);
      float edge=1.-plane(.031,.277,nv);
      float lip=1.-plane(.018,.106,nv);
      float up=plane(.21,.92,n.y);
      float cold=plane(.22,.78,dot(n,cool));
      float head=plane(97.414,97.625,p.y);
      float temple=plane(97.57,97.741,p.y);
      float high=plane(.31,.82,cap);
      float gleam=plane(.731,.952,cap+.061*turn);
      float measure=cap+.156*edge+.083*turn+.02*head;
      float direct=plane(.446,.708,measure);
      float middle=plane(.219,.588,measure);
      float hit=plane(.724,.984,measure);
      float gold=plane(.492,.927,cap);
      vec3 rgb=sqrt(max(vec3(.0),pigment));
      float pearl=plane(.166,.412,rgb.b-rgb.r)*plane(.121,.367,rgb.b);
      float hairTone=plane(.013,.073,rgb.g-rgb.b)*blonde*head;
      float flesh=plane(.055,.177,rgb.r-rgb.b*.43)*plane(.086,.204,rgb.g);
      float crimson=(1.-blonde)*plane(.027,.136,rgb.r-2.17*max(rgb.g,rgb.b));
      float foil=plane(.39,.754,min(rgb.g,rgb.b))*(1.-hairTone);
      float lustre=clamp((rgb.r+rgb.g*.731)*.905,.11,1.);
      float hair=max(hairTone,(1.-plane(.11,.25,rgb.r))*head);
      float detail=1.;
      float rouge=0.;
      #ifdef USE_MAP
        // Preserve the eyes, brow, lips and waved hair in the original UV
        // brushwork. Ivory skin and pearl enamel share a high value; the
        // hue of the blue channel separates them under the amber key.
        float ivory=1.-plane(.013,.111,rgb.r-rgb.b);
        float lead=plane(.14,.49,rgb.g);
        crimson=plane(.071,.177,rgb.r-1.49*max(rgb.g,rgb.b));
        foil=ivory*plane(.52,.81,min(rgb.g,rgb.b));
        hairTone=blonde*head*max(plane(-.061,.014,2.*rgb.g-rgb.b-rgb.r)*plane(.011,.088,rgb.g-rgb.b),
                                plane(97.633,97.701,p.y));
        flesh=lead*(1.-crimson)*(1.-foil)*(1.-hairTone);
        hair=max(hairTone,(1.-plane(.119,.316,rgb.r))*head);
        detail=.146+.854*plane(.132,.754,rgb.g);
        rouge=crimson*head;
      #endif
      if(sitter.y>.5) {
        flesh=float(sitter.y==1.);
        hair=float(sitter.y==2.);
        crimson=float(sitter.y==3.);
        pearl=float(sitter.y==5.);
        foil=max(pearl,float(sitter.y==4.));
      }
      vec3 blue=vec3(.0013,.0021,.0059);
      vec3 ink=blue+min(pigment,vec3(.11))*vec3(.021,.027,.066);
      ink+=vec3(.0031,.0045,.0127)*cold*(up+.11);
      ink+=vec3(.013,.023,.071)*cold*edge*.54;
      vec3 skin=mix(vec3(.0073,.0057,.0167),vec3(.022,.016,.038),middle);
      skin+=vec3(.011,.012,.026)*cold*(.28+edge);
      skin+=vec3(.023,.004,.003)*up;
      vec3 warm=mix(vec3(.191,.061,.046),vec3(.93,.491,.291),hit);
      warm+=vec3(.232,.254,.234)*gold*edge;
      skin=mix(skin,warm,direct*(.634+.366*lustre));
      skin+=vec3(.138,.072,.066)*(lip+.224*edge)*plane(.049,.719,cap);
      skin+=vec3(.037,.004,.002)*edge*plane(-.44,.27,turn);
      // The inside of her right elbow catches the reflection from
      // the brass handrail, downstage of the shade.
      float sleeve=(1.-blonde)*(1.-plane(7.383,7.561,p.x));
      float reflected=plane(.19,.814,dot(n,normalize(vec3(.874,.031,.46))));
      float crook=plane(96.969,97.127,p.y)*(1.-plane(97.137,97.316,p.y));
      skin+=vec3(.322,.072,.043)*sleeve*reflected*crook;
      skin+=vec3(.017,.021,.036)*(1.-direct)*(.081+.492*blonde+.196*head);
      skin*=detail;
      ink=mix(ink,skin,flesh*(1.-hair));
      // Narrow white arcs across the waved hair, never a complete halo.
      float shine=plane(.791,.934,dot(n,normalize(key+v*.31)));
      float highlight=max(gleam*up,shine*.714);
      vec3 hairInk=mix(vec3(.0018,.0031,.0044),vec3(.021,.024,.046),blonde);
      hairInk+=vec3(.034,.028,.031)*high*(.09+blonde*.73);
      hairInk+=vec3(.044,.053,.068)*edge*cold;
      hairInk+=vec3(.713,.559,.438)*highlight*(.192+.39*blonde+.64*edge);
      hairInk+=vec3(.367,.329,.261)*hairTone*plane(.194,.758,n.y);
      hairInk+=vec3(.147,.146,.103)*hairTone*plane(.162,.607,cap);
      hairInk+=vec3(.343,.469,.634)*shine*edge;
      float waves=plane(.711,.998,dot(n,normalize(vec3(.214,.81,-.479))));
      hairInk+=vec3(.366,.351,.327)*waves*high*temple*(.186+.47*edge);
      hairInk+=vec3(.317,.293,.259)*gleam*lip;
      hairInk+=vec3(.143,.112,.064)*hairTone*plane(.035,.61,n.y)*shine;
      // A pair of narrow reflections trace the rolls of the marcel.
      // The second is only caught as the head turns into the light.
      float roll=dot(n,normalize(vec3(.741,.588,-.614)));
      float wave=plane(.79,.957,roll)*plane(.029,.466,n.y);
      float arc=1.-plane(.004,.039,abs(roll-.938));
      float rib=plane(.918,.997,dot(n,normalize(vec3(.311,.563,-.776))));
      float barrel=plane(97.606,97.692,p.y);
      hairInk+=(vec3(.311,.297,.231)*wave*(.181+.819*arc)+vec3(.139,.131,.107)*rib)*
                 (1.-blonde)*(.093+.843*barrel);
      hairInk+=vec3(.132,.086,.045)*hairTone*plane(.412,.866,n.y);
      ink=mix(ink,hairInk,hair);
      // The gown is nearly ink-black except along the plane turned into
      // the light, with a second short scarlet fold at the waist.
      vec3 satin=vec3(.0058,.00265,.00213);
      float scarlet=plane(.31,.62,dot(n,normalize(vec3(.908,.304,.032))));
      float blaze=plane(.621,.879,dot(n,normalize(vec3(.91,.418,.123))));
      float fold=plane(.28,.65,turn);
      float top=plane(96.93,97.33,p.y);
      float cloth=clamp(rgb.r*2.17,.217,1.);
      satin+=vec3(.199,.0008,.0037)*scarlet*(.25+.76*top)*cloth;
      satin+=vec3(.328,.0015,.0038)*blaze*(.19+.67*top)*cloth;
      satin+=vec3(.178,.004,.011)*(fold*edge*.91+.091*lip);
      satin+=vec3(.187,.023,.023)*shine*(.076+edge*.66);
      float seam=plane(7.577,7.765,p.x);
      float trim=plane(.245,.493,dot(n,normalize(vec3(.927,.297,.211))));
      float scar=plane(.18,.454,n.x+.18*n.z);
      float skirt=plane(96.512,96.943,p.y)*(1.-plane(96.871,97.017,p.y));
      satin+=vec3(.139,.0017,.0036)*trim*top*(.352+.753*seam);
      satin+=vec3(.102,.0009,.0028)*skirt*scar*seam;
      satin+=vec3(.093,.005,.005)*lip*scar*(1.-top);
      ink=mix(ink,satin,crimson*(1.-.95*hair));
      vec3 ornament=vec3(.011,.018,.041)+vec3(.033,.044,.13)*cold;
      ornament+=vec3(.069,.105,.236)*head;
      ornament+=vec3(.393,.408,.535)*(highlight*.55+.36*lip);
      ornament+=vec3(.562,.423,.236)*foil*hit;
      ink=mix(ink,ornament,max(foil,pearl));
      #ifdef USE_MAP
        ink=mix(ink,vec3(.036,.0014,.0053)+pigment*vec3(.215,.047,.13)*(.15+.85*high),rouge);
        ink*=mix(vec3(.84),vec3(1.063),min(vec3(1.),rgb*vec3(.87,1.16,1.32)));
      #endif
      #if defined(ahTilt) && defined(INK_PORTRAIT)
        ink=portraitFinish(ink,pigment,n,v,nv,key,distance(cameraPosition,p));
      #endif
      return ink;
    }
    vec3 portraitLight(vec3 p,vec3 pigment,vec3 n,vec3 v,float nv) {
      if(p.y<95.978||p.y>98.39)return vec3(-1.);
      float id=sitter.x;
      if(id>4.)return vec3(-1.);
      bool horn=id==1.||(p.x>-4.12&&p.x< -1.95&&p.z< -12.87&&p.z> -15.31);
      #ifdef INK_INSTRUMENT
        if(horn)return brassBand(p,pigment,n,v,nv);
      #else
          // Retain the long-shot silhouette while the amber table lights
          // expose the tailoring, face and hands to a nearby observer.
          float close=1.-smoothstep(2.2,6.8,distance(p,cameraPosition));
          vec3 keyDir=normalize(vec3(.64,.31,.72));
          float wrap=smoothstep(-.59,.87,dot(n,keyDir));
          vec3 fill=close*(pigment*(vec3(.051,.053,.089)+vec3(.311,.159,.097)*wrap)
            +vec3(.009,.012,.022)*smoothstep(-.4,.9,n.y));
          if(horn)return silhouette(p,pigment,n,v,nv,1.)+fill;
        if(id==4.||(p.x< -8.09&&p.x> -12.8&&abs(p.z-5.612)<1.31)
                  ||(abs(p.x-6.)<1.17&&abs(p.z+16.)<1.27)) {
          vec3 shadow=silhouette(p,pigment,n,v,nv,0.);
          float lapel=plane(.098,.513,min(pigment.g,pigment.b));
          float collar=plane(97.398,97.638,p.y)*lapel;
          float wool=plane(.427,.821,dot(n,normalize(vec3(-.06,.491,.883))));
          float edge=1.-plane(.055,.252,nv);
          shadow+=vec3(.068,.049,.133)*edge*wool*.281;
          shadow+=vec3(.054,.063,.123)*collar*(.43+.47*edge);
            return shadow+fill;
        }
        if(id==2.||id==3.||(p.x>6.774&&p.x<11.361&&p.z>2.181&&p.z<7.976)) {
            vec3 study=glassPortrait(p,pigment,n,v,nv,float(id==3.||(id<.5&&p.x>8.697)));
            float dark=1.-smoothstep(.028,.23,dot(study,vec3(.3,.56,.14)));
            return study+dark*close*pigment*vec3(.18,.124,.158)*(.66+.34*n.y);
        }
      #endif
      return vec3(-1.);
    }
    #if defined(INK_PORTRAIT)
    uniform sampler2D nDoorIndex;
    uniform sampler2D nDoorImage;
    // Turn the same two-colour silhouette that falls across the pavement
    // up into a low fan of window light. The nearest wall gives the angle
    // of the key. In an open doorway the warmer side slips along the arm.
    vec3 curbLight(vec3 site,vec3 n,vec3 v,vec3 cloth,float rim,float soft,float skin,float eyeDistance) {
      if(eyeDistance>22.||site.y>3.4||max(abs(site.x),abs(site.z))>182.)return cloth;
      float fade=1.-smoothstep(11.,22.,eyeDistance);
      // At Café June the narrow row of pendants is the only warm key.
      if(abs(site.x)<6.99&&site.z>38.91&&site.z<45.64) {
        float nearest=clamp(floor(site.x/1.721+.5),-3.,3.);
        vec3 lamp=vec3(nearest*1.721,2.752,42.843)-site;
        float fall=(1.-smoothstep(1.07,3.81,length(lamp)));
        float pool=1.-smoothstep(.47,.879,abs(lamp.x));
        vec3 key=normalize(vec3(lamp.x*pool,lamp.y,lamp.z));
        float weight=fall*fade*(.61+.39*pool)*(1.-smoothstep(5.53,6.96,abs(site.x)));
        weight*=1.-smoothstep(44.97,45.621,site.z);
        float down=smoothstep(.31,.89,dot(n,key));
        float arc=smoothstep(.37,.91,dot(n,normalize(key+.31*v)));
        vec3 cone=cloth*mix(vec3(.41,.465,.739),vec3(.836,.768,.87),down);
        cone+=vec3(.471,.273,.144)*down*(.072+.37*rim+.17*soft+.109*skin);
        cone+=vec3(.532,.451,.398)*arc*rim;
        return mix(cloth,cone,weight);
      }
      vec2 lot=floor((site.xz+24.)/48.);
      vec2 rel=site.xz-48.*lot;
      bool front=abs(rel.y)>abs(rel.x);
      vec2 face=front?vec2(0.,sign(rel.y)):vec2(sign(rel.x),0.);
      vec2 tangent=vec2(face.y,-face.x);
      float along=dot(tangent,rel);
      float apron=dot(face,rel)-13.;
      if(apron<-.42||apron>4.83||abs(along)>13.42)return cloth;
      vec4 id=texelFetch(nDoorIndex,ivec2(lot)+4,0);
      float band=front?(face.y>0.?id.x:id.z):(face.x>0.?id.y:id.w);
      if(band==0.)return cloth;
      float level=clamp(site.y-.12,.0,2.17);
      // Light below the mullions falls from a broader, lower angle than
      // the rim on the brim. Use explicit mip levels at oblique angles.
      float reach=apron*(1.+.132*level);
      float sweep=along+(.127*sign(along+.02)-.083)*level;
      float line=floor(255.*band+.5);
      vec2 uv=vec2(.5+sweep/32.,(line+(16.+24.*reach)/176.)/15.);
      vec3 castLight=textureLod(nDoorImage,uv,.51+eyeDistance*.066).rgb;
      fade*=smoothstep(-.42,.36,apron)*(1.-smoothstep(3.05,4.79,apron));
      fade*=1.-smoothstep(11.86,13.42,abs(along));
      float rose=smoothstep(.12,.51,castLight.b);
      float amber=smoothstep(.046,.437,castLight.g);
      vec3 key=mix(vec3(.95,.371,.116),vec3(.87,.047,.083),rose);
      float lit=clamp(.19+.51*castLight.r+.48*amber+.64*rose,.04,1.);
      vec2 direction=-face+.224*tangent*sign(along+.02);
      vec3 beam=normalize(vec3(direction.x,clamp((2.394-level)*.367,.31,.927),direction.y));
      float source=dot(beam,n);
      float light=smoothstep(-.271,.53,source);
      float roll=smoothstep(.661,.953,source);
      float shoulder=smoothstep(.29,.75,n.y);
      float shoe=1.-smoothstep(.094,.2,level);
      float toe=smoothstep(.831,.969,dot(n,normalize(beam+.74*v)));
      // A flat mass of black wool runs all the way into the trousers.
      // Keep the brighter facets thin, especially on the turned cheek.
      vec3 wool=cloth*mix(vec3(.61,.67,.824),vec3(.983,.926,.912),light);
      float hem=.024+.05*shoulder+.118*rim+.021*skin;
      float elbow=smoothstep(.49,.83,level)*(1.-smoothstep(1.06,1.352,level));
      float highSide=1.-smoothstep(.072,.568,dot(n,v));
      float accent=(.381*rim+.105)*soft*light+roll*hem;
      accent+=light*highSide*(.116+.091*elbow)+.037*roll*elbow;
      accent+=shoe*(.237*toe+.171*rim+.051*shoulder);
      wool+=key*lit*accent*(.339+.721*max(amber,rose));
      wool+=vec3(.019,.051,.143)*(1.-light)*rim*(.51+.49*shoulder);
      return mix(cloth,wool,fade);
    }
    #endif
    // The hotel, pavement and back seat all keep the same suit. A raking
    // strip of light describes each leading edge of cloth while larger
    // areas of ink remain joined. The key follows the actual lit surfaces.
    vec3 coatLight(vec3 p,vec3 pigment,vec3 n,vec3 v,float nv,vec3 wash,vec4 localSource,vec3 sourceDye) {
      float height=1.-smoothstep(3.6,9.1,p.y);
      float opal=(1.-smoothstep(12.,22.,abs(p.x)))
                *(1.-smoothstep(14.,21.,abs(p.z)))*(1.-smoothstep(2.,4.,abs(p.y-97.)));
      float subject=float(sitter.x==5.);
      if(height+opal<.001)return wash;
      vec3 rgb=sqrt(max(vec3(.0),pigment));
      float shirt=plane(.323,.683,min(min(rgb.g,rgb.b),rgb.r));
      float flesh=plane(.037,.173,rgb.r-.84*rgb.b)*plane(.054,.189,rgb.g)
                 *(1.-plane(.262,.61,rgb.r-1.74*rgb.g));
      #if defined(ahTilt)
        // A camel coat under an amber sign can have exactly the value
        // of a cheek. Separate the exposed hands from the wool in bind space.
        if(ahTraits.z>.5 && ahRest.y<1527.) {
          float cuff=smoothstep(155.,187.,abs(ahRest.x));
          float wrist=cuff*smoothstep(613.,652.,ahRest.y)*(1.-smoothstep(992.,1047.,ahRest.y));
          float collar=smoothstep(1454.,1527.,ahRest.y);
          flesh*=max(wrist,collar);
        }
      #endif
      shirt*=1.-flesh;
      float blood=plane(.073,.231,rgb.r-1.81*max(rgb.g,rgb.b));
      vec3 key=normalize(localSource.xyz+vec3(-.042,.062,.029));
      vec3 moon=normalize(vec3(.396,.45,-.882));
      float cool=dot(n,moon);
      float amber=dot(n,key);
      float rim=1.-plane(.021,.244,nv);
      float selvedge=1.-plane(.071,.419,nv);
      float edge=1.-plane(.015,.112,nv);
      float up=plane(.31,.76,n.y);
      float waist=plane(.013,1.28,p.y-96.*step(50.,p.y));
      float upper=plane(1.238,1.494,p.y-96.*step(50.,p.y));
      float direct=plane(.491,.802,amber);
      float blue=plane(.586,.861,cool);
      float gleam=plane(.612,.877,dot(n,normalize(key+.31*v)));
      float light=plane(.153,.563,amber);
      float lapel=plane(.671,.801,abs(n.x+.31*n.z));
      float wool=plane(.46,.81,n.y+.36*n.x-.077*n.z);
      vec3 base=vec3(.0019,.0031,.0081)+min(pigment,vec3(.17))*vec3(.113,.121,.17);
      base+=vec3(.004,.009,.024)*(lapel*.37+blue*.68+wool*.553)*(.18+.82*waist);
      base+=vec3(.061,.105,.261)*blue*(.071+.61*rim+.161*up)*(.493+.59*waist);
      base+=vec3(.242,.083,.043)*direct*(.013+rim*.23+selvedge*.09)*(.16+.84*waist);
      base+=vec3(.123,.109,.142)*up*gleam*(.161+.47*selvedge);
      base+=vec3(.331,.124,.059)*light*edge*waist*(.24+.46*upper);
      base+=vec3(.068,.006,.016)*blood*(.18+.32*waist+.37*direct+.34*selvedge);
      vec3 collar=vec3(.012,.016,.037)+vec3(.023,.037,.084)*blue;
      collar+=vec3(.123,.107,.094)*(up+.64*direct+.51*gleam);
      collar+=vec3(.361,.224,.131)*direct*selvedge;
      vec3 cheeks=vec3(.008,.005,.013)+pigment*vec3(.017,.021,.061);
      cheeks+=vec3(.029,.021,.046)*plane(.271,.65,cool)*(.5+.61*selvedge);
      cheeks+=vec3(.076,.011,.008)*light*(.22+.66*up);
      cheeks+=vec3(.211,.073,.039)*direct*(.19+.72*gleam+.64*selvedge);
      cheeks+=vec3(.573,.294,.133)*edge*plane(.044,.78,amber);
      vec3 canvas=mix(mix(base,collar,shirt),cheeks,flesh);
      // The brim, shoulder seam and a high fold of the lapel pick up
      // three different widths of the same raking key. They roll across
      // the silhouette at a tram stop or under a pendant in the hotel.
      float soft=plane(.038,.489,amber);
      float source=plane(.04,.763,localSource.w);
      float glancing=1.-plane(.061,.428,nv);
      float side=plane(.061,.439,cool);
      float knife=plane(.52,.709,amber);
      float keyline=glancing*soft*(.32+.68*upper);
      float mark=(.77+.2*height)*(.38+.4*waist+.2*upper);
      float inkEdge=rim*side*(.121+.85*blue);
      // Catch the colour of the same light that turned the face. Weight
      // its hue by incident power and keep the shadows indigo. The first
      // edge remains warm on a dark pavement between street lamps.
      vec3 threadLight=clamp((sourceDye+vec3(.334,.142,.077))/(.251+localSource.w),
                      vec3(.056),vec3(1.714));
      vec3 passLight=mix(vec3(.341,.14,.053),threadLight*vec3(.235,.282,.254),height*source);
      canvas+=passLight*keyline*(.141+.65*rim+.37*source)*mark;
      canvas+=vec3(.051,.109,.284)*inkEdge*(.29+.73*waist);
      canvas+=vec3(.064,.083,.181)*(blue*.162+.023)*up*(.46+.54*upper);
      vec3 returnLight=mix(vec3(.301,.087,.037),passLight*vec3(.922,.869,.81),height);
      canvas+=returnLight*knife*flesh*(.57*source+.09+.29*edge);
      // One broken silver edge on the cheek, button or turn of a cuff.
      float bevel=height*(flesh+.61*shirt)*gleam*(.122+.861*source);
      canvas+=vec3(.108,.09,.102)*bevel*(.193+.304*up+.86*rim);
      canvas+=vec3(.034,.008,.011)*soft*flesh*(.21+.41*waist);
      canvas+=vec3(.092,.037,.041)*up*knife*(.36+.21*source)*(.29+.64*upper);
      canvas+=vec3(.126,.111,.143)*shirt*up*(.19+.38*source);
      // Preserve incident light, especially on the hands and near a door.
      vec3 pigmentLight=wash*vec3(.364,.339,.431);
      float eyeDistance=distance(cameraPosition,p);
      float distant=plane(8.,23.,eyeDistance);
      float figure=.13+.1*shirt+.092*flesh+.106*subject;
      vec3 lit=canvas+pigmentLight*figure*1.821;
      #if defined(INK_COMPANY) && defined(ahTilt)
        // Recover the weave and lining from the original coat. At the
        // kerb the brightly lit shoulder and the dark lapel share one
        // dye but carry a different amount of it through the wash.
        if(eyeDistance<12. && ahRest.y<1527.) {
          float cloth=(1.-smoothstep(7.,12.,eyeDistance))*(1.-.83*flesh-.72*shirt);
          cloth*=1.-smoothstep(1454.,1527.,ahRest.y);
          vec3 weave=clamp(rgb-.154,vec3(-.094),vec3(.297));
          vec3 lining=min(pigment,vec3(.168))*(.047+.052*up+.036*light);
          lit+=cloth*((lit*.77+vec3(.009,.011,.018))*weave+lining);
        }
      #endif
      vec3 cloth=mix(wash,lit,(.846+.122*height)*max(opal,height)*(1.-.29*distant));
      #if defined(INK_PORTRAIT)
        if(height>.01)cloth=curbLight(p,n,v,cloth,rim,glancing,flesh,eyeDistance);
        bool madison=p.z>137.2 && p.z<142.2 && p.x> -132.8 && p.x< -128.52;
        bool vincent=p.z>2.4 && p.z<8.3 && abs(p.x-48.)<9.28;
        if(height>.01 && (p.z< -82.||madison||vincent) && eyeDistance<36.){
          cloth+=indoorPortrait(p,n,v,nv,pigment,flesh,shirt)*height*(1.-smoothstep(24.,36.,eyeDistance));
        }
      #endif
      #if defined(ahTilt) && defined(INK_PORTRAIT) && !defined(INK_COMPANY) && defined(USE_MAP)
        if(subject>.5){
          // Set the grain from the cut of each panel. The coat texture
          // atlas has a nearly uniform density of one texel per mm.
          vec4 nap=texture2D(nScuff,vMapUv*14.25)-.5;
          vec3 q=ahRest;
          float ax=abs(q.x);
          // The felt brim cuts the raking key before it reaches the eyes.
          // This penumbra follows the face in its own frame. The projecting
          // bridge of the nose and the near cheek stay in the light.
          if(height>.0&&q.y>1548.&&q.y<1751.) {
            float face=smoothstep(1548.,1595.,q.y)*(1.-smoothstep(1726.,1751.,q.y));
            face*=smoothstep(49.,87.,q.z)*(1.-smoothstep(73.,101.,ax))*height;
            float pitch=q.y+.155*ax-.319*(q.z-94.)+18.*key.y;
            float brimShade=smoothstep(1682.,1726.,pitch)*(.647+.34*source);
            float pigmentShade=1.-smoothstep(.084,.284,pigment.g);
            cloth*=1.-face*(brimShade*vec3(.644,.574,.368)
                         +flesh*pigmentShade*vec3(.186,.115,.071));
          }
          float coat=smoothstep(626.,647.,q.y)*(1.-smoothstep(1556.,1581.,q.y));
          coat*=smoothstep(-.012,.044,rgb.b-rgb.r)*(1.-smoothstep(.278,.412,rgb.g));
          float crown=smoothstep(1741.,1757.,q.y);
          float brim=max(smoothstep(91.,115.,ax),max(smoothstep(82.,103.,-q.z),smoothstep(145.,164.,q.z)));
          float felt=max(crown,smoothstep(1671.,1692.,q.y)*brim)*(1.-smoothstep(.026,.113,rgb.r-rgb.b));
          float fabric=max(coat,felt)*smoothstep(.019,.104,nv);
          // A restrained herringbone in the nap. Fade the diagonals
          // before the spacing drops below the projected pixel width.
          float sleeve=smoothstep(173.,235.,ax+.31*max(0.,q.y-1361.));
          float u=q.x+.233*q.z+.109*(q.y-1302.)*sign(q.x)*sleeve;
          float w=q.y+.255*q.z;
          float twill=u/17.9;
          float cut=abs(fract(twill*.5)-.5)*2.;
          float pick=(w+cut*8.73)*.136;
          float footprint=fwidth(pick)+.18*fwidth(twill);
          float thread=coat*(1.-smoothstep(.204,.443,footprint))*sin(6.283185*pick);
          float raking=.5+.5*smoothstep(-.39,.281,dot(cross(v,n),key));
          float yoke=q.y-1556.+.285*ax;
          float shoulder=smoothstep(1411.,1498.,q.y)*(1.-smoothstep(1548.,1571.,q.y));
          float bias=1.-smoothstep(118.,263.,ax);
          float flank=exp2(-.000661*(ax-103.)*(ax-103.));
          float back=smoothstep(42.,86.,-q.z);
          float upperPanel=exp2(-.000068*yoke*yoke)*bias;
          float lap=clamp(2.91*(rgb.b-.156),-.37,.61);
          float fibre=.161*thread+.673*nap.a+.588*nap.b;
          float napLight=.247+.299*light+.342*raking+.199*soft;
          vec3 pile=mix(vec3(.0029,.0046,.0093),vec3(.0093,.0045,.0052),.723*direct+.098*soft);
          float face=1.-smoothstep(.428,.944,nv);
          float shape=.143+.693*upperPanel+.548*flank*back+.528*face;
          vec3 dyed=cloth*(1.+.51*lap+.348*fibre);
          dyed+=pile*(shape+.743*fibre)*napLight;
          // The back welt and each armhole use a single cross section.
          // Roll the two edges into the light and tuck the join beneath.
          float outer=step(123.,ax);
          float line=mix(abs(q.x-.33),abs(ax+140.-.246*q.y),outer);
          float straight=1.-smoothstep(1538.,1558.,q.y);
          float shoulderRun=smoothstep(1308.,1359.,q.y)*(1.-smoothstep(1498.,1512.,q.y));
          float width=max(.43,length(fwidth(q))*.533);
          float ridge=back*mix(straight,shoulderRun,outer)*(1.-smoothstep(4.,10.,width));
          // The centre seam disappears under the half-belt. It sits
          // below two tabs, with a turned edge and a row of topstitching.
          float band=q.y-1087.-.00047*q.x*q.x;
          bool waistcoat=q.z< -48.&&ax<153.&&abs(band)<46.;
          if(line<32.&&ridge>.0001&&(!waistcoat||abs(band)>27.)){
            float roll=line-5.1;
            vec2 relief=exp2(-vec2(line*line,roll*roll)/(vec2(8.,13.7)+width*width));
            float slope=.539+.49*raking+.349*sign(q.x)*amber*(1.-outer);
            dyed+=ridge*(pile*slope*relief.y-.414*dyed*relief.x);
          }
          // Felt absorbs rain. A broken, broader grazing return survives
          // on the crown and the outward curve of each shoulder.
          float wet=clamp(coat*shoulder+felt,.0,1.);
          float open=smoothstep(.116,.807,n.y);
          if(wet*open>.0001){
            float rough=clamp(.39+.41*nap.g+.53*nap.b+.61*nap.a,.0,1.);
            vec3 reflected=reflect(-v,n);
            float wetSky=smoothstep(.227,.904,reflected.y+.125*nap.r);
            float streak=smoothstep(.19,.73,dot(reflected,key)+.157*nap.g);
            float pool=wet*open*(.38+.304*wetSky+.362*streak);
            vec3 bead=mix(vec3(.019,.033,.069),vec3(.077,.038,.019),.49*light+.39*streak);
            dyed+=bead*pool*(.085+.152*rough+.064*nap.b);
            dyed+=min(vec3(.061),cloth)*pool*(.16*rough-.072);
          }
          cloth=mix(cloth,max(vec3(.00028,.00039,.0011),dyed),fabric);
          // A narrow grosgrain band, cut on the same incline as the brim.
          // The two bound edges merge into a single ribbon at street scale.
          if(q.y>1715. && q.y<1810.) {
            float h=abs(q.y-1754.-.119*q.x-.118*q.z);
            float r=length((q.xz-vec2(-2.,23.))*vec2(1.,.807));
            float ribbon=smoothstep(67.,78.,r)*(1.-smoothstep(85.,99.,r));
            ribbon*=1.-smoothstep(.14,.35,rgb.r);
            ribbon*=1.-smoothstep(9.,13.+min(4.,width),h);
            float piping=(1.-smoothstep(.0,1.3+width,abs(h-9.)))*(1.-smoothstep(2.,6.,width));
            vec3 silk=vec3(.012,.0025,.0041)*(.59+.54*light+.47*gleam+.27*nap.a);
            cloth=mix(cloth,cloth*vec3(.93,.66,.74)+silk*(1.+1.83*piping),ribbon);
          }
          // The outside of each sleeve turns away from the palm. Measure
          // along that axis to follow the opening and its three buttons
          // through a bend of the elbow, even with the coat held aloft.
          if(ax>312. && q.y>894. && q.y<1114.) {
            float h=q.y-977.;
            vec2 crosscut=vec2(ax-412.,q.z-17.);
            float run=h-dot(crosscut,vec2(.482,.33));
            crosscut+=h*vec2(.45,.34);
            float cuff=1.-smoothstep(2.,6.+width,abs(run+14.));
            cuff*=smoothstep(31.,42.,length(crosscut))*(1.-flesh);
            cloth=mix(cloth,collar+vec3(.036,.028,.031),.68*cuff);
            if(dot(crosscut,vec2(.86,-.51))>26. && width<8.) {
              float along=run-14.-22.*clamp(floor((run-3.)/22.),.0,2.);
              float stud=length(vec2(.83*along,dot(crosscut,vec2(.51,.86))));
              float cover=(1.-smoothstep(6.-width,6.5+width,stud))*(1.-smoothstep(4.,8.,width));
              vec3 horn=vec3(.044,.026,.018)*(.59+.63*light+.43*up);
              horn+=vec3(.093,.053,.031)*smoothstep(3.,5.,stud)*(.34+.66*gleam);
              cloth=mix(cloth,horn,cover);
            }
          }
          if(waistcoat) {
            float stitch=abs(abs(band)-20.8);
            float thread=1.-smoothstep(.0,.96+width,stitch);
            thread*=1.-smoothstep(1.8,5.7,width);
            float raised=1.-smoothstep(24.,28.+width,abs(band));
            float pocket=1.-smoothstep(0.,16.+width,abs(band+27.));
            float end=1.-smoothstep(133.,153.,ax);
            cloth*=1.+end*(.22*raised-.61*pocket+.31*thread);
            cloth+=pile*(.61+.68*light)*thread*end;
            float stud=length(vec2((ax-97.)*1.073,band));
            if(stud<21.) {
              float ring=smoothstep(7.9,10.6,stud);
              float lip=smoothstep(.63,.96,dot(n,normalize(key+.76*v)));
              vec3 brass=vec3(.029,.018,.014)+vec3(.112,.058,.019)*(.25+.7*up+.54*direct);
              brass+=vec3(.353,.183,.083)*lip*(.26+.61*source+.3*ring);
              brass+=vec3(.063,.074,.097)*blue*rim;
              brass*=.64+.33*ring-.26*(1.-smoothstep(.16,1.58,abs(stud-8.3)));
              cloth*=.38+.62*smoothstep(12.,21.,stud);
              cloth=mix(cloth,brass,1.-smoothstep(11.3-width,12.3+width,stud));
            }
          }
        }
      #endif
      // The coat vent can turn nearly edge-on. Its broad inside is
      // black wool even when one of the hem normals grazes the moon.
      float skirt=subject*height*(1.-plane(.951,1.357,p.y));
      if(skirt>.001) {
        float under=1.-plane(.072,.287,nv);
        float shine=max(cloth.r,max(cloth.g,cloth.b));
        float thread=.069+.041*direct+.03*source;
        float press=thread/(thread+max(.0,shine-thread*.29));
        vec3 shadow=cloth*mix(1.,press,.263+.718*under);
        shadow*=mix(vec3(1.),vec3(.558,.629,.608),under);
        cloth=mix(cloth,shadow,skirt);
      }
      #if defined(ahTilt) && defined(INK_PORTRAIT)
        cloth=portraitFinish(cloth,pigment,n,v,nv,key,eyeDistance);
      #endif
      #if defined(INK_PORTRAIT)
        // The satin edge of dark wool still sees a long theatre frontage
        // from mid-street, outside the small diffuse pool at its door.
        // Pick up the actual colours on opposite sides of the coat. A
        // sky-facing shoulder sees a broader, cooler source than the hem.
        if(subject>.5&&p.y>-.1&&p.y<3.5&&eyeDistance<12.){
          vec2 kerb=abs(mod(p.xz+24.,48.)-24.);
          float street=smoothstep(14.9,19.6,max(kerb.x,kerb.y));
          float deep=1.-smoothstep(.012,.067,dot(cloth,vec3(.29,.57,.14)));
          float weight=street*deep*(1.-.61*source)*(1.-shirt)*(1.-flesh);
          weight*=smoothstep(.03,.63,p.y)*(1.-smoothstep(7.,12.,eyeDistance));
          if(weight>.001){
            vec3 marquee=vec3(.0);
            for(int j=0;j<nLit;j++){
              vec3 toLamp=nLight[j].xyz-p;
              float d2=dot(toLamp,toLamp);
              if(d2>361.||nLight[j].y<1.36)continue;
              vec3 l=toLamp*inversesqrt(max(.001,d2));
              float sheen=smoothstep(-.163,.897,dot(n,l));
              float angular=clamp(.075*inversesqrt(nLight[j].w),.17,.79);
              float fall=(1.-smoothstep(64.,361.,d2))/(.87+.029*d2);
              marquee+=nPower[j]*(angular*fall*sheen);
            }
            float gloss=1.-smoothstep(.068,.919,nv);
            float nap=smoothstep(-.32,.68,n.y);
            vec3 theatre=marquee/(vec3(.438)+marquee);
            vec3 sky=vec3(.012,.024,.052)*(.28+.72*nap);
            vec3 colour=vec3(.176,.152,.129)*theatre+sky;
            cloth+=colour*weight*(.087+.27*up+.61*gloss+.643*gloss*gloss);
          }
        }
      #endif
      return cloth;
    }
  #endif
`
