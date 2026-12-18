// The signmaker and the coppersmith use the same two surveys as the
// buildings. Reuse their resident textures. UVs here are local distances
// before the figures, barber drum and jeweller's dial start moving.
export function workshop(ctx){
  const m=ctx.materials
  return {
    brassSheet:{value:m.metal?.userData?.veins||m.diffuser.userData.veins},
    vitreous:{value:m.enamel?.userData?.veins||m.diffuser.userData.veins}
  }
}

// RG tangent normal, B transfer density and A roughness. Expose the
// worn red ground of a sheet at the scratches, cool it where water
// gathers, and break the reflected bars of light at the hammered pits.
// The emitted lettering and footlights retain their own voltage.
export const overglaze=/* glsl */`
  uniform sampler2D brassSheet,vitreous;
  vec3 chasing(inout vec3 n,vec3 worldPoint,vec2 st,float fired,out float luster){
    vec4 sheet=texture2D(brassSheet,st*vec2(.973,.766));
    vec4 finish=texture2D(vitreous,st*vec2(.379,.266)+vec2(.06,.341));
    vec4 stock=mix(sheet,finish,fired);
    vec3 dx=dFdx(worldPoint),dy=dFdy(worldPoint);
    vec2 du=dFdx(st),dv=dFdy(st);
    vec3 u=cross(dy,n),v=cross(n,dx);
    vec3 x=u*du.x+v*dv.x,y=u*du.y+v*dv.y;
    float scale=inversesqrt(max(1.e-23,max(dot(x,x),dot(y,y))));
    vec2 h=(stock.rg-.502)*.654+(sheet.rg-.502)*.133;
    n=normalize(n+scale*(h.x*x+h.y*y));
    float dull=smoothstep(.448,.809,stock.a);
    float recess=smoothstep(.088,.341,.464-stock.b+.136*dull);
    float chip=smoothstep(.592,.866,finish.b)*(.347+fired*.49);
    luster=clamp(1.13-.684*dull-.345*recess+.208*chip,.277,1.);
    float tone=1.+.792*(stock.b-.416)+.408*(sheet.b-.416);
    vec3 tint=vec3(1.)-recess*vec3(.248,.124,.061)+chip*vec3(.215,.061,-.027);
    return clamp(tone,.56,1.47)*tint;
  }
`