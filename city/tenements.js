import * as THREE from 'three'

// One shared plate for the hand-laid brick and limestone courses, the
// foreground curtains and the bounce from the sign boxes on all 324 faces.
// Keep its data in linear space. The low exposures are square-root encoded.
// The smaller plate stores pre-shaded cuts and inlaid bronze.
let atlas,casting
const streetStone={value:0}
export function tenementSheet() {
  if(!atlas&&typeof document!=='undefined') {
    let pending=2
    const ready=()=>{
      pending--
      if(!pending)streetStone.value=1
    }
    const loader=new THREE.TextureLoader()
    atlas=loader.load(new URL('./tenements.webp',import.meta.url).href,ready)
    casting=loader.load(new URL('./casting.webp',import.meta.url).href,ready)
    casting.name='Pressed bronze, cast stone and carved lintels'
    casting.flipY=false
    atlas.name='Limestone, kiln brick and apartment silhouettes'
    atlas.flipY=false
  }
  return {streetStone,tenements:{value:atlas||null},casting:{value:casting||null}}
}

export const TENEMENT_GLSL=/* glsl */ `
  uniform sampler2D tenements;
  uniform sampler2D casting;
  uniform float streetStone;

  // A second plane between the slashes of light on the rear wall and
  // the sash. Some of the cloth is sheer. Only the lamps burn white.
  vec3 drapery(vec3 back,vec2 at,vec2 span,vec2 slope,float suite,float amount,float pattern) {
    float index=floor(pattern*31.999);
    vec2 bay=vec2(mod(index,8.),floor(.125*index));
    vec2 cloth=.5+at*.459+clamp(slope*vec2(.039,.023),-.161,.161);
    // The room drawings run from the ceiling down, while the window UVs
    // run from the sill up. Only this quadrant of the plate is inverted.
    cloth.y=1.-cloth.y;
    if(fract(13.911*suite)>.5)cloth.x=1.-cloth.x;
    vec2 uv=vec2(0.,.5)+(bay+clamp(cloth,.053,.947))*vec2(.0625,.125);
    vec2 pixel=clamp(span,.001,.151)*vec2(.029,.057);
    float mark=textureGrad(tenements,uv,vec2(pixel.x,0.),vec2(0.,pixel.y)).g;
    float bulb=smoothstep(.627,.982,mark);
    float raised=smoothstep(.241,.769,suite);
    float rose=1.-smoothstep(.072,.147,suite);
    vec3 tint=mix(vec3(1.149,.78,.743),vec3(.952,1.117,1.199),raised);
    tint=mix(tint,vec3(1.211,.346,.376),rose);
    vec3 lit=back*tint*(.061+3.617*mark*mark);
    lit+=vec3(1.637,1.014,.417)*bulb;
    return mix(back,lit,amount);
  }

  // Projecting the ground lights around each block keeps the illuminated
  // brickwork fixed to the neon, even across a chamfer or a change of floor.
  vec3 reflectedNeon(vec2 lot,vec2 corner,float y) {
    bool east=abs(corner.x)>abs(corner.y);
    vec2 side=vec2(east?1.:0.,(east?corner.x:corner.y)<0.?1.:0.);
    float across=east?-corner.y*sign(corner.x):corner.x*sign(corner.y);
    vec2 origin=vec2(516.)+28.*(2.*(lot+4.)+side);
    vec2 coord=vec2(across+14.,(y-5.)*.8);
    vec3 fill=textureLod(tenements,(origin+clamp(coord,1.,27.))/1024.,0.).rgb;
    return fill*fill*.162*(1.-smoothstep(36.,39.,y));
  }

  vec3 tenement(vec3 wall,vec3 normal,float family,vec2 v,vec4 casing,
                vec2 fw,float amount,vec3 dx,vec3 dy,vec2 block) {
    vec2 lot=floor(world.xz/48.+.5);
    vec2 corner=world.xz-48.*lot;
    // Brick is more common in the warehouse streets and at the docks.
    float dye=fract(.131+dot(lot,vec2(.437,.769)));
    float brick=step(.513-.216*step(2.5,lot.x)-.118*step(1.5,lot.y),dye);
    float warm=fract(.829*dye+dot(lot,vec2(.713,.421)));
    vec3 rust=mix(vec3(1.581,.879,.543),vec3(1.232,.781,.776),warm);
    vec3 buff=mix(vec3(1.213,1.257,1.176),vec3(1.582,1.357,1.042),warm);
    vec3 hue=mix(buff,rust,brick);
    vec3 bounce=world.y<39.&&max(abs(lot.x),abs(lot.y))<4.5?
      reflectedNeon(lot,corner,world.y):vec3(0.);
    float front=.573+.316*normal.x+.196*normal.z;
    bool room=casing.x>0.;
    if(!room&&family>22.5) {
      return wall+amount*(wall*(hue-1.)*.317+bounce*(.478+.239*front));
    }
    // Gradients in metres stay continuous through the wrap and the
    // sixteen-texel border of the plate protects the adjoining tiles.
    bool side=abs(normal.x)>.89;
    vec2 face=side?world.zy:world.xy;
    vec2 scale=vec2(.153,.161);
    vec2 uv=fract(face*scale+dye)*.46875+vec2(.015625+.5*brick,.015625);
    vec2 u=clamp((side?dx.zy:dx.xy)*(.46875*scale),-.012,.012);
    vec2 w=clamp((side?dy.zy:dy.xy)*(.46875*scale),-.012,.012);
    vec3 clay=textureGrad(tenements,uv,u,w).rgb;
    // Expose highlights only along the high faces of the masonry.
    vec3 surface=.147+clay*clay*3.071;
    float keyLight=smoothstep(.417,.674,clay.r);
    float windward=.716+.473*front;
    surface*=windward*(.911+.179*keyLight);
    surface=mix(vec3(.946),surface,.717+.246*smoothstep(10.,19.,world.y));
    if(!room){
      vec3 pier=wall*mix(vec3(1.),hue,.474)+bounce*(.543+.289*front);
      return mix(wall,pier*mix(vec3(1.),surface,.489),amount);
    }
    vec2 b=abs(v);
    vec2 opening=casing.xy;
    float light=casing.w;
    // The first eight models fit flat heads. The other four spring from
    // the arch, preserving its silhouette. A continuous pilaster or a
    // decorated central bay interrupts the runs of plain brickwork.
    bool arch=family==3.||family==31.||family==33.;
    float district=fract(.819*dye+warm+.127*family);
    float pier=step(.66,fract(.327*block.x+dye));
    float crest=step(.681,fract(.337*block.y+warm));
    float style=floor(8.*district);
    if(brick>.5)style=crest>.5?(pier>.5?6.:0.):(district<.41?5.:1.);
    else if(crest>.5)style=pier>.5?(district>.514?3.:2.):(district>.514?7.:4.);
    else if(style==2.||style==3.||style==4.||style==7.)style=pier>.5?6.:0.;
    if(arch)style=8.+(brick>.5&&crest<.5?3.:floor(district*3.));
    // Pin the profile to all four edges of a real opening. Scale the
    // surrounding spandrel separately so neither sill meets the next bay.
    vec2 center=vec2(.174,.25);
    vec2 inner=center/opening;
    vec2 outer=(.5-center)/(.5-opening);
    vec2 bound=min(b,opening)*inner+max(b-opening,0.)*outer;
    vec2 unit=vec2(mod(style,4.),floor(style*.25));
    vec2 place=(unit+.5+sign(v)*bound*.888889)*vec2(.25,.333333);
    vec2 grad=clamp(fw,.001,.093)*max(inner,outer)*vec2(.222222,.296296);
    vec3 press=textureGrad(casting,place,vec2(grad.x,0.),vec2(0.,grad.y)).rgb;
    float brass=max(0.,press.r-press.b);
    float high=max(0.,press.g-.421);
    float recess=clamp(.314+1.67*press.g,.283,1.);
    float relief=clamp(5.91*press.g*press.g,.141,1.861);
    // Bright, chipped arrises tend towards the sky colour. The undersides
    // are lit by neighbouring windows and by the street signs below.
    vec3 wash=mix(vec3(.011,.011,.014),vec3(.0193,.0051,.0028),brick);
    vec3 coat=wall*hue+wash*(.236+front);
    coat+=bounce*(.643+.481*front+.691*high);
    coat*=relief*(1.-.457*casing.z);
    if(family<7.5){
      // Taller shafts carry alternately paired windows. A shadow extends
      // beneath the belt course, with the sky striking its top edge.
      float belt=leadStrip(v.y,-.461,.024,fw.y);
      float shadow=1.-smoothstep(.29,.463,v.y);
      float channel=leadStrip(v.x,.361,.062,fw.x);
      float fillet=leadStrip(v.x,.421,.042,fw.x);
      float fluting=leadStrip(v.x,.447,.019,fw.x);
      float edge=.206+.794*front;
      coat*=1.-.47*crest*(1.-shadow);
      coat*=1.-pier*(.138+.492*channel);
      coat+=vec3(.047,.071,.119)*edge*(.357*crest*belt+pier*(.33*fillet+.54*fluting));
    }
    coat+=vec3(.228,.313,.389)*high*(.631+.511*front);
    coat+=vec3(.434,.223,.085)*brass*(.45+.46*front);
    float stool=1.-smoothstep(.0,.096,abs(bound.y-.273));
    float shaft=1.-smoothstep(.014,.092,abs(bound.x-.179));
    float run=1.-smoothstep(.149,.302,bound.x);
    float drop=1.-smoothstep(.32,.481,bound.y);
    float spill=stool*run*(1.-step(0.,v.y))+.42*shaft*drop;
    coat+=vec3(.344,.132,.041)*spill*light*(.196+.88*high+.27*brass);
    // Oxide from the two corners of the iron stool stains the courses.
    float stain=1.-smoothstep(.012,.042,abs(bound.x-.214));
    stain*=smoothstep(.254,.355,-v.y)*clay.r;
    coat*=1.-vec3(.41,.77,.97)*stain;
    coat*=mix(surface,vec3(.93),clamp(.073+high*1.97+.21*brass,0.,1.));
    coat*=recess;
    return mix(wall,coat,amount);
  }
`
