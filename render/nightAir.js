// Wind peels three veils off the roofs. Integrate each in world space
// against the depth of the actual wall, with soft intersections at parapets.
// The fields share the weather map used by the sky, with slower movement
// in the sheltered streets. All light values here are linear.
export const CITY_VAPOUR=/* glsl */ `
  vec3 vapourBand(vec3 o,vec3 ray,float d,float t,float width,float level,float density) {
    float reach=smoothstep(t-width,t+width,d);
    float y=o.y+ray.y*t;
    if(reach<.001 || y>level+42. || y<level-85.)return vec3(0.);
    vec3 p=o+t*ray;
    vec2 q=vec2(.89*p.x+.491*p.z,.79*p.z-.563*p.x);
    vec2 drift=vec2(.00337,-.00136)*seconds;
    vec2 planeUV=q*vec2(.00376,.00511)-drift*.62;
    // The vertical and horizontal cuts travel together. A low tail of
    // mist drifts past the windows as a thicker curl rolls across the roof.
    float curl=texture2D(weather,planeUV+.031*p.y*vec2(.16,.09)).r;
    vec2 column=vec2(.0051*q.y+.0061*q.x,.0063*q.y-.0034*q.x+.0148*(y-level));
    float ribbon=texture2D(weather,column+vec2(.18,-.113)*(curl-.5)-drift).r;
    float lace=texture2D(weather,column*2.193+planeUV*.61+vec2(.171,.194)*ribbon-1.58*drift).r;
    float fold=.41*curl+.398*ribbon+.192*lace;
    float cap=level+(fold-.5)*65.+9.*(ribbon-.5);
    float tuft=smoothstep(.338,.674,fold);
    float bottom=smoothstep(-84.,-39.,y-level);
    float crest=1.-smoothstep(-8.,9.,y-cap);
    float light=1.-smoothstep(.0,22.,abs(cap-y-1.));
    float weight=density*reach*bottom*crest*(.094+.95*tuft);
    return vec3(weight,weight*light,weight*smoothstep(.234,.754,.87*curl+.31*ribbon));
  }
  vec3 highAir(vec3 c,vec3 p,vec3 ray,float d,float relief) {
    vec3 o=eye[3].xyz;
    float vantage=smoothstep(12.,84.,o.y);
    float carry=smoothstep(22.,88.,d);
    float view=vantage*carry*(1.-.89*relief);
    if(view<.001)return c;
    // Leave brass and glass clear within arm's reach. The darkest towers
    // keep their silhouettes between the brighter fields of reflected light.
    float north=smoothstep(.59,.96,-ray.z);
    float west=smoothstep(.34,.985,-ray.x);
    float south=smoothstep(.12,.97,ray.z);
    float deep=smoothstep(141.,526.,d);
    float back=smoothstep(345.,1000.,d);
    float high=smoothstep(73.,178.,p.y);
    float crown=1.-smoothstep(.018,.58,ray.y);
    float basin=1.-smoothstep(43.,116.,p.y);
    float bright=smoothstep(.052,.332,max(c.r,c.b));
    float clear=smoothstep(19.,122.,d)*(1.-.76*deep);
    // The west is lit behind the buildings. Keep cool slate on the front
    // of each pier and increase separation in front of the afterglow.
    vec3 slate=vec3(.011,.018,.049);
    vec3 ruby=vec3(.123,.011,.039);
    vec3 rim=mix(slate,ruby,.41*west+.15*south);
    float shadow=(.43+.14*north)*high+.32*(1.-high);
    vec3 result=c*mix(vec3(1.),vec3(.412,.49,.733),shadow*(1.-.841*bright));
    result*=1.-.234*max(high,clear)*(1.-bright);
    result+=rim*deep*(.016+.31*crown)*(1.-.765*bright);
    result+=vec3(.019,.013,.043)*high*back;
    float trace=exp2(-9.*abs(ray.y-.016));
    result+=vec3(.047,.001,.019)*west*trace*deep*(1.-bright);
    vec3 bank=vec3(0.);
    if(ray.y<.279) {
      bank+=vapourBand(o,ray,d,47.3,27.78,64.1,.621);
      bank+=vapourBand(o,ray,d,113.8,42.5,79.8,.781);
      bank+=vapourBand(o,ray,d,231.7,79.6,91.1,.923);
      // Taper the last bank out while looking up. From a gallery half
      // way up the hotel, the nearest roll can still cross this angle.
      bank*=1.-smoothstep(.106,.278,ray.y);
    }
    // Tiny incandescent openings survive in pockets, while the base of a
    // block dissolves in violet. The upper lip scatters the most light.
    float leak=bank.z/max(.051,bank.x);
    float streak=bank.y/max(.047,bank.x);
    float low=1.-smoothstep(.073,.54,-ray.y);
    float rose=clamp((.254+.543*west+.23*south+.413*leak-.127*north)*low,.0,1.);
    vec3 hue=mix(vec3(.013,.023,.065),vec3(.077,.021,.067),rose);
    hue+=streak*mix(vec3(.028,.033,.051),vec3(.071,.011,.042),rose);
    float transmission=exp2(-1.833*bank.x-.649*basin*clear);
    result=mix(hue,result,transmission+bright*.186*(1.-transmission));
    float foot=smoothstep(.022,.362,-ray.y)*basin;
    result=mix(result,vec3(.026,.028,.078)+hue*.12,foot*(.14+.484*deep)*(1.-.719*bright));
    return mix(c,result,view);
  }
`
