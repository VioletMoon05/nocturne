 // Lamps are fixed along Star Avenue. Each surface samples the same field
 // in metres so the spill moves from a cheek to a lapel and comes to rest
 // with the tram at each stop. Across the tracks the signs differ by block.
const passing = /* glsl */ `
  vec3 avenueSpill(vec3 p,float bank) {
    float x=p.x+.46*(p.y-2.)*bank+bank*2.71;
    float post=abs(mod(x+6.,12.)-6.);
    float signD=abs(mod(x+18.,48.)-24.);
    vec3 gas=vec3(1.,.49,.18)*exp2(-.49*post*post);
    vec3 neon=mix(vec3(.13,.64,1.19),vec3(1.19,.11,.12),
                  smoothstep(-.45,.45,bank*sin(x*.06545+1.27)));
    return gas+neon*(.76+.24*cos(signD*2.33))*exp2(-.081*signD*signD);
  }
`

export function streetExposure(shader) {
  shader.fragmentShader=passing+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 tramN=normalize(nFace);
    vec3 tramEye=normalize(cameraPosition-nWorld);
    float velvet=1.-smoothstep(.05,.59,abs(dot(tramEye,tramN)));
    vec3 spill=avenueSpill(nWorld,1.)*max(0.,.21+.79*tramN.z)
              +avenueSpill(nWorld,-1.)*max(0.,.21-.79*tramN.z);
    float aperture=smoothstep(.74,1.87,nWorld.y)*(1.-smoothstep(2.51,3.21,nWorld.y));
    outgoingLight+=spill*aperture*(vec3(.017+.079*velvet)+min(outgoingLight,vec3(.53))*.48);
    #include <opaque_fragment>
  `)
}

// The shared rain texture is anchored to the pane. Separate streams gather,
// accelerate and leave a narrow trail surrounded by a band of clearer glass.
export function wetWindows(material) {
  if(material.userData.paneTime)return material.userData.paneTime
  const time=material.userData.paneTime={value:0}
  const setup=material.onBeforeCompile
  material.customProgramCacheKey=()=>'nocturne:24:rain'
  material.onBeforeCompile=shader=>{
    setup(shader)
    if(!shader.uniforms.nBeads?.value)return
    shader.uniforms.paneTime=time
    shader.vertexShader='varying vec3 windowLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwindowLocal=position;')
    shader.fragmentShader=passing+`
      varying vec3 windowLocal;
      uniform float paneTime;
      uniform sampler2D nBeads;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(windowLocal.y>1.6){
        bool endGlass=abs(windowLocal.z)>4.8;
        vec2 glassUV=endGlass?windowLocal.xy:windowLocal.zy;
        float column=floor(glassUV.x*8.);
        vec3 rng=fract((column+71.)*vec3(.61803,.41421,.754877));
        float phase=paneTime*(.073+.086*rng.x)+rng.y;
        float head=2.87-1.62*fract(phase-.104*sin(6.28318*phase));
        float path=(column+.17+.66*rng.z)*.125+.0027*sin(glassUV.y*24.+column)
                   +.0007*sin(glassUV.y*83.+column);
        vec2 q=vec2(glassUV.x-path,glassUV.y-head);
        float pix=max(.00035,fwidth(glassUV.x));
        float tail=smoothstep(.0,.013,q.y)*(1.-smoothstep(.035,.35,q.y));
        float run=tail*(1.-smoothstep(.0003,.0016+pix,abs(q.x)));
        float drop=1.-smoothstep(.002,.0049+pix,length(q*vec2(1.,.56)));
        vec4 film=texture2D(nBeads,glassUV*vec2(1.12,1.06)+.163*sign(windowLocal.x));
        float wipe=tail*(1.-smoothstep(.002,.012,abs(q.x)));
        vec2 tilt=(film.rg*2.-1.00392)*(1.-wipe)+drop*q*vec2(144.,84.);
        float beads=film.b*(1.-wipe);
        float rivulet=run+.63*film.a;
        float frameD=endGlass?abs(glassUV.x):abs(mod(glassUV.x+.4085,.817)-.4085);
        float mist=1.-smoothstep(1.71,1.9,glassUV.y);
        if(!endGlass)mist+=smoothstep(.299,.391,frameD);
        vec3 shine=avenueSpill(nWorld,sign(nWorld.z-24.));
        vec3 skyLight=vec3(.23,.39,.62)+shine*.68;
        float pin=smoothstep(.24,.68,dot(tilt,vec2(-.44,.9)));
        float density=clamp(beads*.28+pin*.49+drop*.42+.22*rivulet+mist*.075,0.,.78);
        float old=diffuseColor.a;
        diffuseColor.a=old+(1.-old)*density;
        vec3 wet=skyLight*(.08+.79*pin+.34*rivulet+.26*drop+.18*mist);
        outgoingLight=(outgoingLight*old*(1.-density)+wet*density)/max(.001,diffuseColor.a);
      }
      #include <opaque_fragment>
    `)
  }
  return time
}
