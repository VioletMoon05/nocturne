// Broad colour held in the negative, then compressed along the highlight's
// own hue. A second, finer amber halo comes only from a genuinely hot core.
export const EMULSION=/* glsl */ `
  vec3 develop(vec3 light,vec3 halo,float falloff) {
    vec3 c=max(light,vec3(0.));
    float luminance=dot(c,vec3(.267,.671,.062));
    float lamp=smoothstep(.16,.81,luminance);
    float noir=1.-smoothstep(.006,.193,luminance);
    vec3 ember=halo*vec3(.966,.899,.957)*(1.-.241*lamp);
    float amber=smoothstep(.002,.074,halo.r-halo.b);
    ember+=vec3(.094,.018,.004)*amber*min(.48,halo.r);
    // Keep shaded ground and wool rich even when a bright fixture fills
    // part of the lens. A soft toe brings the shadow just above black.
    vec3 body=c*mix(vec3(1.088,1.054,1.031),vec3(.769,.806,.862),noir);
    // Reduce magenta contamination of stone, changing with exposure.
    // The unexposed stock has a slight blue cast. The hot portions lean
    // towards tungsten with minimal hue drift in the bright neon.
    float dusk=street*(1.-smoothstep(.23,.754,luminance));
    // Separate the light coming through glass from the low blue return
    // on stone. The high roll-off stays neutral for headlamps and neon.
    float tungsten=smoothstep(.004,.163,min(c.r-.73*c.b-.28*c.g,1.24*c.g-.63*c.b));
    float saturation=1.-(.096-.106*tungsten)*dusk;
    float value=dot(body,vec3(.263,.652,.085));
    body=mix(vec3(value),body,saturation);
    vec3 threadLight=mix(vec3(.971,1.059,1.078),vec3(1.031,1.084,.972),tungsten);
    body*=mix(vec3(1.),threadLight,dusk);
    // Let the lamps be the brightest points. Keep a blue toe in the
    // shadows and cool down the red diffuse spill between shop fronts.
    float low=1.-smoothstep(.021,.244,luminance);
    vec3 absorption=mix(vec3(.74,.78,.92),vec3(.49,.58,.75),low);
    body*=mix(vec3(1.),absorption,street*(1.-lamp));
    ember*=mix(vec3(1.),vec3(.86,.91,1.02),street*low);
    vec3 dye=(body+ember)*falloff;
    float lightness=dot(dye,vec3(.254,.666,.080));
    float peak=max(dye.r,max(dye.g,dye.b));
    float knee=max(.0,peak-.448);
    float target=.448+.566*(1.-exp(-1.829*knee));
    float comp=min(1.,target/max(.0001,peak));
    vec3 compressed=dye*comp;
    vec3 silver=min(vec3(.451),dye)+.549*(1.-exp(-max(vec3(0.),dye-.451)*1.823));
    float hot=smoothstep(.219,1.59,lightness);
    return mix(compressed,silver,.27+.65*hot);
  }
`
