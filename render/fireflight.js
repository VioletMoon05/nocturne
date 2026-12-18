// Camera-facing strips sampled along a closed-form curve in world space.
// The head and each point along its trail share exactly the same equation.
export const flightVertex = /* glsl */ `
  uniform float showTime;
  uniform float curtain;
  attribute vec4 origin;
  attribute vec4 motion;
  attribute vec4 tint;
  attribute vec4 duration;
  attribute vec4 detail;
  varying vec4 vTint;
  varying vec4 vLight;

  void main() {
    float age = clamp(showTime-origin.w, .0001, duration.y);
    float life = age/duration.y;
    float key = duration.w;
    #ifdef TAIL
      float h = position.x;
      float behind = min(age,duration.z)*h;
    #else
      float behind = 0.;
      float h=0.;
    #endif
    bool rain = detail.x==1.;
    bool goingUp = detail.x==2.;
    float t = max(.0,age-behind);
    float k = motion.w;
    float g = duration.x;
    float speed = exp(-k*t);
    float stepTime = (1.-speed)/k;
    vec3 down = vec3(0.,g/k,0.);
    vec3 p = origin.xyz + motion.xyz*stepTime - down*(t-stepTime);
    vec3 velocity = (motion.xyz+down)*speed-down;
    // The thin dust hanging in the wake falls more gently and drifts
    // sideways. Its vertical offset vanishes at the point of emission.
    float slide = rain?1.24:.574;
    float gust = detail.y*(rain?1.2:.45);
    p.y -= slide*behind*behind;
    p.z += gust*(t*t + 1.8*behind);
    velocity.y += 2.*slide*behind;
    velocity.z += gust*(2.*t-1.8);
    vec4 eye = viewMatrix*vec4(p,1.);
    vec4 clip = projectionMatrix*eye;
    float f = 61.1*key+21.*detail.z;
    float blink = sin(17.*age+f)*sin(37.*age+f);
    float glint = .925+.13*blink;
    if(detail.x==3.)glint *= 1.+.65*sin(17.7*age+f);
    float early = smoothstep(.0,.048,age);
    float late = 1.-smoothstep(goingUp?.843:(rain?.56:.62),1.,life);
    if(rain)late *= 1.-.38*life+.35*life*blink;
    float value = min(early,late)*glint*curtain;
    vec3 warm = mix(tint.rgb, tint.rgb*vec3(1.,.59,.22),min(1.,h+life*.36));
    float magnify = projectionMatrix[1].y / max(.1,-eye.z);
    float diameter = tint.a * magnify;
    #ifdef TAIL
      vec3 ve = mat3(viewMatrix)*velocity;
      vec2 projected = ve.xy*eye.z-eye.xy*ve.z;
      vec2 perp = normalize(vec2(projected.y,-projected.x)+vec2(.00001));
      float requested = diameter*(1.46-.612*h)*(1.-.29*life);
      float width = max(.00267,requested);
      clip.xy += width*position.y*perp*vec2(projectionMatrix[0].x/projectionMatrix[1].y,1.)*clip.w;
      float exposure = min(1.,requested/.00223);
      vTint = vec4(warm, value*exposure*(rain?1.19:.86));
      vLight = vec4(position.y, h, t*36.+key*109.,rain?1.:0.);
    #else
      float width = max(.0138,diameter*(goingUp?11.:7.45));
      clip.xy += width*position.xy*vec2(projectionMatrix[0].x/projectionMatrix[1].y,1.)*clip.w;
      vTint = vec4(tint.rgb, value*min(1.,diameter*695.)*(goingUp?1.75:1.));
      vLight = vec4(position.xy, .74+.5*key,blink);
    #endif
    gl_Position=clip;
  }
`

