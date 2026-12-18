// Analytic companion to the cyclorama, in linear units. A smooth surface
// picks up the thin rose light below the cloud bank and a cold moon glint.
// Broader lobes spread their power over more of the upper hemisphere.
export const SKY_IRRADIANCE=/* glsl */ `
  vec3 skyLight(vec3 ray,float roughness) {
    float r2=roughness*roughness;
    float upper=smoothstep(-.103-.29*r2,.024+.06*r2,ray.y);
    float west=smoothstep(.49,.959,-ray.x);
    float north=smoothstep(.50,.837,-ray.z);
    float clearWater=north*(1.-smoothstep(-.173,.218,ray.x));
    float zen=smoothstep(.074,.701,ray.y);
    vec3 sky=mix(vec3(.0118,.0165,.0397),vec3(.0028,.0049,.0178),zen);
    sky*=1.-.76*clearWater;
    float level=ray.y-.042-.034*west;
    float band=.0036+.0146*west+.069*r2;
    float nearHorizon=band/(band+level*level);
    float dusk=west*(1.-.86*clearWater);
    vec3 light=mix(vec3(.032,.023,.061),vec3(.185,.011,.047),dusk);
    sky+=light*(1.-.46*r2)*nearHorizon*nearHorizon;
    vec3 moon=vec3(.003854,.26784,-.963456);
    float separation=max(0.,1.-dot(ray,moon));
    float size=.000178+.046*r2*r2;
    float disc=size/(size+separation);
    float halo=.0028+.064*r2;
    float glow=halo/(halo+separation);
    sky+=vec3(.082,.16,.463)*glow*glow*(.0028/halo);
    sky+=vec3(1.13,1.56,2.117)*disc*disc*(.000178/size);
    return upper*sky;
  }
`
