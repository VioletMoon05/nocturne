// Impact centres live on the recessed glass plane, in metres. Keep only
// the most recent panes so the normal city shader stays inexpensive.
const marks = new Float32Array(4 * 16)
export const fractureUniforms = { brokenGlass: { value: marks }, brokenCount: { value: 0 } }
export function resetGlass() { fractureUniforms.brokenCount.value = 0 }
export function breakGlass(x,y,z,radius) {
  // A second round in an existing hole should not spawn a complete
  // curtain of fresh glass. A later collision can still open it wider.
  for(let i=0;i<4*fractureUniforms.brokenCount.value;i+=4){
    if(radius>marks[i+3]+.0001)continue
    if((marks[i]-x)**2+(marks[i+1]-y)**2+(marks[i+2]-z)**2<(marks[i+3]*.334)**2)return false
  }
  marks.copyWithin(4,0,marks.length-4)
  marks.set([x,y,z,radius])
  const count = fractureUniforms.brokenCount
  count.value = Math.min(16,count.value+1)
  return true
}
export const fractureGLSL = /* glsl */ `
  uniform vec4 brokenGlass[16];
  uniform int brokenCount;
  vec3 fracturePane(vec3 base,vec3 pos){
    for(int k=0;k<16;k++){
      if(k>=brokenCount) break;
      vec4 cut=brokenGlass[k];
      vec3 delta=pos-cut.xyz;
      float r=length(delta)/cut.w;
      if(r>1.6)continue;
      vec2 v=vec2(delta.x+delta.z,delta.y);
      float a=atan(v.y,v.x+.00001);
      float cutEdge=.51+.11*cos(7.*a)+.064*sin(13.*a+1.)+.036*sin(27.*a+2.);
      float angle=a*2.7056+sin(4.*a)*.31+.16*sin(18.*r+cos(6.*a));
      float rays=abs(fract(angle)-.5)*r*.37;
      float arc=abs(fract((r-cutEdge)*5.11)-.5)*.196;
      float split=min(rays,arc+.029*step(.08,rays));
      float vein=1.-smoothstep(.002,.012,split);
      float fade=1.-smoothstep(.63,1.58,r+.16*cos(9.*a));
      float rim=1.-smoothstep(.003,.031,abs(r-cutEdge));
      vec3 shade=base*mix(.21,.89,step(cutEdge,r));
      return mix(base,shade+vec3(.39,.61,.77)*(rim+.48*vein*step(cutEdge,r)),fade);
    }
    return base;
  }
`