export const flightPixel = /* glsl */ `
  varying vec4 vTint;
  varying vec4 vLight;
  void main() {
    vec3 light = vTint.rgb;
    #ifdef TAIL
      float h = vLight.y;
      float l = vLight.z*1.813;
      float s = vLight.x;
      float core = exp(-s*s*6.3);
      float grain = fract(sin(floor(l))*543.462);
      float bead = exp(-23.*pow(abs(fract(l)-.5),2.))*smoothstep(.58,.994,grain);
      float fade = 1.-h*h*.925;
      float dust = mix(1.,.174+1.1*grain+3.9*bead,vLight.w*smoothstep(.04,.27,h));
      light *= (core+.088*(1.-s*s))*fade*dust;
    #else
      vec2 q = vLight.xy;
      float r2 = dot(q,q);
      float hot = exp(-r2*113./vLight.z);
      float glow = exp(-r2*7.);
      float halo = max(.0,1.-r2);
      float star = exp(-62.*min(abs(q.x),abs(q.y)))*exp(-7.*sqrt(r2));
      float strength = max(max(light.r,light.g),light.b);
      light *= (.067*glow+.018*halo*halo+.538*star)*(1.+.13*vLight.w);
      light += mix(vTint.rgb,vec3(strength),.38)*hot*2.1;
    #endif
    gl_FragColor=vec4(light*vTint.a,1.);
  }
`

export const glareVertex=/* glsl */ `
  uniform float showTime;
  attribute vec4 origin;
  attribute vec4 props;
  attribute vec4 tint;
  varying vec2 vUV;
  varying vec4 vTint;
  varying float vCore;
  void main(){
    vUV=position.xy;
    float age = max(.0,showTime-origin.w);
    vec4 eye = viewMatrix*vec4(origin.xyz,1.);
    eye.xy += vUV*props.x*(.58+.47*age);
    gl_Position=projectionMatrix*eye;
    vTint=vec4(tint.rgb, props.y*(.28+.72*smoothstep(.0,.045,age))*
         (.98*exp(-age*4.74)+.116*exp(-age*1.94)));
    vCore=props.y*(1.-smoothstep(.76,2.36,age));
  }
`
export const glarePixel=/* glsl */ `
  varying vec2 vUV;
  varying vec4 vTint;
  varying float vCore;
  void main(){
    float r2 = dot(vUV,vUV);
    float nucleus = exp(-r2*1228.);
    float star = exp(-22.*length(vUV))*exp(-491.*min(abs(vUV.x),abs(vUV.y)));
    vec3 c = vTint.rgb*(.49*exp(-6.*r2)+1.13*exp(-69.*r2)+2.2*star);
    c += (vec3(1.)+vTint.rgb)*nucleus*3.;
    c*=vTint.w;
    c+=vTint.rgb*vCore*(.59*star+.042*exp(-r2*43.));
    c+=mix(vTint.rgb,vec3(1.),.43)*vCore*nucleus*3.1;
    gl_FragColor=vec4(c,1.);
  }
`

export const dustVertex=/* glsl */ `
  uniform float showTime;
  uniform float curtain;
  attribute vec4 origin;
  attribute vec4 tint;
  attribute vec4 motion;
  varying vec2 vUV;
  varying vec3 vInk;
  void main(){
    float t=max(.0,showTime-origin.w);
    vec3 p=origin.xyz+motion.xyz*t-vec3(0.,3.81*t*t,0.);
    vec4 eye=viewMatrix*vec4(p,1.);
    vec4 clip=projectionMatrix*eye;
    float key=motion.w;
    float flicker=.213+.787*pow(.5+.5*sin(key*56.+t*11.2),2.);
    float weight=smoothstep(.0,.126,t)*(1.-smoothstep(tint.w*.49,tint.w,t));
    float width=max(.0033,(.213+key*.326)*projectionMatrix[1].y/max(.1,-eye.z));
    clip.xy+=width*position.xy*vec2(projectionMatrix[0].x/projectionMatrix[1].y,1.)*clip.w;
    gl_Position=clip;
    vUV=position.xy;
    vInk=tint.rgb*weight*flicker*curtain;
  }
`

export const dustPixel=/* glsl */ `
  varying vec2 vUV;
  varying vec3 vInk;
  void main(){
    float q=dot(vUV,vUV);
    gl_FragColor=vec4(vInk*exp(-q*8.),1.);
  }
`
