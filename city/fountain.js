import * as THREE from 'three'
import { Draft, BRONZE, TAU, sin, cos } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { ROOF } from './navigation.js'
import { gardenJets, fountainJewels } from './gardenJets.js'

// The mirrored sun is solved against the moving ripple normals. The pools are
// small enough to avoid a second render of the entire upper city.
const vertices=/* glsl */`
  varying vec3 world;
  void main() {
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }
`
const fragments=/* glsl */`
  ${HAZE_GLSL}
  varying vec3 world;
  uniform float clock;
  vec2 station(vec2 p,float count,float shift) {
    float index=floor((atan(p.y,p.x)-shift)*count/6.2831853+.5);
    float angle=shift+index*(6.2831853/count);
    return vec2(cos(angle),sin(angle));
  }
  void main() {
    vec2 p=world.xz-vec2(49.,1.5);
    float r=length(p);
    vec2 ripple=p-2.12*station(p,12.,.261799388);
    float dr=length(ripple);
    vec2 jets=normalize(ripple+vec2(.0001))*cos(34.*dr-clock*7.45)*exp(-2.75*dr);
    vec2 spray=p-2.752*station(p,12.,0.);
    float ds=length(spray);
    jets+=normalize(spray+vec2(.0001))*cos(36.*ds-clock*8.01)*exp(-3.06*ds);
    vec2 micro=vec2(sin(p.x*8.+p.y*19.61+clock*2.43),cos(p.y*11.+p.x*12.-clock*1.97));
    vec2 waves=.013*micro+.061*jets+.018*(p/max(.001,r))*sin(19.5*r+clock*3.);
    vec3 normal=normalize(vec3(waves.x,1.,waves.y));
    vec3 eye=normalize(cameraPosition-world);
    vec3 image=reflect(-eye,normal);
    vec3 sun=normalize(vec3(49.,99.763,1.5)-world);
    vec3 edge=vec3(49.,96.618,1.5)+vec3(3.502*station(p,12.,0.).x,0.,3.502*station(p,12.,0.).y);
    float spec=pow(max(0.,dot(sun,image)),172.);
    float beacon=pow(max(0.,dot(normalize(edge-world),image)),87.);
    float crest=pow(1.-max(0.,dot(normal,eye)),3.);
    vec3 color=vec3(.007,.02,.046)+vec3(.028,.047,.085)*crest;
    color+=vec3(.083,.152,.26)*pow(1.-smoothstep(0.,.055,abs(normal.x)),5.)*.38;
    color+=vec3(.128,.189,.257)*length(jets)*.59;
    color+=vec3(.041,.089,.162)*(1.-smoothstep(.00,.018,abs(cos(15.*r-clock*1.76))))*exp(-dr);
    // Trace through the disturbed surface to a tiled lapis basin. Let the
    // inlaid rays and the twelve underwater lamps distort independently
    // from the reflected orrery above. Fade grout below pixel resolution.
    vec3 ray=refract(-eye,normal,.751);
    vec2 q=p+.31*ray.xz/max(.35,-ray.y);
    float qr=length(q);
    vec2 tile=q*14.;
    vec2 joint=abs(fract(tile)-.5);
    float aa=max(fwidth(tile.x),fwidth(tile.y));
    float grout=smoothstep(.45-aa*.45,.49+aa*.45,max(joint.x,joint.y))*(1.-smoothstep(.25,.95,aa));
    float salt=fract(52.982*fract(dot(floor(tile),vec2(.06711,.00584))));
    float rayDist=length(q-qr*station(q,24.,0.));
    float inlay=(1.-smoothstep(.009,.024+aa*.03,rayDist))*smoothstep(.85,1.36,qr);
    float beam=length(q-3.18*station(q,12.,0.));
    float glow=exp(-3.18*beam);
    vec2 c=q*7.+waves*3.3;
    float lens=sin(c.x+.85*sin(c.y+clock*.8)+.38*clock)
              +sin(c.y+.94*sin(c.x-clock*.63)-.53*clock)
              +.56*cos(1.61*c.x+.87*c.y+clock);
    float caustic=1.-smoothstep(.01,.29+aa*.34,abs(lens));
    vec3 mosaic=mix(vec3(.003,.107,.125),vec3(.032,.267,.289),salt);
    mosaic=mix(mosaic,vec3(.38,.274,.122),inlay)*(1.-.48*grout);
    mosaic*=.34+.31*caustic+1.16*glow;
    mosaic+=vec3(.155,.79,.84)*glow*(.76+.61*caustic);
    color+=mosaic*(1.-.86*crest)*smoothstep(.81,1.47,r);
    float foam=.37+.21*sin(11.*clock+p.x*17.3)+.13*cos(p.y*14.8+clock*13.);
    color+=vec3(.329,.638,.739)*foam*(exp(-9.2*ds)+.84*exp(-9.8*dr));
    color+=vec3(.516,.277,.106)*(spec+beacon*.84);
    gl_FragColor=vec4(haze(color,world,.13),1.);
    #include <colorspace_fragment>
  }
`

export function fountain(ctx) {
  const group=new THREE.Group()
  group.name='Meridian • twelve points fountain'
  ctx.scene.add(group)
  const clock={value:0}
  const water=new THREE.ShaderMaterial({
    uniforms:{clock},vertexShader:vertices,fragmentShader:fragments,toneMapped:false
  })
  const surface=new THREE.Mesh(new THREE.CircleGeometry(3.381,64),water)
  surface.rotation.x=-Math.PI*.5
  surface.position.set(49,ROOF+.43,1.5)
  group.add(surface)
  const d=new Draft(ctx.materials,'Brass nozzles and spillways')
  d.at(49,ROOF,1.5,0,()=>fountainJewels(d))
  for(let j=0;j<12;j++) {
    const a=(j+.5)*TAU/12,x=cos(a),z=sin(a)
    d.at(49,ROOF,1.5,0,()=>{
      d.rod([3.528*x,.431,3.528*z],[3.456*x,.552,3.456*z],.049,BRONZE,'metal',8,.037,true)
      d.ring(2.12*x,.433,2.12*z,.081,.006,0x6d95b0,'glass',10)
    })
  }
  d.finish(group)
  gardenJets(ctx,group,clock)
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    group.visible=p.y>80 && Math.abs(p.x-49)<71 && Math.abs(p.z-1.5)<71
    if(group.visible)clock.value=t
  })
}
