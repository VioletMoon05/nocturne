// The upper courses share the packed linear scans used on the lower
// buildings. Work in metres, independently of the number of windows or
// how the skyline combined the panels. No extra geometry or texture loads.
export function masonryScans(ctx){
  const m=ctx.materials
  return {
    wallsAshlar:{value:m.ashlar?.userData?.veins||null},
    wallsCasting:{value:m.metal?.userData?.veins||null},
    wallsRender:{value:m.stone?.userData?.veins||null}
  }
}

export const MASONRY_GLSL=/* glsl */ `
  #ifdef CUT_STONE
  uniform sampler2D wallsAshlar;
  uniform sampler2D wallsCasting;
  uniform sampler2D wallsRender;

  vec3 cutFace(vec3 base,vec3 point,vec3 dx,vec3 dy,vec3 n,vec3 ray,float meters,
               float seed,float alloy,float wash) {
    // Quantise only the projection axis. A tiny fluctuation in a derivative
    // normal must not move a texture across a hundred-metre office tower.
    vec2 axis=sign(n.zx)*step(vec2(.221),abs(n.zx))*vec2(1.,-1.);
    axis*=inversesqrt(max(dot(axis,axis),1.));
    vec3 T=vec3(axis.x,0.,axis.y);
    vec2 xy=vec2(dot(T,point),point.y);
    vec2 gx=vec2(dot(T,dx),dx.y),gy=vec2(dot(T,dy),dy.y);
    float width=max(dot(gx,gx),dot(gy,gy));
    float amount=wash*(1.-smoothstep(.67,1.,abs(n.y)))*
      (1.-smoothstep(52.,137.,meters))*(1.-smoothstep(.05,.67,width));
    if(amount<.01)return base;

    // Alternating bays have cast bronze ribs, dressed stone, or lime
    // stucco. A second, larger sample varies wetness under ledges.
    vec2 off=fract(seed*vec2(.8293,.6683));
    float sc=alloy>.5?.486:.248+.042*off.x;
    vec2 uv=xy*sc+off;
    vec4 sampleWall;
    if(alloy>.5)sampleWall=textureGrad(wallsCasting,uv,gx*sc,gy*sc);
    else if(off.y>.26)sampleWall=textureGrad(wallsAshlar,uv,gx*sc,gy*sc);
    else sampleWall=textureGrad(wallsRender,uv,gx*sc,gy*sc);
    vec2 dripScale=vec2(.1132,.0419);
    vec4 damp=textureGrad(wallsRender,xy*dripScale+off.yx,gx*dripScale,gy*dripScale);
    float tone=sampleWall.b-.416;
    float dark=damp.b-.416;
    vec2 h=sampleWall.rg-.502;
    float rough=clamp(.39+.84*(sampleWall.a-.627)+.52*(damp.a-.627)-.32*tone,.093,.91);
    vec3 N=normalize(n+(T*h.x+vec3(0.,h.y,0.))*(1.84-.711*alloy));
    vec3 incident=reflect(ray,N);
    float horizon=smoothstep(-.21,.924,incident.y);
    float edge=1.-clamp(dot(-ray,N),0.,1.);
    float bounce=clamp(1.+tone*2.491+dark*1.644+dot(h,vec2(.334,.573)),.439,1.825);
    float raking=clamp(.39-.46*N.z+.32*N.x+.37*N.y,.11,.83);
    vec3 sky=mix(vec3(.035,.016,.008),vec3(.014,.035,.078),horizon);
    float catchLight=(.11+.51*edge*edge)*(.36+.79*alloy)*(1.-rough);
    vec3 coat=base*bounce*(.89+.31*raking)+sky*catchLight;
    return mix(base,coat,amount);
  }
  #endif
`
