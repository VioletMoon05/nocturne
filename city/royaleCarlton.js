import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { HAZE_GLSL } from '../render/ink.js'
import { workshop, overglaze } from './royaleWorkshop.js'
import { cameo } from './royaleMuse.js'
import { collar } from './royaleCollar.js'

const jade=0x40dbbd, sea=0x098492, ice=0xb9ffed, deep=0x0a344a
const night=0x09172f, plum=0x190d28, lacquer=0x242339, cherry=0xfe2857
const gilt=0xe4a35a, ivory=0xffe4b2, bronze=0x96543d, copper=0x612d2d
const sides=[-1,1], radius=3.397

// The electric jeweller's sign at the Carlton. A little geared zodiac
// turns *behind* the chased enamel portrait, on the rim of the fixed face.
// Vein and cast-plate samples come from the same stone and metal scans as
// the architecture. The lamp circuits and the wheel share a single draw.
function enamel(ctx,clock){
  return new THREE.ShaderMaterial({
    name:'Carlton • midnight enamel',vertexColors:true,toneMapped:false,
    uniforms:{clock,...workshop(ctx)},
    vertexShader:`
      uniform float clock;
      varying vec3 pigment;
      varying vec3 world;
      varying vec2 plate;
      void main(){
        vec3 p=position;
        plate=p.xy;
        float phase=uv.x, bank=uv.y, volts=1.;
        if(bank>3.5){
          float k=max(0.,cos(phase+clock*.971));
          volts=.73+1.74*k*k*k*k;
        }else if(bank>2.5){
          float a=clock*.08176;
          p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*plate;
          float k=max(0.,cos(phase-2.*a));
          volts=.92+.71*k*k*k;
        }else if(bank>1.5){
          float t=fract(.152*clock-phase);
          volts=.58+.92*(smoothstep(0.,.112,t)-smoothstep(.17,.398,t));
        }else if(bank>.5){
          float t=fract(.071*clock-phase*.294);
          volts=.958+.65*(smoothstep(.01,.114,t)-smoothstep(.138,.294,t));
        }
        pigment=color*volts;
        world=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:`
      ${HAZE_GLSL}
      ${overglaze}
      varying vec3 pigment;
      varying vec3 world;
      varying vec2 plate;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        float luster;
        vec3 wear=chasing(n,world,plate,.76,luster);
        vec3 ray=reflect(-v,n);
        float shine=pow(max(dot(ray,normalize(vec3(-.53,.51,-.74))),0.),29.+28.*luster);
        float glaze=.771+.23*abs(dot(n,v));
        vec3 lit=pigment*glaze*mix(vec3(1.),wear,.647);
        lit+=vec3(.61,.68,.74)*(.054+.266*luster)*shine;
        gl_FragColor=vec4(haze(lit,world,1.),1.);
        #include <colorspace_fragment>
      }
    `
  })
}

const polar=(a,r,z,w=0)=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z]
function dial(d,face){
  const n=96
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n,m=(a+b)*.5
    const band=(r,z,s,t,col,bank=0)=>{
      const p=[polar(a,r,z),polar(a,s,t),polar(b,s,t),polar(b,r,z)]
      face(p,col,i/n,bank)
    }
    // Machined return, polished lip and a narrow edge of blue glass.
    const shell=[polar(a,4.137,-.62),polar(a,4.137,.266),
      polar(b,4.137,.266),polar(b,4.137,-.62)]
    d.face(shell.reverse(),i%6===0?gilt:bronze,'metal')
    d.face([[0,0,-.62],polar(b,4.137,-.62),polar(a,4.137,-.62)],night,'metal')
    face([[0,0,-.043],polar(a,radius,-.043),polar(b,radius,-.043)],
      [plum,deep,deep])
    band(radius,-.053,3.477,.208,[copper,ivory,gilt,bronze])
    band(3.477,.208,3.555,.237,[gilt,jade,ice,bronze])
    band(3.555,.237,3.592,.196,deep)
    band(3.592,.196,3.977,.196,[night,plum,plum,night])
    band(3.977,.196,4.031,.309,[copper,ivory,gilt,bronze])
    band(4.031,.309,4.112,.325,i%8===0?ice:jade,2)
    band(4.112,.325,4.137,.266,[gilt,copper,bronze,gilt])
    // Twelve large and twelve small pointers on a turned annulus.
    if(i%4===0){
      const bright=i%8===0, w=bright?.218:.112
      const outer=polar(a,bright?3.964:3.921,.298)
      const inner=polar(a,bright?3.597:3.656,.301)
      const pin=polar(a,3.78,.438)
      for(const side of sides){
        const edge=polar(a,3.78,.312,w*side)
        const left=[inner,edge,pin], right=[pin,edge,outer]
        face(side>0?left.reverse():left,[bronze,ice,ivory],a*2,3)
        face(side>0?right.reverse():right,[ivory,bright?jade:cherry,gilt],a*2,3)
      }
    }else{
      face([polar(m,3.753,.255,-.024),polar(m,3.888,.255,-.042),
        polar(m,3.888,.255,.042),polar(m,3.753,.255,.024)],gilt,a*2,3)
    }
    // Clockwork staves, visible edge-on against the masonry.
    if(i%4===0){
      d.rod(polar(a,4.142,-.592),polar(a,4.142,.273),.041,bronze,'metal',5)
      d.rod(polar(a,4.142,.274),polar(a,4.142,.325),.073,gilt,'metal',6,.052,true)
    }
  }
  // Hand-laid crystal stars in the two gaps in the profile.
  for(const [x,y,r] of [[-1.994,1.419,.211],[-1.775,1.932,.081],
    [-1.879,.234,.082],[-1.247,-1.558,.134],[-1.633,-1.062,.066],
    [1.154,2.768,.084],[2.756,.94,.19],[2.192,1.956,.085]]){
    const o=[x,y,.083],v=k=>[x+cos(k*TAU/8)*r*(k%2?.218:.741),y+sin(k*TAU/8)*r*(k%2?.218:1.247),.051]
    for(let k=0;k<8;k++)face([o,v(k),v(k+1)],[ivory,ice,sea],x*7.11,4)
  }
  cameo(face)
}

// Tapered brass feathers spread into the uprights at the top of the clock.
// The long tips are three-dimensional castings, each with an inner blade
// of turquoise cell glass and a gold leaf bevel on the keel.
function coronet(d,face){
  for(let j=-12;j<=12;j++){
    const k=Math.abs(j),a=TAU*.25+j*TAU/36
    const l=k>9?.89-.172*(k-9):1.494+.43*cos(k*.698)-.021*k
    const h=l*(j%2?.614:1)+(k?0:.457)
    const p=(w,r,z)=>polar(a,4.098+h*r,z,w)
    const point=(u,v,t,z)=>[p(-u,.018,z),p(-t,v,z),p(0,1,z),p(t,v,z),p(u,.018,z)]
    const back=point(.242,.656,.112,-.453)
    d.face(back.slice().reverse(),copper,'metal')
    const outer=point(.242,.656,.112,.041)
    const inside=[p(-.186,.074,.123),p(-.081,.627,.127),p(0,.888,.112),
      p(.081,.627,.127),p(.186,.074,.123)]
    const base=p(0,.015,.041)
    for(let i=0;i<4;i++){
      d.face([back[i],back[i+1],outer[i+1],outer[i]],bronze,'metal')
      face([outer[i],outer[i+1],inside[i+1],inside[i]],i<2?[gilt,bronze,ivory,gilt]:[bronze,copper,gilt,bronze])
      const keel=p(0,.56,.216)
      face([inside[i],inside[i+1],keel],
        [i<2?ice:jade,i<2?sea:deep,k%4===0?ivory:sea],k*.036,2)
    }
    face([base,inside[0],inside[4]],bronze)
    face([inside[4],inside[0],p(0,.56,.216)],[sea,deep,jade],k*.036,2)
    if(j%2)continue
    d.rod(p(0,.621,-.18),p(0,1.177,-.18),.053,bronze,'metal',5,.024,true)
    d.rod(p(0,1.147,-.18),p(0,1.193,-.18),.045,ivory,'lamp',6,.019,true)
  }
}

// Recessed iron trusses carry the dial on the masonry over the shop.
function carriage(d){
  for(const x of [-1.18,1.18]){
    for(const y of [-2.71,0,2.71]){
      const end=-6.955+x*.69
      d.block(x,y-.111,(end-.51)*.5,.24,.222,-end-.51,bronze,'metal')
      d.block(x,y-.112,(end-.51)*.5,.341,.038,-end-.572,gilt,'metal')
      d.rod([x,y-.103,-.619],[x,y-2.625,end],.101,lacquer,'metal',5)
      if(y>=0)d.rod([x,y-.103,end],[x,y-2.625,-.619],.079,bronze,'metal',5)
    }
    d.block(x,-3.375,-.688,.231,6.75,.22,bronze,'metal')
  }
  d.rod([-1.177,-2.68,-.741],[1.177,2.68,-.741],.104,bronze,'metal',5)
  d.rod([1.177,-2.68,-.741],[-1.177,2.68,-.741],.104,bronze,'metal',5)
}

export function carlton(ctx){
  const clock={value:0}
  const d=new Draft({...ctx.materials,celadon:enamel(ctx,clock)},'The Carlton • portrait clock')
  const face=(pts,c,phase=0,bank=0)=>{
    paint(d,pts,typeof c==='number'?pts.map(()=>c):c,'celadon',pts.map(()=>[phase,bank]))
  }
  carriage(d)
  dial(d,face)
  coronet(d,face)
  collar(d,face)
  const g=d.finish(ctx.scene)
  g.position.set(79.03,15.72,35.80)
  g.rotation.y=-2.168
  g.updateMatrixWorld(true)
  const meter=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(g.matrixWorld)
  for(const [x,y,c,r,k] of [[-1,0,ivory,5.74,.233],[1.811,1.47,jade,4.33,.199],
    [0,4.72,ice,3.629,.117],[0,-3.81,sea,4.22,.212]]){
    ctx.glow?.(...meter(x,y,.469).toArray(),c,r,k,'plate')
  }
  for(const mesh of g.children)if(mesh.material===ctx.materials.metal)ctx.reflectionLimits.push({mesh,x:79,z:36,range:42})
  // Occupancy is stepped along the bearing so the camera does not collide
  // with the empty upper corners of one large axis-aligned bounding box.
  for(let j=-3;j<=3;j++){
    const u=j*1.688,p=meter(u,0,-.112)
    const h=[4.371,4.021,3.084,.927][Math.abs(j)]
    const top=[6.987,6.132,5.068,2.842][Math.abs(j)]
    ctx.nav.air(p.x,p.y-h,p.z,2.266,h+top,2.284)
  }
  for(let j=-3;j<=3;j++){
    const p=meter(j*1.481,0,.155)
    const h=[5.793,5.259,4.324,3.193][Math.abs(j)]
    ctx.nav.air(p.x,p.y-h,p.z,2.262,h,2.268)
  }
  // Reserve the truss behind it too. The carriage recedes into the wall
  // on the right, leaving the glazed bridge to the left clear.
  for(const s of sides)for(let j=0;j<3;j++){
    const p=meter(1.18*s,0,-2.126-j*2.196)
    ctx.nav.air(p.x,10.219,p.z,2.568,8.491,2.661)
  }
  const still=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  ctx.updates.push((dt,t)=>{
    const eye=ctx.camera.position
    g.visible=g.position.distanceToSquared(eye)<167*167
    if(g.visible&&!still)clock.value=t
  })
}
