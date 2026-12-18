import * as THREE from 'three'
import { loadField, approachStreet } from '../render/maps.js'

// Poly Haven, Granite Tile and Worn Asphalt (CC0). The street's existing
// survey owns every joint and bevel. Read only the interiors of scanned
// slabs, orient each piece to the bond, and carry the normal back to XZ.
// RG = tangent normal, B = surface roughness, A = local reflectance.
export function pavingScans(ctx) {
  const slate={value:null},pitch={value:null},weight={value:new THREE.Vector2()}
  const waiting=[], stone={value:0}, road={value:0}, blend=weight.value
  loadField(new URL('./graniteFlags.webp',import.meta.url).href,'Paving • granite',true,slate,stone,waiting)
  loadField(new URL('./roadMetal.webp',import.meta.url).href,'Paving • aggregate',true,pitch,road,waiting)
  ctx.updates.push((dt,time)=>{
    if(waiting.length){
      const map=waiting[0].texture
      map.wrapS=map.wrapT=THREE.RepeatWrapping
      map.anisotropy=4
      approachStreet(ctx.renderer,waiting,ctx.camera.position.y,time)
    }
    if(blend.x<stone.value)blend.x=Math.min(1,blend.x+dt*4)
    if(blend.y<road.value)blend.y=Math.min(1,blend.y+dt*4)
  })
  return {flagStone:slate,roadMetal:pitch,scanWeight:weight}
}

export const petrography=/* glsl */ `
  #define PAVING_SCANS
  uniform sampler2D flagStone;
  uniform sampler2D roadMetal;
  uniform vec2 scanWeight;
  // Never differentiate through a flagstone boundary. Opposite sides of
  // a joint are often several tiles apart in the source image.
  vec4 granite(vec2 slab,vec2 dx,vec2 dy,float stone){
    float n=floor(24.999*stone);
    vec2 pick=vec2(mod(n,5.),floor(n*.2));
    vec2 tile=.5-fract(slab);
    vec2 signUV=step(vec2(.5),fract(vec2(37.33,79.83)*stone))*2.-1.;
    vec2 sampleUV=(pick+.5-.907*signUV*tile)*.2;
    vec4 form=textureGrad(flagStone,sampleUV,dx*(.1814*signUV),dy*(.1814*signUV))-.5;
    form.xy*=signUV*vec2(1.,-1.);
    return form;
  }
`

// A film of water fills the smallest pits first. Retain the colour of the
// rock below it while reducing the tangent deflection all the way to zero.
export const stoneGrain=/* glsl */ `
  survey=nearWet*(sidewalk?scanWeight.x:scanWeight.y)*
    (1.-smoothstep(.009,.054,max(pixel.x,pixel.y)))*(1.-.98*rails);
  if(survey>.0){
    if(sidewalk){
      vec2 scale=vec2(1.,outward)/slabSize;
      vec2 dx=(crosswise?stepX.zx:stepX.xz)*scale;
      vec2 dy=(crosswise?stepY.zx:stepY.xz)*scale;
      vec2 tile=slab;
      if(curb<.5){
        tile.y+=2.61*world.y;
        dx.y+=2.61*stepX.y;
        dy.y+=2.61*stepY.y;
      }
      strata=granite(tile,dx,dy,stone);
      strata.y*=outward;
      if(crosswise)strata.xy=strata.yx;
    }else{
      // Keep the scan out of register with the long wheel ruts. Each
      // flake remains fixed in the street as the camera passes overhead.
      mat2 turn=mat2(.916,.401,-.401,.916)*.312;
      strata=textureGrad(roadMetal,turn*p+.023*wetness.xy,turn*stepX.xz,turn*stepY.xz)-.5;
      strata.xy=(strata.xy*vec2(.802,-.802))*mat2(.916,.401,-.401,.916);
      // The photographed quartz is a high outlier on dark bitumen.
      // Roll it off once instead of applying it to three lighting terms.
      strata.a*=1./(1.+2.31*max(.0,strata.a-.076));
    }
    float dry=1.-.82*water;
    float height=survey*dry;
    vec3 key=normalize(stoneLamp-world);
    float facing=dot(strata.xy,key.xz);
    float fissure=clamp(1.82*strata.a+facing*1.36-.59*strata.b,-.721,1.04);
    grit.w=mix(grit.w,clamp(.5+.971*strata.a,.0,1.),survey*.71);
    slope=mix(slope,.284*slope+1.16*strata.xy,survey);
    paint*=1.+(height+.123*survey)*fissure;
    gloss*=1.+height*clamp(facing*.426-1.52*strata.b-.391*strata.a,-.57,.51);
    // Uncovered facets answer the lamp when its half vector passes the
    // facet normal. The broader road lobe follows the existing standards.
    vec3 halfDir=normalize(key+normalize(cameraPosition-world));
    vec2 wedge=halfDir.xz-strata.xy*1.476;
    float scatter=1.+dot(wedge,wedge)*(sidewalk?37.:16.);
    float facet=height*clamp(.73-1.73*strata.b+.87*strata.a,.0,1.31)/(scatter*scatter);
    paint+=curb*facet*(vec3(.082,.051,.031)+.51*paint);
  }
`

