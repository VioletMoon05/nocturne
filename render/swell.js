import {waterLevel} from '../city/river.js'

// Amplitude, wave vector and phase. Use one set of constituents for
// the navigable surface, the painted glints and the boat's waterline.
const waves=[
  [.036,.408,1.163,.936],
  [.0284,.986,-1.473,2.153],
  [.018,-2.056,.859,.053],
  [.0113,.798,3.088,4.852],
  [.0062,-1.937,4.235,3.465]
].map(([a,kx,kz,d])=>[a,kx,kz,d,Math.sqrt(9.81*Math.hypot(kx,kz))])

export function height(x,z,t) {
  let y=waterLevel
  for(const [a,kx,kz,d,w] of waves) {
    const s=Math.sin(kx*x+kz*z+d-t*w)
    y+=a*s*(1+.13*s)
  }
  return y
}

const f=n=>n.toFixed(8)
const entry=([a,kx,kz,d,w])=>'  swell(h,q,vec2('+f(kx)+','+f(kz)+'),'+f(a)+','+f(d)+' - tide*'+f(w)+');'
export const SWELL=/* glsl */ `
  const float riverLevel=${f(waterLevel)};
  uniform float tide;
  void swell(inout vec3 h,vec2 q,vec2 k,float amp,float phase) {
    float theta=dot(q,k)+phase;
    float y=sin(theta);
    h.x+=amp*y*(1.+.13*y);
    h.yz+=amp*k*cos(theta)*(1.+.26*y);
  }
  vec3 wave(vec2 q) {
    vec3 h=vec3(riverLevel,0.,0.);
${waves.map(entry).join('\n')}
    return h;
  }
  float riverX(float z) {
    float north=145.*smoothstep(170.,390.,-z)+45.*smoothstep(392.,520.,-z);
    float south=124.*smoothstep(184.,387.,z)-24.*smoothstep(387.,515.,z);
    return 268.+north+south;
  }
`
