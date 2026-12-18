// A second bank of clouds in the west. The lower silhouette picks up the
// first wave of window lights before the highest curls catch the flowers.
// The same world-space sky is seen through the glass and in reflections.
export const cloudLight=/* glsl */ `
  uniform vec3 showFlow;
  float cloudCap(vec2 p,float scale,float seed) {
    float peak=-2.;
    float index=floor(p.x*scale+seed);
    for(int j=-1;j<=1;j++) {
      float k=index+float(j);
      float h=random(vec2(k,seed+7.37));
      float w=random(vec2(k+1.,seed));
      float dx=(p.x*scale+seed-k-.5)+.2*(h-.5);
      float y=(h-.36)*.77-.85*dx*dx/(.54+w*.47);
      peak=max(peak,y);
    }
    return peak/scale;
  }
  vec3 reflectedSky(vec3 ray,vec3 sky) {
    vec2 forward=vec2(-.948,-.317);
    vec2 right=vec2(.317,-.948);
    float pointing=dot(ray.xz,forward);
    float reveal=showFlow.y*smoothstep(.329,.712,pointing)
            *smoothstep(.016,.116,ray.y)*(1.-smoothstep(.59,.816,ray.y));
    if(reveal<.002)return sky;
    float time=showFlow.x;
    vec2 q=vec2(dot(ray.xz,right),ray.y)/max(.303,pointing);
    vec2 p=q+vec2(-.0028*time,.0);
    p.y-=.026*sin(5.*p.x+1.11);
    vec2 u=p*vec2(1.32,2.07);
    float base=weather(u+.337);
    float swirl=weather(u*2.737+.12*base-.0017*time);
    u+=vec2(.044*(swirl-.5),.082*(base-.5));
    float contours=weather(u*6.31+.075*swirl);
    float ridge=weather(u*13.31+.109*contours);
    float silk=weather(u*29.17+.14*ridge);
    float noise=.416*swirl+.292*contours+.187*ridge+.105*silk;
    float lobe=cloudCap(p,6.27,22.91)+cloudCap(p,17.48,3.72)*.877;
    float lift=.204+.146*smoothstep(.09,.679,abs(q.x));
    float depth=lift-p.y+lobe+(noise-.5)*.111+(base-.5)*.071;
    float body=smoothstep(-.026,.021,depth)*(1.-smoothstep(.087,.229,depth));
    float face=(1.-smoothstep(.0,.07,abs(depth+.023)))*(.47+.57*noise);
    float inner=smoothstep(.259,.731,noise+.418*(ridge-.5));
    float band=smoothstep(.04,.117,depth)*(1.-smoothstep(.101,.196,depth));
    vec3 light=vec3(.0),scattered=vec3(.0);
    for(int i=0;i<3;i++) {
      vec3 a=normalize(showPos[i].xyz-cameraPosition);
      float d=max(.0,1.-dot(a,ray));
      vec3 c=mix(showTint[i],vec3(.647,.435,.91),smoothstep(.032,.263,d));
      float illum=min(1.32,showPos[i].w);
      light+=c*illum*(.053*exp(-4.*d)+.152*exp(-17.*d));
      scattered+=c*illum*(.083*exp(-54.*d)+.073*exp(-128.*d));
    }
    // Thin, unlit shelf behind the smoke. A rosy glow gathers below it.
    float western=1.-smoothstep(.13,.44,q.y);
    float strand=weather(u*vec2(.488,1.73)+vec2(.134,.771));
    vec3 velvet=vec3(.029,.056,.136)*(.68+.42*base);
    velvet+=vec3(.232,.097,.138)*western*(.54+.84*strand);
    vec3 under=mix(sky*.81,velvet,.52);
    vec3 ink=mix(vec3(.046,.051,.119),vec3(.224,.175,.279),inner*.49+.39*face);
    ink+=vec3(.12,.109,.162)*inner*face;
    ink+=vec3(.084,.027,.047)*band;
    float curl=smoothstep(.42,.74,base+.44*(swirl-.5));
    float top=(1.-smoothstep(.006,.037,abs(depth-.001)));
    ink+=vec3(.158,.142,.169)*top*(.31+.68*curl);
    ink+=vec3(.086,.047,.092)*smoothstep(.124,.358,q.y)*face*inner;
    ink+=light*(.24+.81*inner+.77*face+.43*band);
    vec3 air=mix(under,ink,body*.892);
    air+=scattered*(.55+noise*.54)+light*.124;
    return mix(sky,air,reveal);
  }
`