export const wetCourse=/* glsl */ `
  if(survey>.0){
    float shallow=survey*(1.-.796*water);
    float tip=dot(strata.xy,tangent);
    float rake=dot(strata.xy,across);
    float crest=clamp(.73+strata.a*1.248-.884*strata.b,.26,1.47);
    uv+=shallow*vec2(.009*tip+.014*rake,.034*tip+.007*rake);
    wave*=1.+shallow*clamp(1.93*strata.b-.31*strata.a,-.58,.642);
    if(!sidewalk&&edge<.53){
      // A reflected ray cannot see a window through the raised coping.
      // Intersect it with the vertical return in metres. The water below
      // the lower lip is broken by the small eddy at the foot of the curb.
      float outwards=max(.0,dot(cameraPosition.xz-p,apron.yz));
      float rise=edge*max(.001,cameraPosition.y)/max(.001,outwards);
      float shelter=(1.-smoothstep(.048,.145,rise))*(1.-smoothstep(.16,.42,edge));
      float tongue=1.-smoothstep(.016,.152,edge);
      float run=dot(tangent,apron.yz);
      vec2 flake=vec2(edge*1.312,dot(p,vec2(-apron.z,apron.y))*.043);
      vec2 slip=texture2D(marks,flake+vec2(.0,clock*.016)).xy-.5;
      float drift=survey*(1.-smoothstep(.061,.358,edge))*(.31+.69*water);
      uv+=drift*vec2(.007*slip.y,.032*slip.x+.042*tongue*run);
      float crestY=rise+.014*slip.x+.016*slip.y;
      float trim=1.-smoothstep(.002,.016+curbWidth,abs(crestY-.096));
      // The reflected bevel follows the step as the eye lowers. The lower
      // part of the kerbstone is visibly bluer than the rounded top face.
      float chill=smoothstep(.003,.071,crestY)*shelter;
      edgeRadiance=drift*crest*(trim*vec3(.076,.046,.021)+chill*vec3(.011,.016,.028));
      gloss*=1.-survey*.893*shelter;
    }
  }
`

export const stoneFace=/* glsl */ `
  if(survey>.0){
    // The lip sees the cool sky and the thin amber band below the lamps.
    // This explicit return also survives in the lamp's contact shadow.
    if(curb<.5){
      float q=world.y+.008*strata.a+.004*strata.g;
      float crown=smoothstep(.068,.102,q);
      float salt=1.-smoothstep(.003,.012,abs(q-.026-.012*gravel.r));
      float fleck=clamp(.814+2.26*strata.a+1.76*strata.g,.09,1.81);
      float facing=clamp(.41+.66*dot(normalize(stoneLamp.xz-p+vec2(.001)),apron.yz),0.,1.);
      float body=smoothstep(.002,.058,q)*(.81+.19*facing);
      paint+=survey*fleck*(vec3(.011,.016,.029)*body+vec3(.008,.004,.002)*salt
        +vec3(.047,.026,.013)*crown*(.31+.69*facing));
    }else{
      float rough=survey*(1.-.76*water)*(1.-.54*seam);
      float glaze=1.31*strata.a-.538*strata.b+.613*dot(strata.xy,tangent);
      paint*=1.+rough*clamp(glaze,-.647,.612);
      clearReturn*=1.+survey*clamp(.21*glaze-.66*strata.b,-.416,.236)*(1.-.73*water);
      clearReturn+=edgeRadiance;
    }
  }
`
