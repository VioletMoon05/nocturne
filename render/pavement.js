import {loadField} from './maps.js'

// Shadow detail in the street plane. This field is traced with the same
// street furniture and decorative ironwork used to build the playable city.
export function pavementAtlas(pending) {
  const streets={value:null},detail={value:0}
  loadField(new URL('./pavement.webp',import.meta.url).href,
    'The pavement under the standards',true,streets,detail,pending)
  return {paving:streets,footProof:detail}
}

export const PAVEMENT=/* glsl */ `
  uniform sampler2D paving;
  uniform float footProof;
  vec3 groundLight(vec3 color,vec3 p,float distanceTo) {
    vec2 st=p.xz/384.+.5;
    vec2 sx=dFdx(st),sy=dFdy(st);
    vec2 slope=abs(vec2(dFdx(p.y),dFdy(p.y)));
    if(p.y>.294||p.y<-.27||distanceTo>76.||footProof<.5)return color;
    float border=max(abs(p.x),abs(p.z));
    if(border>178.)return color;
    float floorMask=(1.-smoothstep(.148,.294,p.y))*smoothstep(-.27,-.02,p.y);
    // Angular error in the reconstructed surface rises with distance.
    // Exclude vertical fascias and the front face of a wheel or shoe.
    float pixel=.00047+.0012*distanceTo;
    float land=1.-smoothstep(pixel*.56,pixel*2.26,min(slope.x,slope.y)+.26*max(slope.x,slope.y));
    floorMask*=land*(1.-smoothstep(42.,76.,distanceTo));
    floorMask*=1.-smoothstep(174.,178.,border);
    vec3 data=textureGrad(paving,st,sx,sy).rgb;
    // Channel R holds lamp visibility, G received flux and B the fraction
    // of ambient light remaining in shallow recesses. Keep reflections
    // alive in the dark under an eave and let reflected windows run over
    // a dry edge when they appear close to the horizon.
    float beam=smoothstep(.017,.841,data.g);
    float screen=smoothstep(.154,1.,data.r);
    float sky=smoothstep(.197,.999,data.b);
    float lit=smoothstep(.124,.674,max(color.r,max(color.g,color.b)));
    vec3 shade=mix(vec3(.35,.39,.48),vec3(.965,.984,1.054),sky);
    shade*=mix(vec3(.296,.336,.492),vec3(.881,.895,.922),screen);
    shade*=vec3(.854,.962,1.032)+vec3(.671,.531,.22)*beam;
    vec3 light=color*shade;
    light+=vec3(.0104,.00543,.00141)*beam*(.184+.816*sky);
    float amount=floorMask*(1.-lit*.685);
    return mix(color,light,amount);
  }
`
