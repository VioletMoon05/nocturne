// Sloping pools of luminous air under the highest reveal. A projected
// crown cuts a swath out of each pool: the veils can cross in front of a
// distant office but never in front of a nearer parapet.
import { SILVER } from './inversion.js'
export const INVERSION=/* glsl */ `
  ${SILVER}
  vec2 foldedAir(vec2 p,float speed) {
    vec2 flow=speed*vec2(.0043,-.0017)*seconds;
    vec2 at=vec2(.97*p.x+.21*p.y,.793*p.y-.463*p.x);
    float a=textureLod(weather,at*.0113-flow,0.).r;
    float b=textureLod(weather,at*vec2(.0106,.021)+flow*.41+.118*a,0.).r;
    float v=textureLod(weather,at*vec2(.026,.055)-flow*.66+vec2(.13*b,.176*a),0.).r;
    float density=.37*a+.41*b+.22*v;
    float crest=smoothstep(.53,.63,density);
    return vec2(smoothstep(.413,.69,density),crest);
  }
  vec3 lowCloud(vec3 c,vec3 ray,float d) {
    if(d<19.||ray.y>-.003)return c;
    vec3 o=eye[3].xyz;
    float north=smoothstep(.713,.962,-ray.z);
    float late=smoothstep(-.033,.22,ray.x);
    float west=smoothstep(.617,.867,-ray.x);
    // Three slanting curtains move at different speeds across the shore.
    // Their leading edges are vertical, so the low sun can pick out the
    // lit folds without compressing the fog into lines near the horizon.
    vec2 toward=normalize(mix(vec2(-.141,-.99),vec2(-.999,.071),west));
    vec2 across=vec2(-toward.y,toward.x);
    float traverse=max(.287,dot(ray.xz,toward));
    float nearPlane=dot(o.xz,toward);
    vec3 hue=mix(vec3(.025,.037,.079),vec3(.038,.035,.108),late);
    hue=mix(hue,vec3(.066,.038,.108),west);
    float hit=0.,response=0.;
    for(int j=0;j<3;++j) {
      float depth=j==0?46.27:j==1?108.4:207.6;
      float t=(depth-nearPlane)/traverse;
      float spread=j==0?12.53:j==1?30.1:67.5;
      if(t>d+spread)continue;
      vec3 p=o+ray*t;
      float cut=j==0?76.48:j==1?83.45:89.54;
      if(p.y>cut+9.74)continue;
      float height=1.-smoothstep(cut-6.39,cut+9.74,p.y);
      float crossFade=smoothstep(-spread,spread,d-t);
      vec2 q=vec2(dot(p.xz,across),p.y-cut);
      vec2 layer=foldedAir(q+float(j)*vec2(31.,87.),1.-.164*float(j));
      float power=j==2?.401:j==1?.413:.274;
      float opacity=crossFade*height*power*(.037+.293*layer.y+.878*layer.x);
      hit+=opacity*(1.-hit);
      response=max(response,opacity*layer.y);
    }
    float glass=smoothstep(.042,.19,amount(c));
    hit*=.38+.62*max(north,west);
    hue+=response*vec3(.042,.066,.081);
    c=mix(c,hue,hit*(1.-.46*glass));
    // Below the broken crowns, the city disappears into one shared bank.
    // Accumulate there along the same ray, even when depth changes from
    // a close facade to an alley just a pixel away.
    float bearing=ray.x*inversesqrt(max(.001,dot(ray.xz,ray.xz)));
    float hollow=smoothstep(-.928,-.681,bearing)*(1.-smoothstep(-.153,.047,bearing));
    float bottom=o.y+ray.y*d;
    if(hollow>.001&&bottom<83. && d>36.) {
      vec3 sheet=o+ray*((112.75-nearPlane)/traverse);
      vec2 fold=vec2(dot(sheet.xz,across),sheet.y-56.);
      vec2 curls=foldedAir(fold*vec2(.897,1.286),.837);
      vec2 plumes=foldedAir(fold*vec2(-1.637,2.238)+vec2(34.7,124.),.577);
      float density=.48*curls.x+.13*curls.y+.27*plumes.x+.12*plumes.y;
      float y=bottom+5.37*(.421-density);
      float depth=1.-smoothstep(66.7,80.5,y);
      float subsumed=smoothstep(36.,54.,d)*depth;
      vec3 base=mix(vec3(.012,.016,.038),vec3(.031,.039,.087),density);
      base+=vec3(.006,.006,.019)*smoothstep(.267,.564,-ray.y);
      c=mix(c,base,subsumed*hollow*(1.-.613*glass));
    }
    return c;
  }
  vec3 inversion(vec3 c,vec3 ray,float d) {
    vec3 result=c;
    if(inversionLoaded>.5&&atmospheric)result=moonBank(c,ray,d);
    else result=lowCloud(c,ray,d);
    return result;
  }
`
